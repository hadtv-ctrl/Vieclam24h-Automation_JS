const { test, expect } = require('../../../core/fixtures/mobileWebTest');
const nudgeData = require('../../../data/smartLoginNudgeData.json');
const { MobileJobSearchPage } = require('../../../pages/mobile-web/MobileJobSearchPage');
const { MobileLoginPopup } = require('../../../pages/mobile-web/MobileLoginPopup');

const FEATURE = 'smart_login_nudge_job_alert_section_mobile';

// Card việc vừa xem ở trang chủ chỉ làm cho Desktop (Q9 chốt 17/11/2026) nên Mobile Web chỉ phủ điểm chạm 2.
test.describe('Mobile Feature: Smart login nudge – section bật thông báo cuối danh sách việc (JS-8944) @mobile @e2e @REQ-015 @smart-login-nudge @search @auth @regression', () => {
  test.describe.configure({ timeout: 180000 });

  test('TC-202 - AC-091 Mobile Web: người dùng đã đăng nhập bấm "Nhận thông báo" cuối danh sách thì job alert được tạo ngay và section ẩn đi', async ({ page, authenticatedUser }, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: `Ứng viên đã đăng nhập trên Mobile Web (${authenticatedUser.phone}), chưa có job alert` });
    const jobSearchPage = new MobileJobSearchPage(page, FEATURE);
    let resultsUrl;

    await test.step('Given Ứng viên đang xem kết quả tìm kiếm theo từ khoá trên Mobile Web', async () => {
      await jobSearchPage.openSearchResults(nudgeData.searchParams);
      resultsUrl = page.url();
    });

    await test.step('Then Section "Chưa tìm thấy việc làm ưng ý?" nằm sau job cuối cùng của trang', async () => {
      await jobSearchPage.expectAlertSectionAfterLastJob();
      await jobSearchPage.capture('mobile_alert_section_visible', false);
    });

    await test.step('When Ứng viên bấm "Nhận thông báo"', async () => {
      await jobSearchPage.clickReceiveAlert();
    });

    await test.step('Then Job alert được tạo ngay: không mở popup đăng nhập, không chuyển trang, section ẩn kể cả sau khi tải lại', async () => {
      await expect(new MobileLoginPopup(page).phoneInput).toBeHidden();
      await jobSearchPage.expectAlertSectionHidden();
      await expect(page).toHaveURL(resultsUrl);
      await jobSearchPage.openSearchResults(nudgeData.searchParams);
      await jobSearchPage.expectAlertSectionHidden();
      await jobSearchPage.capture('mobile_alert_created_section_hidden');
    });
  });
});
