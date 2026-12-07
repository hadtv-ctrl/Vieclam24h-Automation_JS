const { expect } = require('@playwright/test');

const escapeRegExp = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Filter Occupation (ngành nghề / job title) trong drawer kết quả Chớp Chatbot — regression JS-9033, JS-9023.
 * Được ChopChatbotPage sở hữu; dùng page, actions và occupationTrigger của owner.
 */
class ChopChatbotOccupationHelper {
  /** @param {import('../ChopChatbotPage').ChopChatbotPage} owner */
  constructor(owner) {
    this.owner = owner;
  }

  occupationPanel() {
    const page = this.owner.page;
    const searchInput = page.getByRole('textbox', { name: 'Tìm kiếm ngành nghề' });
    const optionList = page.locator('[data-test-id="select-dropdown__option-list"]').last();
    const footer = page.locator('[data-test-id="select-dropdown__footer"]').last();
    return {
      searchInput,
      clearSearchBtn: page.getByRole('button', { name: 'Xoá tìm kiếm' }),
      optionList,
      selectedOptions: optionList.locator('button:has(i.svicon-check)'),
      applyBtn: footer.getByRole('button', { name: 'Áp dụng', exact: true }),
      clearFilterBtn: footer.getByRole('button', { name: 'Xoá bộ lọc', exact: true }),
    };
  }

  /**
   * Chip Occupation trên drawer hiển thị đúng 1 job title, không có "+N" (JS-9033).
   * @param {string} expectedTitle Title chuẩn trong list suggest của API (vd. 'Kế toán nội bộ')
   */
  async expectOccupationChipShowsSingleTitle(expectedTitle) {
    const chip = this.owner.occupationTrigger.last();
    await expect(chip).toBeVisible({ timeout: 15000 });
    await expect(chip).toHaveText(new RegExp(`^\\s*${escapeRegExp(expectedTitle)}\\s*$`, 'i'));
    await expect(chip).not.toContainText(/\+\s*\d+/);
  }

  /**
   * Panel Occupation chỉ có đúng 1 title được chọn và không có bản trùng do user nhập khác hoa/thường (JS-9033).
   * @param {string} expectedTitle
   * @param {string} typedTitle Giá trị user gõ trong câu chat (vd. 'KẾ TOÁN NỘI BỘ')
   */
  async expectSingleSelectedOccupation(expectedTitle, typedTitle) {
    const panel = this.occupationPanel();
    await expect(panel.optionList).toBeVisible({ timeout: 15000 });
    await expect(panel.selectedOptions).toHaveCount(1);
    await expect(panel.selectedOptions).toHaveText(new RegExp(`^\\s*${expectedTitle}\\s*\\S?\\s*$`, 'i'));
    const sameTitleIgnoringCase = panel.optionList.getByRole('button').filter({ hasText: new RegExp(`^\\s*${expectedTitle}\\s*\\S?\\s*$`, 'i') });
    await expect(sameTitleIgnoringCase, `Không được có 2 title "${expectedTitle}" khác nhau chỉ ở hoa/thường (vd. "${typedTitle}")`).toHaveCount(1);
  }

  /** Xoá job title đang nhập/chọn trong panel Occupation (nút X của ô tìm kiếm). */
  async clearOccupationJobTitle() {
    const panel = this.occupationPanel();
    await this.owner.actions.waitForVisible(panel.clearSearchBtn, { timeout: 10000 });
    await panel.clearSearchBtn.click();
    await expect(panel.searchInput).toHaveValue('');
    await expect(panel.selectedOptions).toHaveCount(0);
  }

  /**
   * Chọn job title khác trong panel Occupation. Panel mở ra đã điền sẵn title lấy từ câu chat và chỉ
   * liệt kê title khớp ô tìm kiếm, nên phải xoá ô tìm kiếm rồi gõ title mới (sau JS-9033/JS-9023).
   * @param {string} title Tên hoặc tiền tố tên job title (khớp từ đầu, không phân biệt hoa/thường)
   */
  async selectOccupation(title) {
    const panel = this.occupationPanel();
    await this.owner.actions.waitForVisible(panel.searchInput, { timeout: 10000 });
    if (await panel.clearSearchBtn.isVisible().catch(() => false)) await panel.clearSearchBtn.click();
    await panel.searchInput.click();
    await panel.searchInput.pressSequentially(title, { delay: 30 });
    const option = panel.optionList.getByRole('button', { name: new RegExp(`^\\s*${escapeRegExp(title)}`, 'i') }).first();
    await this.owner.actions.waitForVisible(option, { timeout: 15000 });
    await option.click();
    await expect(panel.selectedOptions.filter({ hasText: new RegExp(escapeRegExp(title), 'i') })).toHaveCount(1);
  }

  /** Không còn job title nào: "Áp dụng" bị disabled, chỉ còn "Xoá lọc" dùng được (JS-9023). */
  async expectOccupationApplyDisabledAndClearEnabled() {
    const panel = this.occupationPanel();
    await expect(panel.applyBtn).toBeDisabled({ timeout: 10000 });
    await expect(panel.clearFilterBtn).toBeEnabled();
  }
}

module.exports = { ChopChatbotOccupationHelper };
