const { expect } = require('@playwright/test');

// Job card của danh sách kết quả chính: trang tìm kiếm open_from=0201_<trang>_*, trang SEO tỉnh/ngành open_from=0401_<trang>_*.
// User đã đăng nhập còn có khối việc gợi ý dùng cùng thẻ a[data-job-id] nên phải lọc theo open_from.
const RESULT_JOB_CARD_SELECTOR = 'a[data-job-id][href*="open_from=0201_"], a[data-job-id][href*="open_from=0401_"]';

/**
 * JS-8944 điểm chạm 2: section "Chưa tìm thấy việc làm ưng ý?" + nút "Nhận thông báo" cuối danh sách việc,
 * cùng các nút lưu tìm kiếm phía trên danh sách ("+ Tạo thông báo việc làm", "Tìm kiếm đã lưu (N)").
 * Được JobSearchPage sở hữu qua `this.alertSectionHelper`.
 */
class JobSearchAlertSectionHelper {
  /** @param {import('../JobSearchPage').JobSearchPage} owner */
  constructor(owner) {
    this.owner = owner;
    const page = owner.page;
    this.jobCards = page.locator(RESULT_JOB_CARD_SELECTOR);
    this.alertSectionHeading = page.getByRole('heading', { name: 'Chưa tìm thấy việc làm ưng ý?', level: 3 });
    this.alertSectionDescription = page.getByText('Nhận thông báo ngay khi có việc làm mới phù hợp với tìm kiếm này');
    this.receiveAlertBtn = page.getByRole('button', { name: /Nhận thông báo\s*$/ });
    this.createAlertAboveBtn = page.getByRole('button', { name: /Tạo thông báo việc làm\s*$/ });
    this.savedSearchCountBtn = page.getByRole('button', { name: /Tìm kiếm đã lưu \(\d+\)/ });
    this.paginationPage2Link = page.getByRole('link', { name: '2', exact: true });
    this.resultTitle = page.getByRole('heading', { level: 1 }).first();
  }

  /**
   * Mở trang kết quả theo query string (vd. `q=kinh doanh&page=2`).
   * @param {Record<string, string|number>} params
   */
  async openSearchResults(params) {
    // encodeURIComponent (không dùng URLSearchParams): site không giải mã dấu '+' thành khoảng trắng trong từ khoá.
    const query = Object.entries(params).map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`).join('&');
    await this.owner.navigateToPath(`/tim-kiem-viec-lam-nhanh?${query}`);
    // Mobile Web không có h1 hiển thị → chờ tiêu đề hoặc job card đầu tiên.
    await expect(this.resultTitle.or(this.jobCards.first()).first()).toBeVisible({ timeout: 30000 });
  }

  /**
   * Mở trang kết quả theo đường dẫn tương đối đầy đủ (vd. trang SEO tỉnh thành kèm query).
   * @param {string} relativePath
   */
  async openSearchResultsPath(relativePath) {
    await this.owner.navigateToPath(relativePath);
    // Mobile Web không có h1 hiển thị → chờ tiêu đề hoặc job card đầu tiên.
    await expect(this.resultTitle.or(this.jobCards.first()).first()).toBeVisible({ timeout: 30000 });
  }

  /**
   * Đường dẫn tương đối (không query) của `count` job đầu tiên trong danh sách.
   * @param {number} count
   * @param {{ excludeCompanyPattern?: string }} [options] Bỏ qua job có tên công ty khớp regex (vd. NTD cá nhân, xem Q-015-01)
   */
  async getJobPaths(count = 1, options = {}) {
    await expect(this.jobCards.first()).toBeVisible({ timeout: 30000 });
    const hrefs = await this.jobCards.evaluateAll((links, { n, excludeCompanyPattern }) => {
      const exclude = excludeCompanyPattern ? new RegExp(excludeCompanyPattern, 'i') : null;
      return links
        .filter((a) => {
          const company = a.querySelectorAll('h3')[1]?.textContent?.trim() || '';
          return !(exclude && exclude.test(company));
        })
        .slice(0, n)
        .map((a) => a.getAttribute('href'));
    }, { n: count, excludeCompanyPattern: options.excludeCompanyPattern });
    return hrefs.filter(Boolean).map((href) => href.split('?')[0]);
  }

  async scrollToAlertSection() {
    await this.alertSectionHeading.scrollIntoViewIfNeeded({ timeout: 20000 });
  }

  /**
   * Section hiển thị đúng nội dung và nằm ngay sau job card cuối cùng, trước khối phân trang (US 2.1 AC1).
   * @param {{ expectPagination?: boolean }} [options]
   */
  async expectAlertSectionAfterLastJob(options = {}) {
    await this.scrollToAlertSection();
    await expect(this.alertSectionHeading).toBeVisible();
    await expect(this.alertSectionDescription).toBeVisible();
    await expect(this.receiveAlertBtn).toBeVisible();
    const position = await this.alertSectionHeading.evaluate((heading, selector) => {
      const follows = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      const cards = Array.from(document.querySelectorAll(selector));
      const pageLinks = Array.from(document.querySelectorAll('a[href*="tim-kiem-viec-lam-nhanh"]'))
        .filter((a) => /^\d+$/.test(a.textContent.trim()));
      return {
        cardsBefore: cards.filter((c) => follows(c, heading)).length,
        cardsAfter: cards.filter((c) => follows(heading, c)).length,
        pageLinksBefore: pageLinks.filter((p) => follows(p, heading)).length,
        pageLinksAfter: pageLinks.filter((p) => follows(heading, p)).length,
      };
    }, RESULT_JOB_CARD_SELECTOR);
    expect(position.cardsBefore, 'Section phải nằm sau các job card').toBeGreaterThan(0);
    expect(position.cardsAfter, 'Không được có job card nào sau section').toBe(0);
    expect(position.pageLinksBefore, 'Phân trang không được nằm trước section').toBe(0);
    if (options.expectPagination) {
      expect(position.pageLinksAfter, 'Phân trang phải nằm sau section').toBeGreaterThan(0);
    }
  }

  /** Không có section bật thông báo (trang rỗng, không tiêu chí, hoặc đã có alert trùng). */
  async expectAlertSectionHidden() {
    await expect(this.alertSectionHeading).toBeHidden({ timeout: 15000 });
    await expect(this.receiveAlertBtn).toBeHidden();
  }

  async clickReceiveAlert() {
    await this.scrollToAlertSection();
    await this.owner.actions.click(this.receiveAlertBtn);
  }

  async goToNextResultsPage() {
    await this.paginationPage2Link.scrollIntoViewIfNeeded({ timeout: 15000 });
    await Promise.all([
      this.owner.page.waitForURL(/[?&]page=2(&|$)/, { timeout: 20000 }),
      this.owner.actions.click(this.paginationPage2Link),
    ]);
    await expect(this.jobCards.first()).toBeVisible({ timeout: 20000 });
  }

  /** Số tìm kiếm đã lưu (job alert) của tài khoản, đọc từ nút "Tìm kiếm đã lưu (N)". */
  async expectSavedSearchCount(count) {
    await expect(this.savedSearchCountBtn).toHaveAccessibleName(new RegExp(`Tìm kiếm đã lưu \\(${count}\\)`), { timeout: 20000 });
  }
}

module.exports = { JobSearchAlertSectionHelper, RESULT_JOB_CARD_SELECTOR };
