const { expect } = require('@playwright/test');

const APPLY_REQUEST_PATTERN = /\/seeker\/resume\/applied/;

/**
 * JS-9143 / JS-9147 (REQ-003 AC-120): toggle "Nhận thông báo việc làm tương tự" ở footer popup ứng tuyển,
 * cạnh nút "Nộp hồ sơ ngay". Bật thì request nộp hồ sơ gửi `alert_similar: 1` để tạo job alert.
 * Dùng chung cho Desktop và Mobile Web (cùng component `common__switch`).
 */
class ApplySimilarJobAlertToggle {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.label = page.getByText('Nhận thông báo việc làm tương tự', { exact: true });
    this.footer = page.locator('[data-test-id="common__actions-button"]').filter({ has: this.label });
    this.switchControl = this.footer.locator('[data-test-id="common__switch"]');
  }

  async isOn() {
    // Switch không có role/aria-checked: trạng thái bật thể hiện bằng nền primary.
    return this.switchControl.evaluate((el) => el.classList.contains('bg-primary'));
  }

  async expectVisibleAndOn() {
    await expect(this.label, 'Popup ứng tuyển phải hiển thị lại toggle (JS-9147 AC1)').toBeVisible({ timeout: 20000 });
    await expect(this.switchControl).toBeVisible();
    expect(await this.isOn(), 'Toggle mặc định ở trạng thái bật').toBe(true);
  }

  async turnOff() {
    await this.switchControl.click();
    await expect.poll(() => this.isOn(), { message: 'Toggle phải chuyển sang tắt' }).toBe(false);
  }

  /**
   * Bắt đầu chờ request nộp hồ sơ; gọi TRƯỚC thao tác nộp, rồi await kết quả sau đó.
   * @returns {Promise<Record<string, unknown>>} body JSON của request nộp hồ sơ
   */
  waitForApplyRequestBody(timeout = 120000) {
    return this.page
      .waitForRequest((req) => req.method() === 'POST' && APPLY_REQUEST_PATTERN.test(req.url()), { timeout })
      .then((req) => req.postDataJSON() || {});
  }
}

module.exports = { ApplySimilarJobAlertToggle };
