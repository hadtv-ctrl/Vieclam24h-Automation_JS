const { expect } = require('@playwright/test');
const { PersonalizePage } = require('../desktop/PersonalizePage');
const { generateRandomVNPhone } = require('../../core/utils/commonUtils');
const { MobilePersonalizeLocationHelper } = require('./personalize/MobilePersonalizeLocationHelper');

class MobilePersonalizePage extends PersonalizePage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {string} [featureName]
   */
  constructor(page, featureName) {
    super(page, featureName);
    this.locationHelper = new MobilePersonalizeLocationHelper(this);

    // Popup mời cài app đặc thù trên Mobile Web
    this.appInstallPopup = page.locator('.mbep-popup');
    this.appInstallPopupCloseBtn = this.appInstallPopup.locator('button:has(.svicon-close), button.close, [class*="close"]');

    // Input mức lương tối thiểu trên mobile
    this.minSalaryInput = page.locator('input[placeholder*="VD" i], input[role="textbox"]').or(page.getByRole('textbox', { name: /VD/i })).first();
  }

  /** Đóng popup cài app trên mobile nếu xuất hiện */
  async closeAppInstallPopupIfVisible() {
    try {
      const popup = this.appInstallPopup.first();
      if (await popup.isVisible({ timeout: 2000 }).catch(() => false)) {
        const btn = this.appInstallPopupCloseBtn.first();
        if (await btn.isVisible({ timeout: 1000 }).catch(() => false)) {
          await btn.click({ force: true }).catch(() => null);
        }
      }
    } catch (_) { }
  }

  /**
   * Đóng banner quảng cáo cản trở trên mobile nhưng bảo toàn form xác thực
   */
  async closeBannerIfVisible() {
    try {
      await this.closeAppInstallPopupIfVisible();
      const promoClose = this.page.locator('.ReactModalPortal .svicon-close, [class*="close-banner"], .absolute.top-1.right-1').first();
      if (await promoClose.isVisible({ timeout: 1500 }).catch(() => false)) {
        await promoClose.click({ force: true }).catch(() => null);
      }
    } catch (_) { }
  }

  /**
   * Điều hướng đến Personalized Page và chỉ dọn dẹp các banner quảng cáo/app popup
   * Tuyệt đối không đóng dialog/modal đăng nhập vì Personalized Page cho khách bắt buộc hiển thị form này
   */
  async navigateToPersonalizedPage() {
    await super.navigateToPersonalizedPage();
    await this.closeBannerIfVisible();
  }

  /**
   * Bước 1/3 - Khu vực trên Mobile Web (thứ tự mới JS-8838 US-5): chọn khu vực rồi bấm Tiếp theo.
   */
  async completeLocationStep(locations = ['TP.HCM']) {
    await this.expectMiniOnboardingStep(1);
    await this.waitForElement(this.chonToiDa5Text, 15000);
    await this.capture('onboarding_01_location_before_selection');
    for (const loc of locations) {
      const btn = this.getLocationBtn(loc);
      await this.waitForElement(btn, 10000);
      await btn.click({ force: true });
    }
    await this.capture('onboarding_02_location_selected');
    await this.page.getByRole('button', { name: /Tiếp theo|Tiếp tục/i }).first().click({ force: true });
    await this.expectMiniOnboardingStep(2);
  }

  /**
   * Bước 2/3 - Mức lương trên Mobile Web: nhập khoảng lương rồi bấm Tiếp theo.
   */
  async completeSalaryStep(minSalary = '10', maxSalary = '15') {
    await this.expectMiniOnboardingStep(2);
    const inputs = this.page.locator('input[placeholder*="VD" i], input[role="textbox"]');
    await this.waitForElement(inputs.first(), 10000);
    await inputs.nth(0).fill(minSalary);
    await inputs.nth(1).fill(maxSalary);
    await this.capture('onboarding_03_salary_range_entered');
    await this.page.getByRole('button', { name: /Tiếp theo|Tiếp tục/i }).first().click({ force: true });
    await this.expectMiniOnboardingStep(3);
  }

  /**
   * Bước 3/3 - Vị trí công việc trên Mobile Web:
   * nút "Nhập vị trí công việc" có thể cần bấm trước để mở input (drawer), sau đó bấm Hoàn tất.
   */
  async completeJobTitleStep(jobTitle = 'nhân viên bán hàng') {
    await this.expectMiniOnboardingStep(3);
    const openJobTitleBtn = this.page.getByRole('button', { name: /Nhập vị trí công việc/i })
      .or(this.page.locator('button').filter({ hasText: /Nhập vị trí công việc/i }))
      .first();
    if (await openJobTitleBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
      await this.actions.click(openJobTitleBtn);
    }

    const input = this.page.locator('input[name="job_title"], input[placeholder*="vị trí công việc" i], [data-test-id="common__input"], input[placeholder*="Tìm" i]').first();
    await this.waitForElement(input, 15000);
    await this.actions.click(input);
    await this.actions.fill(input, jobTitle);

    // Gợi ý autocomplete là optional: vị trí nhập tay vẫn hợp lệ khi API không trả gợi ý trùng khớp.
    const suggestionItem = this.page.locator('[role="listitem"], li, [data-test-id*="select-dropdown"] li, [data-test-id*="select-dropdown"] div')
      .filter({ hasText: new RegExp(`^${jobTitle}`, 'i') })
      .first();
    await suggestionItem.waitFor({ state: 'visible', timeout: 6000 }).catch(() => null);
    if (await suggestionItem.isVisible().catch(() => false)) {
      await suggestionItem.click({ force: true }).catch(() => null);
    }
    await this.capture('onboarding_04_job_title_entered');

    // WebKit: drawer gợi ý còn animate nên click force có thể rơi vào khoảng trống → lặp tới khi rời bước 3/3
    const submitBtn = this.page.getByRole('button', { name: /Hoàn tất/i }).first();
    const step3Label = this.page.getByText('3/3 - Vị trí công việc').first();
    await expect(async () => {
      await submitBtn.click({ timeout: 5000 });
      await expect(step3Label).toBeHidden({ timeout: 5000 });
    }).toPass({ timeout: 30000 });
  }

  /**
   * Điều hướng trực tiếp đến Personalized Page, đăng ký + xác thực, dừng ở Bước 1/3 - Khu vực trên Mobile.
   */
  async reachMiniOnboardingFirstStep(phone = null, otp = '1111', fullName = 'Hà Đinh') {
    await this.navigateToPersonalizedPage();
    await this.closeBannerIfVisible();
    await this.registerPhoneAndOtp(phone || generateRandomVNPhone(), otp);
    await this.enterFullNameAndAcceptConsent(fullName);
    await this.expectMiniOnboardingStep(1);
    await this.waitForElement(this.chonToiDa5Text, 15000);
    await this.capture('onboarding_step1_location_ready');
  }

  /** Nút khu vực trên Mobile Web (không có step2Modal như desktop) */
  getLocationBtn(name) {
    const rx = new RegExp(`^${name}`, 'i');
    return this.page.getByRole('button', { name: rx }).or(this.page.locator('button, [role="button"]').filter({ hasText: rx })).first();
  }

  // --- MobilePersonalizeLocationHelper (personalize/MobilePersonalizeLocationHelper.js) ---
  async select5Locations(options) { return this.locationHelper.select5Locations(options); }
  async deselectLocation(btnName, options) { return this.locationHelper.deselectLocation(btnName, options); }
  async selectSingleLocation(btnName, options) { return this.locationHelper.selectSingleLocation(btnName, options); }
  async openExtendedLocationsDropdown() { return this.locationHelper.openExtendedLocationsDropdown(); }
  async select6thLocationIfAvailable() { return this.locationHelper.select6thLocationIfAvailable(); }
}

module.exports = { MobilePersonalizePage, PersonalizePage: MobilePersonalizePage };
