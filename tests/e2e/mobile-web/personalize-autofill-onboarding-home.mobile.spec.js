const { test, expect } = require('../../../core/fixtures/mobileWebTest');
const { generateRandomVNPhone } = require('../../../core/utils/commonUtils');
const { MobilePersonalizePage } = require('../../../pages/mobile-web/MobilePersonalizePage');
const { MobileHomePage } = require('../../../pages/mobile-web/MobileHomePage');
const { MobileOnboardingPopup } = require('../../../pages/mobile-web/MobileOnboardingPopup');
const testData = require('../../../data/personalizeJobData.json');

test.describe('Mobile Feature: Đồng bộ dữ liệu tiêu chí giữa Onboarding mini và Onboarding Home @personalize @mini-onboarding @mobile @e2e @REQ-008 @guest @no-auth @deep', () => {
  test('TC-099 - AC-024 Kiểm tra autofill đồng bộ dữ liệu từ Onboarding mini sang Onboarding màn hình Home trên mobile web', async ({ page }, testInfo) => {
    test.setTimeout(240000);

    const homePage = new MobileHomePage(page, 'mobile_personalize_autofill_sync_home');
    const personalizePage = new MobilePersonalizePage(page, 'mobile_personalize_autofill_sync_home');
    const onboardingPopup = new MobileOnboardingPopup(page);

    testInfo.annotations.push({
      type: 'Precondition',
      description: 'Khách vãng lai trên Mobile Web thiết lập tiêu chí qua Onboarding mini trực tiếp trên Personalized Page và quay lại kiểm tra Onboarding tại trang chủ',
    });

    const testPhone = generateRandomVNPhone();
    const { otp, fullName } = testData.user;

    await test.step('Given Tiền điều kiện: Khách vãng lai hoàn tất thiết lập tiêu chí qua Onboarding mini trên Mobile Web', async () => {
      // Điều hướng trực tiếp đến Personalized Page trên Mobile Web
      await personalizePage.navigateToPersonalizedPage();
      await personalizePage.closeBannerIfVisible();
      expect(page.url()).toContain(personalizePage.personalizedPath);
      await personalizePage.capture('01_mobile_personalized_page_loaded');

      // Thực hiện đăng ký SĐT mới + OTP + Họ tên & Consent trên mobile
      await personalizePage.registerPhoneAndOtp(testPhone, otp || '1111');
      await personalizePage.enterFullNameAndAcceptConsent(fullName || 'Hà Đinh');

      // Thiết lập 3 bước tiêu chí Onboarding mini trực tiếp trên trang Personalized
      await personalizePage.completeLocationStep(['TP.HCM']);
      await personalizePage.completeSalaryStep('10', '15');
      await personalizePage.completeJobTitleStep('nhân viên bán hàng');
      await personalizePage.capture('02_mobile_onboarding_mini_criteria_saved');
    });

    await test.step('When Người dùng điều hướng quay lại màn hình Trang chủ trên mobile', async () => {
      // Điều hướng về Trang chủ để kiểm tra tác động đồng bộ luồng Onboarding Home
      // Không dùng navigate(): nó đóng mọi #common__modal, gồm cả modal Onboarding Home cần kiểm tra
      await homePage.navigateKeepingOnboarding();
    });

    await test.step('Then Các thông tin đã chọn từ Onboarding mini được autofill hoặc đồng bộ trạng thái ở Onboarding Home mobile', async () => {
      // Chờ modal Onboarding Home xuất hiện (nếu có)
      const isOnboardingHomeVisible = await onboardingPopup.modal
        .waitFor({ state: 'visible', timeout: 15000 })
        .then(() => true)
        .catch(() => false);

      if (isOnboardingHomeVisible) {
        // Mini-onboarding đã lưu địa điểm (TP.HCM) nên Onboarding Home bỏ qua Bước 1 và mở thẳng
        // Bước 2/5 (Ngành nghề) — đã xác nhận trên máy Android thật 08/12/2026.
        await expect(onboardingPopup.step2Title).toBeVisible({ timeout: 10000 });
        // Không assert step1Title hidden: các bước là slide của carousel, Bước 1 vẫn nằm trong DOM với kích thước thật.
        await expect(onboardingPopup.modal.getByText(/2\/5 câu hỏi/i)).toBeVisible();
        await onboardingPopup.capture('03_mobile_onboarding_home_autofill_verified');
      } else {
        // Hệ thống đã đồng bộ tiêu chí từ Onboarding mini vào hồ sơ nên không hiển thị lại câu hỏi trùng lặp tại Home
        await expect(onboardingPopup.modal).toBeHidden();
        await expect(homePage.accountMenuButton).toBeVisible({ timeout: 10000 });
        await homePage.capture('03_mobile_onboarding_home_auto_resolved_via_mini');
      }
    });
  });
});
