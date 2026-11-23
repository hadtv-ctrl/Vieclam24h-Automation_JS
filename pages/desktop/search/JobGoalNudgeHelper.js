const { expect } = require('@playwright/test');
const { RESULT_JOB_CARD_SELECTOR } = require('./JobSearchAlertSectionHelper');

/**
 * JS-8838 US-2: nudge câu hỏi Job Goal trong danh sách kết quả tìm kiếm (chỉ user đã đăng nhập).
 * Mỗi lần chỉ 1 câu, ưu tiên Địa điểm > Lương > Ngành, giá trị điền sẵn theo filter, nút "Đồng ý lưu".
 * Được JobSearchPage sở hữu qua `this.jobGoalNudgeHelper`.
 */
const QUESTION_HEADINGS = {
  province: 'Thường xuyên tìm việc ở những khu vực này?',
  salary: 'Đây là mức lương bạn mong muốn?',
};

class JobGoalNudgeHelper {
  /** @param {import('../JobSearchPage').JobSearchPage} owner */
  constructor(owner) {
    this.owner = owner;
    const page = owner.page;
    this.jobCards = page.locator(RESULT_JOB_CARD_SELECTOR);
    this.saveNudgeBtn = page.getByRole('button', { name: 'Đồng ý lưu', exact: true });
    this.nudgeBlock = page.locator('div').filter({ has: this.saveNudgeBtn }).filter({
      has: page.getByRole('heading', { level: 3 }),
    }).last();
    this.nudgeHeading = this.nudgeBlock.getByRole('heading', { level: 3 });
  }

  /** Chờ danh sách kết quả hiển thị đủ để nudge (nếu có) đã được render ở vị trí sau card thứ 5. */
  async waitForResultList() {
    await expect(this.jobCards.first()).toBeVisible({ timeout: 30000 });
    const count = await this.jobCards.count();
    await this.jobCards.nth(Math.min(4, count - 1)).scrollIntoViewIfNeeded({ timeout: 15000 });
  }

  /**
   * Nudge hỏi đúng loại câu hỏi và điền sẵn đúng giá trị user vừa filter (AC4, AC5).
   * @param {'province'|'salary'} questionType
   * @param {string} prefilledValue Ví dụ 'TP.HCM' hoặc '10 - 15 triệu'
   */
  async expectNudgeAsking(questionType, prefilledValue) {
    await this.waitForResultList();
    await expect(this.saveNudgeBtn).toHaveCount(1, { timeout: 20000 });
    await this.saveNudgeBtn.scrollIntoViewIfNeeded();
    await expect(this.nudgeHeading).toHaveText(QUESTION_HEADINGS[questionType]);
    await expect(this.nudgeBlock).toContainText(prefilledValue);
  }

  /** Không có nudge Job Goal nào trong danh sách. */
  async expectNoNudge() {
    await this.waitForResultList();
    await expect(this.saveNudgeBtn).toHaveCount(0, { timeout: 10000 });
    for (const heading of Object.values(QUESTION_HEADINGS)) {
      await expect(this.owner.page.getByRole('heading', { name: heading })).toHaveCount(0);
    }
  }

  /** Nudge nằm ngay sau job card thứ 5 của trang (trang có >= 5 job) — AC7. */
  async expectNudgeAfterFifthJobCard() {
    const position = await this.saveNudgeBtn.evaluate((btn, selector) => {
      const cards = Array.from(document.querySelectorAll(selector));
      return cards.filter((c) => Boolean(c.compareDocumentPosition(btn) & Node.DOCUMENT_POSITION_FOLLOWING)).length;
    }, RESULT_JOB_CARD_SELECTOR);
    expect(position, 'Số job card đứng trước nudge').toBe(5);
  }

  /** Bấm "Đồng ý lưu" và chờ lưu thành công: nudge biến mất, không chuyển trang (AC9). */
  async saveNudge() {
    const urlBefore = this.owner.page.url();
    const saveResponse = this.owner.page.waitForResponse(
      (res) => /\/user-profile/.test(res.url()) && res.request().method() === 'POST',
      { timeout: 20000 },
    );
    await this.owner.actions.click(this.saveNudgeBtn);
    const response = await saveResponse;
    expect(response.status(), 'API lưu Job Goal').toBeLessThan(300);
    await expect(this.saveNudgeBtn).toHaveCount(0, { timeout: 15000 });
    expect(this.owner.page.url()).toBe(urlBefore);
  }
}

module.exports = { JobGoalNudgeHelper, QUESTION_HEADINGS };
