const { test, expect } = require('../../../core/fixtures/baseTest');
const data = require('../../../data/enhancePersonalizedData.json');
const { JobSearchPage } = require('../../../pages/desktop/JobSearchPage');
const { PersonalizePage } = require('../../../pages/desktop/PersonalizePage');
const { JobManagementPage } = require('../../../pages/desktop/JobManagementPage');

const FEATURE = 'enhance_personalized_page_v1';

test.describe('Feature: Enhance Personalized page v1.0 – nudge Job Goal trên trang Search (JS-8838) @desktop @e2e @REQ-016 @personalize', () => {
  test.describe.configure({ timeout: 180000 });

  let jobSearchPage;

  test.beforeEach(async ({ page }) => {
    jobSearchPage = new JobSearchPage(page, FEATURE);
  });

  test('TC-203 - AC-093 Khách vãng lai tìm kiếm có filter mức lương không thấy nudge Job Goal @guest @no-auth @deep', async ({}, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: 'Khách vãng lai (chưa đăng nhập); Desktop 1920' });
    await test.step('Given Khách mở trang kết quả tìm kiếm có filter mức lương 10 - 15 triệu', async () => {
      await jobSearchPage.openSearchResults(data.salaryFilterSearch);
      await jobSearchPage.capture('guest_search_with_salary_filter');
    });

    await test.step('Then Danh sách kết quả không có nudge câu hỏi Job Goal', async () => {
      await jobSearchPage.expectNoJobGoalNudge();
    });
  });

  test('TC-204 - AC-093 Người dùng đã đăng nhập chỉ tìm theo từ khoá (không dùng filter Địa điểm/Lương/Ngành) không thấy nudge @auth @deep', async ({ authenticatedUser }, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: `Ứng viên mới đăng nhập (${authenticatedUser.phone}), Job Goal trống cả 3 data` });
    await test.step('Given Ứng viên tìm kiếm chỉ bằng từ khoá', async () => {
      await jobSearchPage.openSearchResults(data.keywordOnlySearch);
      await jobSearchPage.capture('logged_in_keyword_only_search');
    });

    await test.step('Then Danh sách kết quả không có nudge câu hỏi Job Goal', async () => {
      await jobSearchPage.expectNoJobGoalNudge();
    });
  });

  test('TC-205 - AC-094 Người dùng có Job Goal trống Lương, filter mức lương thì nudge hỏi Lương điền sẵn đúng khoảng lương, sau job card thứ 5 @auth @deep', async ({ authenticatedUser }, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: `Ứng viên mới đăng nhập (${authenticatedUser.phone}), Job Goal trống cả 3 data` });
    await test.step('Given Ứng viên tìm kiếm có filter mức lương 10 - 15 triệu', async () => {
      await jobSearchPage.openSearchResults(data.salaryFilterSearch);
    });

    await test.step('Then Nudge hỏi "Đây là mức lương bạn mong muốn?" với giá trị điền sẵn 10 - 15 triệu', async () => {
      await jobSearchPage.expectJobGoalNudgeAsking('salary', data.salaryLabel);
    });

    await test.step('And Nudge là một block riêng nằm ngay sau job card thứ 5 của trang', async () => {
      await jobSearchPage.expectJobGoalNudgeAfterFifthJobCard();
      await jobSearchPage.capture('salary_nudge_after_5th_card', false);
    });
  });

  test('TC-206 - AC-094 Filter cả Địa điểm và Lương khi Job Goal trống thì nudge chỉ hỏi Địa điểm (ưu tiên Địa điểm > Lương) @auth @deep', async ({ authenticatedUser }, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: `Ứng viên mới đăng nhập (${authenticatedUser.phone}), Job Goal trống cả 3 data` });
    await test.step('Given Ứng viên tìm kiếm có filter tỉnh thành TP.HCM và mức lương 10 - 15 triệu', async () => {
      await jobSearchPage.openSearchResultsPath(data.provinceAndSalarySearchPath);
    });

    await test.step('Then Chỉ có 1 nudge, hỏi khu vực với giá trị điền sẵn TP.HCM', async () => {
      await jobSearchPage.expectJobGoalNudgeAsking('province', data.provinceLabel);
      await jobSearchPage.capture('province_nudge_priority', false);
    });
  });

  test('TC-207 - AC-095 Lưu nudge Lương thì nudge biến mất, không hỏi lại, và Personalized page vào thẳng job list không cần mini-onboarding @auth @regression', async ({ page, authenticatedUser }, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: `Ứng viên mới đăng nhập (${authenticatedUser.phone}), Job Goal trống cả 3 data (0/3)` });
    await test.step('Given Ứng viên đang thấy nudge hỏi Lương sau khi filter mức lương', async () => {
      await jobSearchPage.openSearchResults(data.salaryFilterSearch);
      await jobSearchPage.expectJobGoalNudgeAsking('salary', data.salaryLabel);
    });

    await test.step('When Ứng viên bấm "Đồng ý lưu"', async () => {
      await jobSearchPage.saveJobGoalNudge();
      await jobSearchPage.capture('salary_nudge_saved', false);
    });

    await test.step('Then Tìm kiếm lại với cùng filter mức lương thì không còn nudge hỏi Lương', async () => {
      await jobSearchPage.openSearchResults(data.salaryFilterSearch);
      await jobSearchPage.expectNoJobGoalNudge();
    });

    await test.step('And Personalized page hiển thị job list ngay (không khoá danh sách bởi mini-onboarding), data còn thiếu hỏi ở section phụ bên cạnh', async () => {
      const personalizePage = new PersonalizePage(page, FEATURE);
      await personalizePage.navigateToPersonalizedPage();
      await personalizePage.expectJobListWithoutMiniOnboarding();
      await personalizePage.capture('personalized_page_job_list_without_onboarding');
    });
  });

  async function openSuggestedJobsSeeMoreFrom(page, managePage) {
    const jobManagementPage = new JobManagementPage(page, FEATURE);
    await test.step(`Given Ứng viên mở trang ${managePage.name}`, async () => {
      await jobManagementPage.open(managePage.path);
      await jobManagementPage.capture('manage_jobs_page_opened');
    });

    await test.step('When Ứng viên bấm "Xem thêm" ở section Việc làm gợi ý', async () => {
      await jobManagementPage.openSuggestedJobsSeeMore(data.personalizedPagePath);
    });
  }

  test('TC-208 - AC-096 CTA "Xem thêm" ở Việc làm gợi ý trang Việc làm đã lưu dẫn về Personalized page, user 0/3 data làm mini-onboarding từ Khu vực @auth @deep', async ({ page, authenticatedUser }, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: `Ứng viên mới đăng nhập (${authenticatedUser.phone}), Job Goal trống cả 3 data (0/3)` });
    await openSuggestedJobsSeeMoreFrom(page, data.manageJobPages.savedJobs);

    await test.step('Then Personalized page mở ra và bắt buộc mini-onboarding, bước đầu tiên là 1/3 - Khu vực', async () => {
      const personalizePage = new PersonalizePage(page, FEATURE);
      await expect(page).toHaveURL((url) => url.pathname === data.personalizedPagePath);
      await expect(personalizePage.unlockListText).toBeVisible({ timeout: 20000 });
      await personalizePage.expectMiniOnboardingStep(1);
      await personalizePage.capture('personalized_page_mini_onboarding_step1');
    });
  });

  test('TC-209 - AC-096 CTA "Xem thêm" ở Việc làm gợi ý trang Việc làm đã ứng tuyển dẫn về Personalized page, user 0/3 data làm mini-onboarding từ Khu vực @auth @deep', async ({ page, authenticatedUser }, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: `Ứng viên mới đăng nhập (${authenticatedUser.phone}), Job Goal trống cả 3 data (0/3)` });
    await openSuggestedJobsSeeMoreFrom(page, data.manageJobPages.appliedJobs);

    await test.step('Then Personalized page mở ra và bắt buộc mini-onboarding, bước đầu tiên là 1/3 - Khu vực', async () => {
      const personalizePage = new PersonalizePage(page, FEATURE);
      await expect(page).toHaveURL((url) => url.pathname === data.personalizedPagePath);
      await expect(personalizePage.unlockListText).toBeVisible({ timeout: 20000 });
      await personalizePage.expectMiniOnboardingStep(1);
      await personalizePage.capture('personalized_page_mini_onboarding_step1');
    });
  });
});
