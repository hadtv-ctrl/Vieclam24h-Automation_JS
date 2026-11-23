/**
 * Đăng nhập ERP Admin dùng chung cho mọi case.
 *
 * - URL admin: env.adminURL (dashboardConfig.json → environments.<env>.adminURL).
 * - Tài khoản test: data/adminAccounts.json, key theo môi trường ({ "qc": { username, password } }).
 *   Có thể ghi đè tạm (vd. trên CI) bằng biến môi trường ADMIN_<ENV>_USERNAME / ADMIN_<ENV>_PASSWORD.
 *
 * Dùng trong spec qua fixture (core/fixtures/custom/adminAuth.fixture.js):
 *   test('...', async ({ adminPage }) => { ... })          // trang admin đã đăng nhập
 * Hoặc gọi trực tiếp với một page bất kỳ:
 *   const { loginAdmin } = require('../../core/local/adminAuth');
 *   await loginAdmin(page);
 */
const env = require('../config/env');
const { AdminLoginPage } = require('../../pages/admin/AdminLoginPage');
const adminAccounts = require('../../data/adminAccounts.json');

// Gateway QC của admin trả 502 chập chờn cho cả HTML lẫn bundle JS (trang trắng nếu bundle lỗi).
const RETRYABLE_STATUSES = new Set([502, 503, 504]);
const DEFAULT_GATEWAY_ATTEMPTS = 6;

function getAdminURL(environment = env) {
  if (!environment.adminURL) {
    throw new Error(`[adminAuth] Môi trường '${environment.name}' chưa khai báo "adminURL" trong dashboardConfig.json.`);
  }
  return environment.adminURL;
}

function getAdminCredentials(envName = env.name, { accounts = adminAccounts, overrides = process.env } = {}) {
  const prefix = `ADMIN_${String(envName).toUpperCase()}_`;
  const account = accounts[envName] || {};
  const username = overrides[`${prefix}USERNAME`] || account.username;
  const password = overrides[`${prefix}PASSWORD`] || account.password;
  if (!username || !password) {
    throw new Error(
      `[adminAuth] Thiếu tài khoản admin cho môi trường '${envName}'. `
      + `Thêm "${envName}": { "username", "password" } vào data/adminAccounts.json.`
    );
  }
  return { username, password };
}

/**
 * Tự gửi lại request tới domain admin khi gateway trả 502/503/504.
 * @param {import('@playwright/test').BrowserContext | import('@playwright/test').Page} target
 */
async function installAdminGatewayRetry(target, { adminURL = getAdminURL(), attempts = DEFAULT_GATEWAY_ATTEMPTS } = {}) {
  const origin = new URL(adminURL).origin;
  await target.route(`${origin}/**`, async (route) => {
    let response;
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      try {
        response = await route.fetch();
      } catch (error) {
        if (attempt === attempts) throw error;
        continue;
      }
      if (!RETRYABLE_STATUSES.has(response.status())) break;
    }
    await route.fulfill({ response });
  });
}

/**
 * Đăng nhập admin trên page cho sẵn (cài retry 502 cho context của page).
 * @param {import('@playwright/test').Page} page
 * @param {{ credentials?: { username: string, password: string }, adminURL?: string, retryGateway?: boolean }} [options]
 * @returns {Promise<AdminLoginPage>}
 */
async function loginAdmin(page, { credentials = getAdminCredentials(), adminURL = getAdminURL(), retryGateway = true } = {}) {
  if (retryGateway) await installAdminGatewayRetry(page.context(), { adminURL });
  const loginPage = new AdminLoginPage(page, adminURL);
  await loginPage.login(credentials);
  return loginPage;
}

/**
 * Đăng nhập một lần trong context riêng và trả về storageState để tái sử dụng.
 * @param {import('@playwright/test').Browser} browser
 */
async function createAdminSession(browser, options = {}) {
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    await loginAdmin(page, options);
    return { storageState: await context.storageState() };
  } finally {
    await context.close();
  }
}

/**
 * Nạp phiên admin (cookie + localStorage của origin admin) vào một context có sẵn.
 * Cookie theo domain nên không ảnh hưởng phiên seeker trong cùng context.
 */
async function applyAdminSession(context, { storageState }, adminURL = getAdminURL()) {
  const origin = new URL(adminURL).origin;
  await context.addCookies(storageState.cookies);
  const items = (storageState.origins.find((entry) => entry.origin === origin) || {}).localStorage || [];
  if (items.length === 0) return;
  await context.addInitScript(({ targetOrigin, entries }) => {
    if (window.location.origin !== targetOrigin) return;
    for (const { name, value } of entries) {
      if (window.localStorage.getItem(name) === null) window.localStorage.setItem(name, value);
    }
  }, { targetOrigin: origin, entries: items });
}

module.exports = {
  getAdminURL,
  getAdminCredentials,
  installAdminGatewayRetry,
  loginAdmin,
  createAdminSession,
  applyAdminSession,
};
