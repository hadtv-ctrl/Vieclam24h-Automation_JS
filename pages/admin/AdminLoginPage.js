const { expect } = require('@playwright/test');
const { BasePage } = require('../BasePage');

const LOGIN_PATH = '/login';
const LOGIN_URL_PATTERN = /\/login(?:[/?#]|$)/;

/**
 * Trang đăng nhập ERP Admin (env.adminURL).
 * Luồng 2 bước: Tên đăng nhập → "Tiếp tục" → Mật khẩu → "Tiếp tục".
 * Không dùng nút Google "Sign in as ..." (SSO thật, không thuộc môi trường test).
 */
class AdminLoginPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {string} adminURL - origin trang admin, lấy từ env.adminURL
   */
  constructor(page, adminURL, featureName = 'admin-login') {
    super(page, featureName);
    if (!adminURL) {
      throw new Error('[AdminLoginPage] Thiếu adminURL. Khai báo "adminURL" cho môi trường hiện tại trong dashboardConfig.json.');
    }
    this.adminURL = adminURL;
    this.usernameInput = page.getByLabel('Tên đăng nhập');
    this.passwordInput = page.getByLabel(/^Mật khẩu/);
    this.continueButton = page.getByRole('button', { name: 'Tiếp tục', exact: true });
    // Toast lỗi server (vd. "SQLSTATE[HY000] [1040] Too many connections" khi QC quá tải)
    this.serverAlert = page.getByRole('alert');
  }

  /**
   * Bấm "Tiếp tục" tới khi đạt trạng thái đích; QC đôi khi trả lỗi tạm thời (toast alert) và giữ nguyên bước.
   * @param {() => Promise<boolean>} isDone
   * @param {() => Promise<void>} assertDone - web-first assertion của trạng thái đích
   */
  async _continueUntil(isDone, assertDone, stepName) {
    try {
      await expect(async () => {
        if (!(await isDone())) await this.continueButton.click();
        await assertDone();
      }).toPass({ timeout: 45000, intervals: [2000, 3000, 5000] });
    } catch (error) {
      const alerts = (await this.serverAlert.allInnerTexts()).map((text) => text.replace(/[✖×]/g, '').trim()).filter(Boolean);
      const detail = alerts.length ? ` Server báo: ${alerts.join(' | ')}` : '';
      throw new Error(`[AdminLoginPage] ${stepName} không thành công.${detail}\n${error.message}`);
    }
  }

  get loginUrl() {
    return new URL(LOGIN_PATH, this.adminURL).href;
  }

  async open() {
    await this.navigate(this.loginUrl);
  }

  isOnLoginPage() {
    return LOGIN_URL_PATTERN.test(new URL(this.page.url()).pathname);
  }

  async submitUsername(username) {
    await this.usernameInput.fill(username);
    await this._continueUntil(
      () => this.passwordInput.isVisible(),
      () => expect(this.passwordInput).toBeVisible({ timeout: 8000 }),
      'Bước nhập tên đăng nhập',
    );
  }

  async submitPassword(password) {
    await this.passwordInput.fill(password);
    await this._continueUntil(
      async () => !this.isOnLoginPage(),
      () => expect(this.page).not.toHaveURL(LOGIN_URL_PATTERN, { timeout: 10000 }),
      'Bước nhập mật khẩu',
    );
  }

  /**
   * Đăng nhập admin. Nếu phiên còn hiệu lực, /login tự chuyển hướng và bước nhập bị bỏ qua.
   * @param {{ username: string, password: string }} credentials
   */
  async login({ username, password }) {
    await this.open();
    if (!this.isOnLoginPage()) return;
    await this.submitUsername(username);
    await this.submitPassword(password);
    await this.expectLoggedIn();
  }

  async expectLoggedIn() {
    await expect(this.page).not.toHaveURL(LOGIN_URL_PATTERN);
    await expect(this.usernameInput).toBeHidden();
  }

  async expectOnLoginForm() {
    await expect(this.page).toHaveURL(LOGIN_URL_PATTERN);
    await expect(this.usernameInput).toBeVisible();
  }
}

module.exports = { AdminLoginPage };
