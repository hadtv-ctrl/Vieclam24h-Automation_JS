/**
 * Custom Fixtures: chạy spec mobile web trên Chrome của máy Android thật (USB + ADB).
 *
 *   androidRealDevice (option) – project đặt `use: { androidRealDevice: true }` để bật.
 *   androidCdpBrowser (worker) – nối Chrome trên máy qua CDP (`adb forward` → chrome_devtools_remote).
 *   _contextFactory   (test)   – khi bật: trả context mặc định của Chrome trên máy thay vì context
 *                                 desktop; các fixture `context`/`page` của Playwright dùng lại nó.
 *
 * Chrome Android qua CDP không tạo được context mới (newPage lỗi Browser.setWindowBounds), nên
 * mọi test dùng chung context mặc định. Cô lập giữa các test: trước và sau mỗi test xoá cookie,
 * local/session storage, IndexedDB của các origin đã ghé, và đóng tab test đã mở. Quyền thông
 * báo của các origin đó đặt "denied" như Chrome giả lập.
 * Không có video (chỉ context mới quay được); screenshot/trace của Playwright vẫn chạy.
 *
 * Env: PW_ANDROID_SERIAL (mặc định: máy đầu tiên của `adb devices`), PW_ANDROID_CDP_PORT (9333).
 * Chỉ chạy 1 worker: cả worker dùng chung một Chrome.
 */
const { execFileSync } = require('child_process');
const { chromium } = require('@playwright/test');
const { prepareDevicePage, guardRouteCalls } = require('../../local/androidRealDevicePage');

const CHROME_PACKAGE = 'com.android.chrome';
const STORAGE_TYPES = 'local_storage,session_storage,indexeddb,websql,service_workers,cache_storage';

function adb(serial, args) {
  return execFileSync('adb', serial ? ['-s', serial, ...args] : args, { encoding: 'utf8' }).trim();
}

function pickSerial() {
  if (process.env.PW_ANDROID_SERIAL) return process.env.PW_ANDROID_SERIAL;
  const line = adb('', ['devices']).split('\n').slice(1).find((l) => /\tdevice$/.test(l));
  if (!line) throw new Error('[androidRealDevice] Không thấy máy Android nào ở trạng thái "device" trong `adb devices`.');
  return line.split('\t')[0];
}

async function connectDeviceChrome() {
  const serial = pickSerial();
  const port = Number(process.env.PW_ANDROID_CDP_PORT || 9333);
  // Không truyền URL: mỗi lần `am start -d …` mở thêm một tab, tab nền tồn lại qua các lần chạy.
  adb(serial, ['shell', 'am', 'start', '-n', `${CHROME_PACKAGE}/com.google.android.apps.chrome.Main`]);
  adb(serial, ['forward', `tcp:${port}`, 'localabstract:chrome_devtools_remote']);
  await waitForDevTools(port);
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`, { timeout: 60000 });
  await closeBlankTabs(browser);
  return { browser, serial, port };
}

// Tab about:blank còn sót từ lần chạy bị dừng giữa chừng: đóng, chừa lại một tab để Chrome
// không thoát. Tab có nội dung (của người dùng máy) giữ nguyên.
async function closeBlankTabs(browser) {
  const context = browser.contexts()[0];
  if (!context) return;
  const pages = context.pages();
  const blanks = pages.filter((p) => p.url() === 'about:blank');
  const keep = blanks.length === pages.length ? 1 : 0;
  for (const page of blanks.slice(keep)) await page.close().catch(() => null);
}

// Ngay sau `am start`, socket DevTools của Chrome trên máy có thể chưa nhận kết nối
// ("socket hang up"): chờ /json/version trả lời rồi mới connectOverCDP.
async function waitForDevTools(port, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  let lastError;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (res.ok) return;
      lastError = new Error(`HTTP ${res.status}`);
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error(`[androidRealDevice] DevTools của Chrome trên máy không phản hồi ở cổng ${port}: ${lastError?.message}`);
}

// Storage.clearDataForOrigin chỉ chạy qua CDP session của một trang (session cấp browser trả
// "Internal error" trên Chrome Android), nên mượn một tab đang mở hoặc mở tạm about:blank.
// Quyền thông báo đặt "denied" như Chrome giả lập: nếu để "ask", site hiện popup "Bật thông báo"
// (Để sau / Cho phép) che trang sau khi đăng nhập.
async function resetDeviceState(context, origins) {
  await context.clearCookies().catch(() => null);
  if (!origins.size) return;
  const existing = context.pages().find((p) => !p.isClosed());
  const page = existing || await context.newPage();
  const cdp = await context.newCDPSession(page);
  try {
    for (const origin of origins) {
      await cdp.send('Storage.clearDataForOrigin', { origin, storageTypes: STORAGE_TYPES });
      await cdp.send('Browser.setPermission', { permission: { name: 'notifications' }, setting: 'denied', origin });
    }
  } finally {
    await cdp.detach().catch(() => null);
    if (!existing) await page.close().catch(() => null);
  }
}

function originOf(url) {
  try {
    const { origin } = new URL(url);
    return origin.startsWith('http') ? origin : null;
  } catch (_) {
    return null;
  }
}

// Mọi origin đã ghé trong worker: xoá lại trước mỗi test, phòng test trước dừng giữa chừng.
const visitedOrigins = new Set();

module.exports = {
  androidRealDevice: [false, { option: true, scope: 'worker' }],

  androidCdpBrowser: [async ({ androidRealDevice }, use) => {
    if (!androidRealDevice) {
      await use(null);
      return;
    }
    const { browser, serial, port } = await connectDeviceChrome();
    try {
      await use(browser);
    } finally {
      await browser.close().catch(() => null);
      try { adb(serial, ['forward', '--remove', `tcp:${port}`]); } catch (_) { /* đã gỡ */ }
    }
  }, { scope: 'worker', timeout: 120000 }],

  _contextFactory: async ({ _contextFactory, androidCdpBrowser, baseURL, geolocation, permissions }, use, testInfo) => {
    if (!androidCdpBrowser) {
      await use(_contextFactory);
      return;
    }
    const context = androidCdpBrowser.contexts()[0];
    if (!context) throw new Error('[androidRealDevice] Chrome trên máy không có context mặc định qua CDP.');
    const ownPages = new Set();
    const trackPage = (page) => {
      ownPages.add(page);
      prepareDevicePage(context, page, baseURL);
      page.on('framenavigated', (frame) => {
        const origin = frame === page.mainFrame() ? originOf(frame.url()) : null;
        if (origin) visitedOrigins.add(origin);
      });
    };
    if (baseURL) {
      context._options = { ...context._options, baseURL };
      const baseOrigin = originOf(baseURL);
      if (baseOrigin) visitedOrigins.add(baseOrigin);
    }
    guardRouteCalls(context);
    await resetDeviceState(context, visitedOrigins);
    // geolocation/permissions của test.use() chỉ áp khi tạo context mới: tự áp lên context của máy.
    if (permissions?.length) await context.grantPermissions(permissions, baseURL ? { origin: originOf(baseURL) } : {});
    if (geolocation) await context.setGeolocation(geolocation);
    context.on('page', trackPage);
    testInfo.annotations.push({ type: 'Device', description: 'Chrome trên máy Android thật (CDP qua ADB)' });

    let closed = false;
    const close = async () => {
      if (closed) return;
      closed = true;
      context.off('page', trackPage);
      await resetDeviceState(context, visitedOrigins).catch(() => null);
      if (permissions?.length) await context.clearPermissions().catch(() => null);
      if (geolocation) await context.setGeolocation(null).catch(() => null);
      for (const page of ownPages) await page.close().catch(() => null);
    };
    await use(async () => ({ context, close }));
    await close();
  },
};
