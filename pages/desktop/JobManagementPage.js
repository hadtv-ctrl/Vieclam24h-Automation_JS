const { expect } = require('@playwright/test');
const { BasePage } = require('../BasePage');

/**
 * Trang Quản lý việc làm của ứng viên (Việc làm đã lưu / đã ứng tuyển) — section "Việc làm gợi ý".
 * JS-8838 US-3: CTA "Xem thêm" của section dẫn về Personalized page.
 */
class JobManagementPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {string} [featureName]
   */
  constructor(page, featureName) {
    super(page, featureName);
    this.suggestedJobsHeading = page.getByRole('heading', { name: 'Việc làm gợi ý', level: 2 });
    this.suggestedJobsSection = page.locator('div')
      .filter({ has: this.suggestedJobsHeading })
      .filter({ has: page.getByRole('link', { name: /^Xem thêm/ }) })
      .last();
    this.suggestedSeeMoreLink = this.suggestedJobsSection.getByRole('link', { name: /^Xem thêm/ });
  }

  /** @param {string} path Đường dẫn trang quản lý (vd. '/ntv-trang-quan-tri-viec-lam-da-luu.html') */
  async open(path) {
    await this.navigate(path);
    await expect(this.suggestedJobsHeading).toBeVisible({ timeout: 30000 });
  }

  /** Bấm "Xem thêm" ở section Việc làm gợi ý và chờ tới Personalized page. */
  async openSuggestedJobsSeeMore(personalizedPath) {
    await expect(this.suggestedSeeMoreLink).toHaveAttribute('href', personalizedPath);
    await Promise.all([
      this.page.waitForURL((url) => url.pathname === personalizedPath, { timeout: 30000 }),
      this.actions.click(this.suggestedSeeMoreLink),
    ]);
  }
}

module.exports = { JobManagementPage };
