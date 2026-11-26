const { expect } = require('@playwright/test');

const NO_CV_TEXT = 'Không có CV';
const CV_VALUE = /Không có CV|\.(pdf|docx?)/i;
const CV_FILE_NAME = /\.(pdf|docx?)/i;

/**
 * Kiểm tra cột/nhãn "CV ứng tuyển" của một đơn trong "Việc làm đã ứng tuyển" (JS-9044).
 * - Desktop: mỗi đơn là một <tr>. Mobile Web: mỗi đơn là một thẻ <div>.
 * Được BasePage sở hữu; dùng page/appliedJobsList/appliedJobsHelper của owner.
 */
class AppliedJobCvHelper {
  /** @param {import('../BasePage').BasePage} owner */
  constructor(owner) {
    this.owner = owner;
  }

  /**
   * Khối đơn ứng tuyển chứa cả tin (link id<số>.html hoặc tiêu đề) và giá trị CV ứng tuyển.
   * `.last()`: các khối bao ngoài (danh sách, bảng) đứng trước trong DOM, khối sâu nhất là dòng/thẻ của đơn.
   */
  entryFor(jobUrl, jobTitle = '') {
    const page = this.owner.page;
    const jobId = (String(jobUrl || '').match(/id(\d+)\.html/i) || [])[1];
    if (!jobId && !jobTitle) {
      throw new Error(`Không xác định được tin tuyển dụng để kiểm tra CV ứng tuyển: ${jobUrl}`);
    }
    let marker = jobId ? page.locator(`a[href*="id${jobId}.html"]`) : page.getByText(jobTitle, { exact: true });
    if (jobId && jobTitle) marker = marker.or(page.getByText(jobTitle, { exact: true }));
    return this.owner.appliedJobsList.locator('tbody tr, div')
      .filter({ has: marker })
      .filter({ hasText: CV_VALUE })
      .last();
  }

  /** Đơn ứng tuyển không CV, không đính kèm file: hiện "Không có CV" dạng text, không phải link. */
  async expectAppliedJobWithoutCv(jobUrl, { jobTitle = '', timeout = 30000 } = {}) {
    const entry = this.entryFor(jobUrl, jobTitle);
    await this.owner.appliedJobsHelper.goToPageContaining(entry);
    await expect(entry.getByText(NO_CV_TEXT, { exact: true }), 'Cột CV ứng tuyển phải hiển thị "Không có CV"')
      .toBeVisible({ timeout });
    await expect(entry.locator('a').filter({ hasText: NO_CV_TEXT }), '"Không có CV" không được là link').toHaveCount(0);
    await expect(entry.locator('a[href*="blank_"]'), 'Không còn link tới file PDF rỗng blank_…pdf').toHaveCount(0);
  }

  /** Đơn ứng tuyển có CV/file đính kèm: hiện tên file dạng link tới file CV, không hiện "Không có CV". */
  async expectAppliedJobCvLink(jobUrl, { jobTitle = '', timeout = 30000 } = {}) {
    const entry = this.entryFor(jobUrl, jobTitle);
    await this.owner.appliedJobsHelper.goToPageContaining(entry);
    const cvLink = entry.locator('a[href]').filter({ hasText: CV_FILE_NAME });
    await expect(cvLink, 'Cột CV ứng tuyển phải hiển thị tên file CV dạng link').toBeVisible({ timeout });
    // Không loại trừ tên "blank_…": CV thật có thể đặt tên như vậy; hệ thống phân biệt bằng cờ, không theo tên file
    await expect(cvLink).toHaveAttribute('href', /\.(pdf|docx?)(?:[?#]|$)/i);
    await expect(entry.getByText(NO_CV_TEXT, { exact: true }), 'Đơn có CV không được hiển thị "Không có CV"').toHaveCount(0);
  }
}

module.exports = { AppliedJobCvHelper };
