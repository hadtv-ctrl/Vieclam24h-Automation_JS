const { expect } = require('@playwright/test');
const { BasePage } = require('../BasePage');

class JobDetailPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {string} [specName]
   */
  constructor(page, specName) {
    super(page, specName);

    // Tiêu đề việc làm
    this.jobTitleHeading = page.getByRole('heading', { level: 1 })
      .or(page.locator('h1, .job-detail__title, [class*="job-title" i], [class*="job_title" i]'))
      .first();

    // Thông tin công ty & mức lương
    this.companyName = page.locator('.job-detail__company, [data-test-id="company-name"]').first();
    this.salaryInfo = page.locator('.job-detail__salary, [data-test-id="job-salary"]').first();

    // Nút hành động
    this.btnApplyNow = page.getByRole('button', { name: /Ứng tuyển ngay|Nộp lại hồ sơ/i })
      .or(page.locator('button:has-text("Ứng tuyển")'))
      .first();
    this.btnAlreadyApplied = page.getByRole('button', { name: /Đã ứng tuyển|Nộp lại hồ sơ/i })
      .or(page.locator('button:has-text("Đã ứng tuyển"), button:has-text("Nộp lại hồ sơ")'))
      .first();
    this.txtAppliedNote = page.locator('[class*="applied"], [class*="note"], [class*="status"], [class*="badge"]')
      .filter({ hasText: /đã nộp|hôm nay|đã ứng tuyển|lượt/i })
      .or(page.getByText(/đã nộp hôm nay|đã ứng tuyển/i))
      .first();
    this.dailyApplyLimitWarning = page.locator('[class*="toast"], [class*="alert"], [class*="error"], [role="alert"], [class*="message"]')
      .filter({ hasText: /mỗi ngày chỉ được ứng tuyển 1 lần|chỉ được ứng tuyển 1 lần|đã ứng tuyển trong ngày|vui lòng quay lại vào ngày mai/i })
      .or(page.getByText(/mỗi ngày chỉ được ứng tuyển 1 lần|chỉ được ứng tuyển 1 lần|quay lại vào ngày mai/i))
      .first();
    this.applySuccessMessage = page.locator('[class*="toast"], [class*="success"], [role="alert"]')
      .filter({ hasText: /ứng tuyển thành công|nộp hồ sơ thành công/i })
      .or(page.getByText(/ứng tuyển thành công|nộp hồ sơ thành công/i))
      .first();
    this.btnSaveJob = page.getByRole('button', { name: /Lưu việc làm|Lưu tin/i }).first();
  }

  /**
   * Xác nhận trang chi tiết việc làm tải thành công
   */
  async verifyJobDetailPageLoaded() {
    await this.page.waitForLoadState('domcontentloaded');
    await expect(this.jobTitleHeading).toBeVisible({ timeout: 15000 });
    await expect(this.btnApplyNow).toBeVisible({ timeout: 15000 });
  }

  /**
   * Bấm nút Ứng tuyển ngay trên trang chi tiết
   */
  async clickApplyNow() {
    await this.actions.click(this.btnApplyNow);
    await this.capture('apply_now_clicked');
  }

  /**
   * Bấm nút Nộp lại hồ sơ / Đã ứng tuyển
   */
  async clickReApply() {
    await this.actions.click(this.btnAlreadyApplied.or(this.btnApplyNow));
    await this.capture('re_apply_clicked');
  }

  /**
   * Chuyển mốc thời gian sang ngày tiếp theo để kiểm thử điểm biên thời gian
   */
  async advanceTimeToNextDay() {
    await this.page.evaluate(() => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const OriginalDate = window.Date;
      function MockDate(...args) {
        if (args.length === 0) {
          return new OriginalDate(tomorrow.getTime());
        }
        return new OriginalDate(...args);
      }
      MockDate.prototype = OriginalDate.prototype;
      MockDate.now = () => tomorrow.getTime();
      MockDate.parse = OriginalDate.parse;
      MockDate.UTC = OriginalDate.UTC;
      window.Date = MockDate;
    });
    await this.capture('time_advanced_to_next_day');
  }

  // --- JS-8944: Lượt xem hợp lệ (>= 20 giây tab hiện + đã lướt tới khối "Địa điểm làm việc") ---
  // Không dùng Playwright clock: một timer của trang tự lặp khi tua giờ giả làm treo tab (đã thử fastForward/runFor 19/11/2026).
  // Thay vào đó chờ trạng thái thật: job xuất hiện trong danh sách lượt xem hợp lệ lưu trên thiết bị.

  /**
   * Mở Job detail theo đường dẫn tương đối (vd. lấy từ danh sách tìm kiếm).
   * @param {string} jobPath
   */
  async openJob(jobPath) {
    await this.navigate(jobPath);
    await expect(this.jobTitleHeading).toBeVisible({ timeout: 20000 });
  }

  /**
   * Mở Job detail ở một tab mới cùng trình duyệt (cùng localStorage), trả về Page Object của tab đó.
   * @param {string} jobPath
   * @returns {Promise<JobDetailPage>}
   */
  async openJobInNewTab(jobPath) {
    const tab = await this.page.context().newPage();
    const detail = new JobDetailPage(tab, this.featureName);
    await detail.openJob(jobPath);
    return detail;
  }

  get workplaceSectionTitle() {
    return this.page.getByText('Địa điểm làm việc', { exact: true }).first();
  }

  async scrollToWorkplaceSection() {
    await this.workplaceSectionTitle.scrollIntoViewIfNeeded({ timeout: 15000 });
    await expect(this.workplaceSectionTitle).toBeInViewport();
  }

  /**
   * Chờ tới khi job đạt lượt xem hợp lệ (trang tự đếm đủ 20 giây hiển thị sau khi đã lướt tới "Địa điểm làm việc").
   * @param {string} jobId
   */
  async waitUntilCountedAsValidView(jobId) {
    await expect.poll(() => this.getValidViewedJobIds(), {
      message: `Job ${jobId} phải đạt lượt xem hợp lệ sau >= 20 giây`,
      timeout: 45000,
      intervals: [2000],
    }).toContain(String(jobId));
  }

  /** Danh sách job id đã đạt lượt xem hợp lệ đang lưu trên thiết bị (localStorage của site). */
  async getValidViewedJobIds() {
    return this.page.evaluate(() => {
      try {
        const raw = window.localStorage.getItem('vl24h_valid_viewed_jobs');
        return raw ? JSON.parse(raw).map((job) => String(job.id)) : [];
      } catch (_) {
        return [];
      }
    });
  }

  /** @param {string} jobId */
  async expectJobNotCountedAsValidView(jobId) {
    expect(await this.getValidViewedJobIds()).not.toContain(String(jobId));
  }

  /**
   * Thông tin hiển thị của job đang mở, dùng để đối chiếu với card trang chủ.
   * @returns {Promise<{ title: string }>}
   */
  async getDisplayedJobInfo() {
    return { title: (await this.jobTitleHeading.innerText()).trim() };
  }
}

module.exports = { JobDetailPage };
