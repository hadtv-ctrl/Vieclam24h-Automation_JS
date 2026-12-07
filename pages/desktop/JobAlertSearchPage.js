const { expect } = require('@playwright/test');
const { BasePage } = require('../BasePage');
const { RESULT_JOB_CARD_SELECTOR } = require('./search/JobSearchAlertSectionHelper');

const SAVE_ALERT_PATTERN = /\/seeker-job-alert\/save/;

/**
 * REQ-019: tạo job alert từ nút "+ Tạo thông báo việc làm" phía trên danh sách kết quả tìm kiếm
 * (JS-8826 Job Alert centralized, JS-9156 chống bấm trùng, JS-9104 giữ địa điểm xã/phường).
 */
class JobAlertSearchPage extends BasePage {
  constructor(page, featureName = 'job_alert_search') {
    super(page, featureName);
    this.resultCards = page.locator(RESULT_JOB_CARD_SELECTOR);
    this.createAlertBtn = page.getByRole('button', { name: /Tạo thông báo việc làm\s*$/ });
    this.savedCountBtn = page.getByRole('button', { name: /Tìm kiếm đã lưu \(\d+\)/ });
    this.savedState = page.getByText('Đã lưu tìm kiếm', { exact: true }).filter({ visible: true }).first();
    this.savedFrequency = page.getByText('2 ngày một lần', { exact: true });
    this.saveRequests = [];
    page.on('request', (req) => {
      if (req.method() === 'POST' && SAVE_ALERT_PATTERN.test(req.url())) this.saveRequests.push(req.postDataJSON() || {});
    });
  }

  /** @param {Record<string, string|number>} params */
  async openSearch(params) {
    // encodeURIComponent: site không giải mã '+' thành khoảng trắng trong từ khoá.
    const query = Object.entries(params).map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`).join('&');
    await this.navigate(`/tim-kiem-viec-lam-nhanh?${query}`);
    await expect(this.resultCards.first()).toBeVisible({ timeout: 30000 });
    await expect(this.savedCountBtn).toBeVisible({ timeout: 20000 });
  }

  async readSavedCount() {
    const name = (await this.savedCountBtn.textContent()) || '';
    const match = name.match(/\((\d+)\)/);
    if (!match) throw new Error(`Không đọc được số tìm kiếm đã lưu từ "${name}"`);
    return Number(match[1]);
  }

  async expectSavedCount(count) {
    await expect(this.savedCountBtn).toHaveText(new RegExp(`Tìm kiếm đã lưu \\(${count}\\)`), { timeout: 20000 });
  }

  /** Bộ lọc hiện tại chưa lưu: có nút tạo, chưa có trạng thái "Đã lưu tìm kiếm". */
  async expectCriteriaNotSaved() {
    await expect(this.createAlertBtn).toBeVisible({ timeout: 20000 });
    await expect(this.createAlertBtn).toBeEnabled();
    await expect(this.savedState).toBeHidden();
  }

  /**
   * Giữ request lưu alert ở trạng thái chờ (mô phỏng mạng chậm) cho tới khi gọi `release()`.
   * @returns {Promise<{ release: () => void }>}
   */
  async holdSaveRequests() {
    let release;
    const gate = new Promise((resolve) => { release = resolve; });
    await this.page.route(SAVE_ALERT_PATTERN, async (route) => {
      await gate;
      await route.continue();
    });
    return { release: () => release() };
  }

  /**
   * Click đầu tiên được ghi nhận (đã gửi request lưu). Trước khi trang hydrate xong, click chưa có handler
   * nên không gửi gì: lặp click tới khi thấy request, không tính đó là bấm trùng.
   */
  async clickCreateAlertUntilSaveStarts() {
    await expect(async () => {
      if (this.saveRequests.length === 0) await this.createAlertBtn.click({ timeout: 5000 });
      expect(this.saveRequests.length, 'Click "Tạo thông báo việc làm" phải gửi request lưu').toBeGreaterThan(0);
    }).toPass({ timeout: 30000, intervals: [1000, 2000, 3000] });
  }

  /** Người dùng bấm thêm `extraClicks` lần vào đúng vị trí nút khi request lưu đầu tiên còn đang xử lý. */
  async clickCreateAlertRepeatedly(extraClicks) {
    await this.createAlertBtn.scrollIntoViewIfNeeded();
    const box = await this.createAlertBtn.boundingBox();
    if (!box) throw new Error('Nút "Tạo thông báo việc làm" không có vị trí trên màn hình');
    await this.clickCreateAlertUntilSaveStarts();
    for (let i = 0; i < extraClicks; i += 1) {
      await this.page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    }
  }

  async clickCreateAlert() {
    await this.clickCreateAlertUntilSaveStarts();
  }

  /** Trong lúc lưu: nút hiện loading và bị khoá. */
  async expectCreateButtonBusy() {
    await expect(this.createAlertBtn).toBeDisabled();
    await expect(this.createAlertBtn).toHaveAttribute('aria-busy', 'true');
  }

  /** Lưu xong: hiện "Đã lưu tìm kiếm" kèm tần suất mặc định, không còn nút tạo. */
  async expectSavedState() {
    await expect(this.savedState).toBeVisible({ timeout: 20000 });
    await expect(this.savedFrequency).toBeVisible();
    await expect(this.createAlertBtn).toBeHidden();
  }

  /** Số request lưu alert đã gửi kể từ khi mở trang (đếm cả request đang bị giữ). */
  expectSaveRequestCount(count) {
    expect(this.saveRequests, `Phải gửi đúng ${count} request lưu job alert`).toHaveLength(count);
  }

  lastSaveRequest() {
    return this.saveRequests[this.saveRequests.length - 1];
  }
}

module.exports = { JobAlertSearchPage };
