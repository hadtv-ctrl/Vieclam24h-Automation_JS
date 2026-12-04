const { expect } = require('@playwright/test');
const { generateRandomVNPhone } = require('../../../core/utils/commonUtils');

/**
 * Onboarding mini 3 bước trên Personalized Page và các thao tác biên khu vực.
 * Thứ tự từ JS-8838 (US-5, release 19/11/2026): 1/3 Khu vực → 2/3 Mức lương → 3/3 Vị trí công việc
 * (V1.0 cũ: Vị trí → Khu vực → Mức lương). Mỗi bước assert nhãn "n/3 - …" nên mọi spec gọi helper đều kiểm luôn thứ tự.
 * Gọi chéo qua `this.owner` để MobilePersonalizePage vẫn override được từng bước.
 */
class PersonalizeOnboardingHelper {
  /** @param {import('../PersonalizePage').PersonalizePage} owner */
  constructor(owner) {
    this.owner = owner;
  }

  khacBtn() {
    const o = this.owner;
    return o.step2Modal.getByRole('button', { name: /Khác/i }).or(o.page.getByRole('button', { name: /Khác/i })).first();
  }

  /** Nhãn tiến trình của từng bước mini-onboarding theo thứ tự mới (JS-8838 US-5). */
  static stepLabel(stepNumber) {
    return { 1: '1/3 - Khu vực', 2: '2/3 - Mức lương', 3: '3/3 - Vị trí công việc' }[stepNumber];
  }

  /** Mini-onboarding đang ở đúng bước `stepNumber` (1 = Khu vực, 2 = Mức lương, 3 = Vị trí công việc). */
  async expectMiniOnboardingStep(stepNumber) {
    const label = PersonalizeOnboardingHelper.stepLabel(stepNumber);
    await expect(this.owner.page.getByText(label).first()).toBeVisible({ timeout: 15000 });
  }

  /**
   * Personalized page hiển thị job list ngay, không bắt làm mini-onboarding (JS-8838 US-2 AC10).
   * Data còn thiếu được hỏi ở section phụ bên cạnh job list ("Chớp ơi, tìm thêm việc đúng nhu cầu!"),
   * section này cũng dùng nhãn "1/3 - Khu vực" nên không dùng nhãn bước để phân biệt.
   */
  async expectJobListWithoutMiniOnboarding() {
    const o = this.owner;
    await expect(o.personalizedHeading).toBeVisible({ timeout: 20000 });
    await expect(o.curatedJobListTitle).toBeVisible({ timeout: 20000 });
    await expect(o.unlockListText).toBeHidden();
    await expect(o.missingDataSectionTitle).toBeVisible();
  }

  async completeDirectMiniOnboarding(jobTitle = 'nhân viên bán hàng', minSalary = '10', maxSalary = '15') {
    await this.owner.completeLocationStep(['TP.HCM']);
    await this.owner.completeSalaryStep(minSalary, maxSalary);
    await this.owner.completeJobTitleStep(jobTitle);
  }

  /** Chọn 5 khu vực hợp lệ ban đầu trong Onboarding mini */
  async select5Locations(options = {}) {
    const o = this.owner;
    await o.waitForElement(o.chonToiDa5Text, 15000);
    for (const name of ['TP.HCM', 'Hà Nội', 'Bình Dương', 'Đồng Nai', 'Cần Thơ']) {
      const btn = o.getLocationBtn(name);
      await o.waitForElement(btn, 5000);
      await o.actions.click(btn);
    }
    if (options.capture !== false) {
      await o.capture('step2_5_locations_selected');
    }
  }

  /** Thử chọn khu vực thứ 6 vượt biên tối đa 5 */
  async select6thLocationIfAvailable() {
    const o = this.owner;
    try {
      const khacBtn = this.khacBtn();
      if (await khacBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await khacBtn.click({ force: true });
        const sixthLocation = o.sixthLocationBtn;
        await sixthLocation.waitFor({ state: 'attached', timeout: 3000 }).catch(() => null);
        if (await sixthLocation.isVisible().catch(() => false) && !(await sixthLocation.isDisabled().catch(() => false))) {
          await sixthLocation.click({ force: true }).catch(() => null);
        }
      }
    } catch (_) {
      // Khu vực thứ 6 có thể bị khoá: đó chính là hành vi biên cần quan sát
    } finally {
      await o.capture('step2_6th_location_boundary_checked');
      // Đóng dropdown Khác để lộ nút Tiếp theo
      await this.khacBtn().click({ force: true }).catch(() => null);
      await o.step2Modal.getByText(/Bạn đang tìm việc làm|Chọn tối đa 5/i).first().click({ force: true }).catch(() => null);
      await o.tiepTheoBtn.waitFor({ state: 'visible', timeout: 5000 }).catch(() => null);
    }
  }

  /** Mở danh sách các khu vực mở rộng để kiểm tra giới hạn biên */
  async openExtendedLocationsDropdown() {
    const khacBtn = this.khacBtn();
    if (await khacBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await khacBtn.click({ force: true });
      await this.owner.sixthLocationBtn.waitFor({ state: 'attached', timeout: 3000 }).catch(() => null);
    }
  }

  /** Bước 1/3 - Khu vực: chọn khu vực rồi bấm Tiếp theo, trang chuyển sang bước 2/3 (không reload). */
  async completeLocationStep(locations = ['TP.HCM']) {
    const o = this.owner;
    await this.expectMiniOnboardingStep(1);
    await o.waitForElement(o.chonToiDa5Text, 15000);
    await o.capture('onboarding_01_location_before_selection');
    for (const locName of locations) {
      await o.actions.click(o.getLocationBtn(locName));
    }
    await o.capture('onboarding_02_location_selected');
    await o.actions.click(o.tiepTheoBtn);
    await this.expectMiniOnboardingStep(2);
  }

  /** Bước 2/3 - Mức lương: nhập khoảng lương rồi bấm Tiếp theo, trang chuyển sang bước 3/3. */
  async completeSalaryStep(minSalary = '10', maxSalary = '15') {
    const o = this.owner;
    await this.expectMiniOnboardingStep(2);
    await o.waitForElement(o.salaryInputs.first(), 10000);
    await o.actions.fill(o.salaryInputs.nth(0), minSalary);
    await o.actions.fill(o.salaryInputs.nth(1), maxSalary);
    await o.capture('onboarding_03_salary_range_entered');
    await o.actions.click(o.tiepTheoBtn);
    await this.expectMiniOnboardingStep(3);
  }

  /** Bước 3/3 - Vị trí công việc: nhập vị trí, chọn gợi ý (nếu có) rồi bấm Hoàn tất. */
  async completeJobTitleStep(jobTitle = 'nhân viên bán hàng') {
    const o = this.owner;
    await this.expectMiniOnboardingStep(3);
    const input = o.dataTestId.first();
    await o.waitForElement(input, 15000);
    await o.actions.click(input);
    await o.actions.fill(input, jobTitle);

    // Gợi ý autocomplete là optional: vị trí nhập tay vẫn hợp lệ khi API không trả gợi ý trùng khớp.
    const suggestionItem = o.page.locator('div, li, span, p').filter({ hasText: new RegExp(`^${jobTitle}`, 'i') }).last();
    await suggestionItem.waitFor({ state: 'visible', timeout: 6000 }).catch(() => null);
    if (await suggestionItem.isVisible().catch(() => false)) {
      await o.actions.click(suggestionItem);
    }
    await o.capture('onboarding_04_job_title_entered');
    await expect(o.hoanTatBtn).toBeEnabled({ timeout: 10000 });
    await o.actions.click(o.hoanTatBtn);
  }

  /** Xác thực giao diện Personalized Page sau khi hoàn tất Onboarding mini */
  async verifyPersonalizedPageAfterOnboarding() {
    const o = this.owner;
    await o.waitForElement(o.finalPersonalizeHeading, 20000);
    await o.criteriaCard.waitFor({ state: 'visible', timeout: 10000 }).catch(() => null);
    await o.capture('onboarding_05_criteria_card_and_recommendations');
  }

  /** Mở trực tiếp Personalized Page, đăng ký + xác thực, dừng ở Bước 1/3 - Khu vực của mini-onboarding. */
  async reachMiniOnboardingFirstStep(phone = null, otp = '1111', fullName = 'Hà Đinh') {
    const o = this.owner;
    await o.navigateToPersonalizedPage();
    await o.closeBannerIfVisible();
    await o.registerPhoneAndOtp(phone || generateRandomVNPhone(), otp);
    await o.enterFullNameAndAcceptConsent(fullName);
    await this.expectMiniOnboardingStep(1);
    await o.waitForElement(o.chonToiDa5Text, 15000);
    await o.capture('onboarding_step1_location_ready');
  }

  /** Bấm một nút khu vực (bỏ chọn nếu đang chọn, chọn nếu chưa) */
  async toggleLocation(btnName, captureName, options = {}) {
    await this.owner.actions.click(this.owner.getLocationBtn(btnName));
    if (options.capture) {
      await this.owner.capture(captureName);
    }
  }
}

module.exports = { PersonalizeOnboardingHelper };
