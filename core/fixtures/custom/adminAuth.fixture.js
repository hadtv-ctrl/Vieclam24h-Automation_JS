/**
 * Custom Fixtures: ERP Admin
 *
 *   adminSession   (worker) – đăng nhập admin 1 lần/worker, giữ storageState trong bộ nhớ.
 *   adminPage      (test)   – tab mới trong context của test, đã đăng nhập, đang ở trang chủ admin.
 *                             Dùng chung context với `page` (seeker) cho case đa portal.
 *   adminLoginPage (test)   – Page Object form đăng nhập trên `page`, dùng khi test chính luồng login.
 */
const env = require('../../config/env');
const {
  getAdminURL,
  installAdminGatewayRetry,
  createAdminSession,
  applyAdminSession,
} = require('../../local/adminAuth');
const { AdminLoginPage } = require('../../../pages/admin/AdminLoginPage');

module.exports = {
  adminSession: [async ({ browser }, use) => {
    await use(await createAdminSession(browser));
  }, { scope: 'worker', timeout: 120000 }],

  adminPage: async ({ context, adminSession }, use) => {
    const adminURL = getAdminURL(env);
    await installAdminGatewayRetry(context, { adminURL });
    await applyAdminSession(context, adminSession, adminURL);
    const adminTab = await context.newPage();
    const loginPage = new AdminLoginPage(adminTab, adminURL);
    await loginPage.navigate(adminURL);
    await loginPage.expectLoggedIn();
    await use(adminTab);
    await adminTab.close();
  },

  adminLoginPage: async ({ page }, use) => {
    const adminURL = getAdminURL(env);
    await installAdminGatewayRetry(page.context(), { adminURL });
    await use(new AdminLoginPage(page, adminURL));
  },
};
