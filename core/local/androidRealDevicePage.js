/**
 * Điều chỉnh từng trang Chrome trên máy Android thật cho giống context Playwright thường
 * (dùng bởi core/fixtures/custom/androidRealDevice.fixture.js; để ngoài custom/ vì loader nạp mọi .js ở đó làm fixture).
 */

// Context mặc định qua CDP không mang option của project, nên `baseURL` không có tác dụng.
// Matcher phía client (toHaveURL, waitForURL, route) đọc context._options.baseURL; còn
// page.goto resolve ở phía server, nên tự ghép URL tương đối trước khi gọi.
function applyBaseURL(context, page, baseURL) {
  if (!baseURL) return;
  context._options = { ...context._options, baseURL };
  if (page._androidBaseURLPatched) return;
  page._androidBaseURLPatched = true;
  const goto = page.goto.bind(page);
  page.goto = (url, options) => goto(new URL(url, baseURL).href, options);
}

// Chrome Android có lúc huỷ worker (vd. reCAPTCHA webworker) mà không gửi detachedFromTarget; lệnh
// gửi tới session đã chết trả lỗi không kèm sessionId nên Playwright chờ mãi, làm page.route treo
// dù Fetch.enable trên trang chính đã thành công. Không chờ các lệnh route quá ROUTE_WAIT_MS.
const ROUTE_WAIT_MS = 10000;
function guardRouteCalls(target) {
  if (!target || target._androidRouteGuarded) return;
  target._androidRouteGuarded = true;
  for (const name of ['route', 'unroute', 'unrouteAll']) {
    if (typeof target[name] !== 'function') continue;
    const original = target[name].bind(target);
    target[name] = (...args) => {
      let timer;
      const guard = new Promise((resolve) => { timer = setTimeout(resolve, ROUTE_WAIT_MS); });
      return Promise.race([original(...args), guard]).finally(() => clearTimeout(timer));
    };
  }
}

// Chrome thật hiện popup "Nhận ngay tin tuyển dụng mới nhất" (#pnWrapper, Cho phép / Để sau) che
// nút bấm, kể cả khi quyền thông báo đã "denied"; Chrome giả lập không hiện. Tự bấm "Để sau".
async function dismissPushPrompt(page) {
  // Neo vào nút "Cho phép": #pnWrapper có thể rộng 0 (con dùng position: fixed) nên không "visible".
  const prompt = page.locator('#pnWrapper');
  await page.addLocatorHandler(prompt.locator('#primaryButton'), async () => {
    await prompt.getByRole('button', { name: 'Để sau' }).click({ timeout: 5000 }).catch(() => null);
  }, { noWaitAfter: true });
}

// Bàn phím ảo mở khi một ô nhập được focus (fill/type) làm co visual viewport và lệch offsetTop, nên
// click theo toạ độ layout của Playwright rơi trúng phần tử khác ("… intercepts pointer events").
// Cho bàn phím phủ lên nội dung thay vì co viewport: toạ độ giữ đúng như Chrome giả lập.
function keepViewportWithKeyboard(page) {
  return page.addInitScript(() => {
    if (navigator.virtualKeyboard) navigator.virtualKeyboard.overlaysContent = true;
  });
}

function prepareDevicePage(context, page, baseURL) {
  applyBaseURL(context, page, baseURL);
  keepViewportWithKeyboard(page).catch(() => null);
  guardRouteCalls(page);
  dismissPushPrompt(page).catch((error) => console.warn(`[androidRealDevice] Không gắn được handler popup thông báo: ${error.message}`));
}

module.exports = { prepareDevicePage, guardRouteCalls };
