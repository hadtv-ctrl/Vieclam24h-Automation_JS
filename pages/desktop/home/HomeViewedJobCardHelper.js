const { expect } = require('@playwright/test');

/**
 * Login section trang chủ (JS-8944 Smart login nudge, điểm chạm 1):
 * - Mặc định: "Đăng nhập để xem ngay việc làm phù hợp hơn!" + nút "Đăng nhập".
 * - Có job xem hợp lệ: card "Bạn quan tâm tới việc làm này?" + link job + nút "Đăng nhập để xem việc làm tương tự".
 * Wording theo Figma handoff (Q1 của checklist JS-8944), khác bản Confluence.
 * Được HomePage sở hữu qua `this.viewedJobCardHelper`.
 */
class HomeViewedJobCardHelper {
  /** @param {import('../HomePage').HomePage} owner */
  constructor(owner) {
    this.owner = owner;
    const page = owner.page;
    this.cardHeading = page.getByRole('heading', { name: 'Bạn quan tâm tới việc làm này?', level: 3 });
    this.cardContainer = page.locator('div').filter({ has: this.cardHeading }).filter({
      has: page.getByRole('button', { name: 'Đăng nhập để xem việc làm tương tự' }),
    }).last();
    this.cardJobLink = this.cardContainer.getByRole('link').first();
    this.cardJobTitle = this.cardJobLink.getByRole('heading', { level: 4 });
    this.cardLoginBtn = page.getByRole('button', { name: 'Đăng nhập để xem việc làm tương tự' });
    this.defaultLoginText = page.getByText('Đăng nhập để xem ngay việc làm phù hợp hơn!');
    this.defaultLoginSection = page.locator('div').filter({ has: this.defaultLoginText }).filter({
      has: page.getByRole('button', { name: 'Đăng nhập', exact: true }),
    }).last();
    this.defaultLoginBtn = this.defaultLoginSection.getByRole('button', { name: 'Đăng nhập', exact: true });
  }

  /**
   * Card việc vừa xem hiển thị đúng job (tên, công ty, lương) và nút đăng nhập.
   * @param {{ title: string, companyName?: string, salaryText?: string }} job
   */
  async expectViewedJobCardVisible(job) {
    await expect(this.cardHeading).toBeVisible({ timeout: 20000 });
    await expect(this.cardJobTitle).toHaveText(job.title);
    if (job.companyName) await expect(this.cardJobLink).toContainText(job.companyName);
    if (job.salaryText) await expect(this.cardJobLink).toContainText(job.salaryText);
    await expect(this.cardLoginBtn).toBeVisible();
    await expect(this.defaultLoginText).toBeHidden();
  }

  /** Login section ở trạng thái mặc định, không có card việc vừa xem. */
  async expectDefaultLoginSectionVisible() {
    await expect(this.defaultLoginText).toBeVisible({ timeout: 20000 });
    await expect(this.defaultLoginBtn).toBeVisible();
    await expect(this.cardHeading).toBeHidden();
  }

  /** Không có login section (user đã đăng nhập) và cũng không có card việc vừa xem. */
  async expectNoGuestLoginSection() {
    await expect(this.cardHeading).toBeHidden({ timeout: 15000 });
    await expect(this.cardLoginBtn).toBeHidden();
    await expect(this.defaultLoginText).toBeHidden();
  }

  /**
   * Bấm job trên card; trả về page đang hiển thị Job detail (tab hiện tại hoặc tab mới nếu link mở tab mới).
   * @returns {Promise<import('@playwright/test').Page>}
   */
  async openViewedJobFromCard() {
    const page = this.owner.page;
    const target = await this.cardJobLink.getAttribute('target');
    if (target === '_blank') {
      const [popup] = await Promise.all([page.waitForEvent('popup'), this.cardJobLink.click()]);
      await popup.waitForLoadState('domcontentloaded');
      return popup;
    }
    const href = await this.cardJobLink.getAttribute('href');
    const jobId = (href || '').match(/id(\d+)\.html/)?.[1];
    await Promise.all([
      page.waitForURL(new RegExp(`id${jobId}\\.html`), { timeout: 20000 }),
      this.cardJobLink.click(),
    ]);
    return page;
  }

  async clickCardLogin() {
    await this.owner.actions.click(this.cardLoginBtn);
  }

  async clickDefaultLogin() {
    // Popup chiến dịch .mbep-popup (VD "Việc vững vàng, đón xuân SANG") có thể hiện muộn sau khi trang tải và che nút
    await this.owner.closeAdsIfVisible();
    await this.owner.actions.click(this.defaultLoginBtn);
  }
}

module.exports = { HomeViewedJobCardHelper };
