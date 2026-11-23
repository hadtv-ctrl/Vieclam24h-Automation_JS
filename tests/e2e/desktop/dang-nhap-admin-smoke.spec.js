const { test, expect } = require('../../../core/fixtures/baseTest');
const { getAdminCredentials } = require('../../../core/local/adminAuth');
const { AdminLoginPage } = require('../../../pages/admin/AdminLoginPage');

test.describe('Feature: Đăng nhập ERP Admin dùng chung @admin @auth @desktop @e2e @smoke', () => {
  test.describe.configure({ timeout: 180000 });

  test('ADMIN-LOGIN-01 - Đăng nhập admin bằng tài khoản test qua form 2 bước', async ({ adminLoginPage }, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: 'Có tài khoản admin test trong data/adminAccounts.json theo môi trường.' });

    await test.step('Given Người dùng mở trang đăng nhập admin', async () => {
      await adminLoginPage.open();
      await adminLoginPage.expectOnLoginForm();
    });

    await test.step('When Người dùng nhập tên đăng nhập, mật khẩu và tiếp tục', async () => {
      const { username, password } = getAdminCredentials();
      await adminLoginPage.submitUsername(username);
      await adminLoginPage.submitPassword(password);
    });

    await test.step('Then Người dùng vào được trang chủ admin', async () => {
      await adminLoginPage.expectLoggedIn();
      await adminLoginPage.capture('admin_home_after_login');
    });
  });

  test('ADMIN-LOGIN-02 - Fixture adminPage mở sẵn trang admin đã đăng nhập', async ({ adminPage, adminSession }) => {
    await test.step('Then Tab admin đã đăng nhập, không phải nhập lại', async () => {
      const adminHome = new AdminLoginPage(adminPage, new URL(adminPage.url()).origin);
      await adminHome.expectLoggedIn();
      expect(adminSession.storageState.cookies.length).toBeGreaterThan(0);
    });
  });
});
