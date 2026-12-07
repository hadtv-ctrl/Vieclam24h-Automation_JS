const { test, expect } = require('../../../core/fixtures/baseTest');
const nudgeData = require('../../../data/smartLoginNudgeData.json');
const { JobSearchPage } = require('../../../pages/desktop/JobSearchPage');
const { LoginPopup } = require('../../../pages/desktop/LoginPopup');

const FEATURE = 'smart_login_nudge_job_alert_section';

test.describe('Feature: Smart login nudge – section bật thông báo cuối danh sách việc (JS-8944) @desktop @e2e @REQ-015 @smart-login-nudge @search', () => {
  test.describe.configure({ timeout: 180000 });

  let jobSearchPage;

  test.beforeEach(async ({ page }) => {
    jobSearchPage = new JobSearchPage(page, FEATURE);
  });

  test('TC-196 - AC-089 Section "Chưa tìm thấy việc làm ưng ý?" nằm sau job cuối, trước phân trang, ở cả trang 1 và trang 2 @guest @no-auth @deep', async ({}, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: 'Khách vãng lai; kết quả tìm kiếm có nhiều trang; Desktop 1920' });
    await test.step('Given Khách mở trang kết quả tìm kiếm theo từ khoá', async () => {
      await jobSearchPage.openSearchResults(nudgeData.searchParams);
      await jobSearchPage.capture('search_results_page_1');
    });

    await test.step('Then Trang 1 có section bật thông báo ngay sau job cuối cùng và trước khối phân trang', async () => {
      await jobSearchPage.expectAlertSectionAfterLastJob({ expectPagination: true });
      await jobSearchPage.capture('alert_section_page_1', false);
    });

    await test.step('When Khách chuyển sang trang 2', async () => {
      await jobSearchPage.goToNextResultsPage();
    });

    await test.step('Then Trang 2 cũng có section bật thông báo đúng vị trí', async () => {
      await jobSearchPage.expectAlertSectionAfterLastJob({ expectPagination: true });
      await jobSearchPage.capture('alert_section_page_2', false);
    });
  });

  test('TC-198 - AC-089 Trang kết quả không có tiêu chí tìm kiếm thì không có section bật thông báo @guest @no-auth @deep', async ({}, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: 'Khách vãng lai; trang tìm việc không có từ khoá / bộ lọc (Q11 đã chốt 17/11/2026)' });
    await test.step('Given Khách mở trang tìm việc không kèm tiêu chí', async () => {
      await jobSearchPage.navigate();
      await jobSearchPage.expectJobSearchPageVisible();
    });

    await test.step('Then Không có section bật thông báo dù danh sách có kết quả', async () => {
      await jobSearchPage.expectAlertSectionHidden();
      await jobSearchPage.capture('no_criteria_no_alert_section');
    });
  });

  test('TC-199 - AC-090 Khách bấm "Nhận thông báo", đăng nhập thành công thì job alert được tạo theo bộ lọc và quay lại đúng trang kết quả @guest @no-auth @deep', async ({ page, workerUserData }, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: 'Khách vãng lai đang ở trang 2 kết quả tìm kiếm; tài khoản ứng viên mới đăng ký qua API, chưa có job alert' });
    let resultsUrl;
    await test.step('Given Khách đang xem trang 2 của kết quả tìm kiếm theo từ khoá', async () => {
      await jobSearchPage.openSearchResults({ ...nudgeData.searchParams, page: 2 });
      resultsUrl = page.url();
      await jobSearchPage.expectAlertSectionAfterLastJob();
    });

    await test.step('When Khách bấm "Nhận thông báo" và đăng nhập thành công bằng SĐT + OTP', async () => {
      await jobSearchPage.clickReceiveAlert();
      const loginPopup = new LoginPopup(page, FEATURE);
      await loginPopup.capture('login_popup_from_alert_section', false);
      await loginPopup.loginWithPhoneOtpInOpenModal(workerUserData.user);
    });

    await test.step('Then Người dùng quay lại đúng trang kết quả (từ khoá, số trang) đang xem', async () => {
      await expect(page).toHaveURL(resultsUrl, { timeout: 30000 });
    });

    await test.step('And Job alert theo bộ lọc được tạo tự động (Tìm kiếm đã lưu = 1) và section bật thông báo ẩn đi', async () => {
      await jobSearchPage.expectSavedSearchCount(1);
      await jobSearchPage.expectAlertSectionHidden();
      await jobSearchPage.capture('alert_created_after_login');
    });
  });

  test('TC-200 - AC-091 Người dùng đã đăng nhập bấm "Nhận thông báo" thì job alert được tạo ngay, không mở đăng nhập @auth @regression', async ({ page, authenticatedUser }, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: `Ứng viên đã đăng nhập (${authenticatedUser.phone}), chưa có job alert` });
    let resultsUrl;
    await test.step('Given Ứng viên đang xem kết quả tìm kiếm, chưa lưu tìm kiếm nào', async () => {
      await jobSearchPage.openSearchResults(nudgeData.searchParams);
      resultsUrl = page.url();
      await jobSearchPage.expectSavedSearchCount(0);
      await jobSearchPage.expectAlertSectionAfterLastJob();
    });

    await test.step('When Ứng viên bấm "Nhận thông báo"', async () => {
      await jobSearchPage.clickReceiveAlert();
    });

    await test.step('Then Job alert được tạo (Tìm kiếm đã lưu = 1), không mở popup đăng nhập, không chuyển trang', async () => {
      await jobSearchPage.expectSavedSearchCount(1);
      await expect(new LoginPopup(page).phoneInput).toBeHidden();
      await expect(page).toHaveURL(resultsUrl);
    });

    await test.step('And Section bật thông báo ẩn với bộ lọc đã có alert, kể cả sau khi tải lại trang (Q17)', async () => {
      await jobSearchPage.expectAlertSectionHidden();
      await jobSearchPage.openSearchResults(nudgeData.searchParams);
      await jobSearchPage.expectAlertSectionHidden();
      await jobSearchPage.capture('alert_section_hidden_after_created');
    });
  });

  test('TC-201 - AC-092 Khách huỷ đăng nhập sau khi bấm "Nhận thông báo" thì không tạo alert, kể cả khi đăng nhập lại từ header @guest @no-auth @deep', async ({ page, workerUserData }, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: 'Khách vãng lai đang ở trang kết quả tìm kiếm; tài khoản ứng viên mới đăng ký qua API' });
    let resultsUrl;
    await test.step('Given Khách đang xem kết quả tìm kiếm theo từ khoá', async () => {
      await jobSearchPage.openSearchResults(nudgeData.searchParams);
      resultsUrl = page.url();
    });

    const loginPopup = new LoginPopup(page, FEATURE);
    await test.step('When Khách bấm "Nhận thông báo" rồi đóng popup đăng nhập', async () => {
      await jobSearchPage.clickReceiveAlert();
      await loginPopup.closeLoginModal();
    });

    await test.step('Then Khách ở lại trang kết quả với bộ lọc giữ nguyên, section vẫn hiển thị', async () => {
      await expect(page).toHaveURL(resultsUrl);
      await jobSearchPage.expectAlertSectionAfterLastJob();
      await jobSearchPage.capture('stay_on_results_after_cancel', false);
    });

    await test.step('When Sau đó khách đăng nhập từ nút Đăng nhập trên header', async () => {
      await jobSearchPage.clickLoginNavButton();
      await loginPopup.loginWithPhoneOtpInOpenModal(workerUserData.user);
    });

    await test.step('Then Không có job alert nào được tạo từ lần bấm đã huỷ (Tìm kiếm đã lưu = 0)', async () => {
      await jobSearchPage.openSearchResults(nudgeData.searchParams);
      await jobSearchPage.expectSavedSearchCount(0);
      await jobSearchPage.expectAlertSectionAfterLastJob();
      await jobSearchPage.capture('no_alert_after_header_login', false);
    });
  });
});
