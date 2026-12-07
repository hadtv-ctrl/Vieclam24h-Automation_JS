const { test, expect } = require('../../../core/fixtures/baseTest');
const nudgeData = require('../../../data/smartLoginNudgeData.json');
const { HomePage } = require('../../../pages/desktop/HomePage');
const { JobDetailPage } = require('../../../pages/desktop/JobDetailPage');
const { JobSearchPage } = require('../../../pages/desktop/JobSearchPage');
const { LoginPopup } = require('../../../pages/desktop/LoginPopup');

const FEATURE = 'smart_login_nudge_home_card';
const jobIdOf = (jobPath) => jobPath.match(/id(\d+)\.html/)[1];

/**
 * Lượt xem hợp lệ = ở Job detail >= 20 giây (tab hiện) VÀ đã lướt tới khối "Địa điểm làm việc".
 * Chờ trạng thái thật (job được ghi nhận lượt xem hợp lệ), không tua giờ giả.
 */
async function viewJobValidly(jobDetailPage, jobPath) {
  await jobDetailPage.openJob(jobPath);
  await jobDetailPage.scrollToWorkplaceSection();
  await jobDetailPage.waitUntilCountedAsValidView(jobIdOf(jobPath));
  return jobDetailPage.getDisplayedJobInfo();
}

test.describe('Feature: Smart login nudge – card việc vừa xem ở login section trang chủ (JS-8944) @desktop @e2e @REQ-015 @smart-login-nudge @home', () => {
  test.describe.configure({ timeout: 240000 });

  let homePage;
  let jobDetailPage;
  let jobSearchPage;
  let jobPaths;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page, FEATURE);
    jobDetailPage = new JobDetailPage(page, FEATURE);
    jobSearchPage = new JobSearchPage(page, FEATURE);
  });

  async function givenGuestWithJobsToView(count = 1) {
    await test.step('Given Tiền điều kiện: Khách vãng lai (trình duyệt mới) lấy danh sách job đang tuyển từ trang kết quả tìm kiếm', async () => {
      await jobSearchPage.openSearchResults(nudgeData.searchParams);
      jobPaths = await jobSearchPage.getJobPaths(count, { excludeCompanyPattern: nudgeData.excludeCompanyPattern });
      expect(jobPaths).toHaveLength(count);
      await homePage.navigate();
      await homePage.expectDefaultLoginSectionVisible();
      await homePage.capture('home_default_login_section');
    });
  }

  test('TC-190 - AC-084 Khách xem hợp lệ 1 job thì login section trang chủ hiện card việc vừa xem @guest @no-auth @regression', async ({}, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: 'Khách vãng lai, thiết bị chưa có job xem hợp lệ; Desktop 1920' });
    await givenGuestWithJobsToView(1);

    let viewedJob;
    await test.step('When Khách mở Job detail, lướt tới khối "Địa điểm làm việc" và ở lại 20 giây', async () => {
      viewedJob = await viewJobValidly(jobDetailPage, jobPaths[0]);
      await jobDetailPage.capture('job_detail_valid_view_counted');
    });

    await test.step('And Khách quay lại trang chủ', async () => {
      await homePage.navigate();
    });

    await test.step('Then Login section thay nội dung mặc định bằng card của đúng job vừa xem kèm nút "Đăng nhập để xem việc làm tương tự"', async () => {
      await homePage.expectViewedJobCardVisible({ title: viewedJob.title });
      await homePage.capture('home_viewed_job_card_visible');
    });
  });

  test('TC-191 - AC-085 Job chưa lướt tới khối Địa điểm làm việc không được tính lượt xem dù mở lâu hơn 20 giây @guest @no-auth @deep', async ({}, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: 'Khách vãng lai, thiết bị chưa có job xem hợp lệ; Desktop 1920; 2 tab cùng trình duyệt' });
    await givenGuestWithJobsToView(2);

    let jobBTab;
    let jobB;
    await test.step('When Khách mở job A nhưng chỉ xem phần đầu trang, không lướt tới khối "Địa điểm làm việc"', async () => {
      await jobDetailPage.openJob(jobPaths[0]);
      // Chụp viewport (fullPage = false): ảnh full-page kéo khối "Địa điểm làm việc" vào viewport và làm job A được tính lượt xem.
      await jobDetailPage.capture('job_a_opened_no_scroll', false);
    });

    await test.step('And Cùng lúc ở tab khác khách xem hợp lệ job B (mốc đối chiếu: đã trôi qua >= 20 giây)', async () => {
      jobBTab = await jobDetailPage.openJobInNewTab(jobPaths[1]);
      await jobBTab.scrollToWorkplaceSection();
      await jobBTab.waitUntilCountedAsValidView(jobIdOf(jobPaths[1]));
      jobB = await jobBTab.getDisplayedJobInfo();
      await jobBTab.page.close();
    });

    await test.step('Then Job A (mở hơn 20 giây nhưng chưa lướt tới Địa điểm làm việc) không được tính lượt xem hợp lệ', async () => {
      await jobDetailPage.expectJobNotCountedAsValidView(jobIdOf(jobPaths[0]));
    });

    await test.step('And Card trang chủ hiện job B, không hiện job A', async () => {
      await homePage.navigate();
      await homePage.expectViewedJobCardVisible({ title: jobB.title });
      await homePage.capture('home_card_only_valid_job');
    });
  });

  test('TC-192 - AC-086 Bấm job trên card mở Job detail không cần đăng nhập và job đó không hiện lại trên card @guest @no-auth @deep', async ({}, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: 'Khách vãng lai đã xem hợp lệ đúng 1 job; Desktop 1920' });
    await givenGuestWithJobsToView(1);
    let viewedJob;
    await test.step('Given Khách đã xem hợp lệ 1 job và trang chủ đang hiện card của job đó', async () => {
      viewedJob = await viewJobValidly(jobDetailPage, jobPaths[0]);
      await homePage.navigate();
      await homePage.expectViewedJobCardVisible({ title: viewedJob.title });
    });

    let detailPage;
    await test.step('When Khách bấm vào job trên card', async () => {
      detailPage = await homePage.openViewedJobFromCard();
    });

    await test.step('Then Job detail của đúng job đó mở ra, không yêu cầu đăng nhập', async () => {
      const openedDetail = new JobDetailPage(detailPage, FEATURE);
      await expect(detailPage).toHaveURL(new RegExp(`id${jobIdOf(jobPaths[0])}\\.html`));
      await expect(openedDetail.jobTitleHeading).toHaveText(viewedJob.title);
      await expect(new LoginPopup(detailPage).phoneInput).toBeHidden();
      await openedDetail.capture('job_detail_opened_from_card');
    });

    await test.step('And Quay lại trang chủ thì job đã bấm không còn trên card, login section về mặc định', async () => {
      await homePage.navigate();
      await homePage.expectDefaultLoginSectionVisible();
      await homePage.capture('home_card_hidden_after_click');
    });
  });

  test('TC-193 - AC-087 Đăng nhập từ nút trên card thì chuyển tới trang Việc làm dành riêng cho bạn @guest @no-auth @deep', async ({ page, workerUserData }, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: 'Khách vãng lai đã xem hợp lệ 1 job; tài khoản ứng viên đã đăng ký qua API (OTP SMS 1111)' });
    await givenGuestWithJobsToView(1);
    await test.step('Given Trang chủ đang hiện card việc vừa xem', async () => {
      const viewedJob = await viewJobValidly(jobDetailPage, jobPaths[0]);
      await homePage.navigate();
      await homePage.expectViewedJobCardVisible({ title: viewedJob.title });
    });

    await test.step('When Khách bấm "Đăng nhập để xem việc làm tương tự" và đăng nhập thành công bằng SĐT + OTP', async () => {
      await homePage.clickViewedJobCardLogin();
      const loginPopup = new LoginPopup(page, FEATURE);
      await loginPopup.capture('login_popup_from_card');
      await loginPopup.loginWithPhoneOtpInOpenModal(workerUserData.user);
    });

    await test.step('Then Người dùng được chuyển tới trang Việc làm dành riêng cho bạn (Personalized page)', async () => {
      await expect(page).toHaveURL(new RegExp(nudgeData.personalizedPagePath.replace('.', '\\.')), { timeout: 30000 });
      await homePage.capture('redirected_to_personalized_page');
    });
  });

  test('TC-194 - AC-087 Đăng nhập từ login section mặc định (không có card) thì ở lại trang chủ @guest @no-auth @deep', async ({ page, workerUserData }, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: 'Khách vãng lai, thiết bị chưa có job xem hợp lệ; tài khoản ứng viên đã đăng ký qua API' });
    await test.step('Given Khách mở trang chủ, login section ở trạng thái mặc định', async () => {
      await homePage.navigate();
      await homePage.expectDefaultLoginSectionVisible();
      await homePage.capture('home_default_login_section');
    });

    await test.step('When Khách bấm "Đăng nhập" của login section và đăng nhập thành công', async () => {
      await homePage.clickDefaultLoginSectionLogin();
      await new LoginPopup(page, FEATURE).loginWithPhoneOtpInOpenModal(workerUserData.user);
    });

    await test.step('Then Người dùng ở lại trang chủ với trạng thái đã đăng nhập', async () => {
      await homePage.expectLoggedIn();
      await expect(page).toHaveURL(/\/$/);
      await homePage.expectNoGuestLoginSection();
      await homePage.capture('home_logged_in_stay');
    });
  });

  test('TC-195 - AC-088 Người dùng đã đăng nhập không thấy card việc vừa xem dù có job xem hợp lệ @auth @deep', async ({ authenticatedUser }, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: `Ứng viên đã đăng nhập (${authenticatedUser.phone})` });
    await test.step('Given Ứng viên đã đăng nhập lấy job đang tuyển từ trang kết quả tìm kiếm', async () => {
      await jobSearchPage.openSearchResults(nudgeData.searchParams);
      jobPaths = await jobSearchPage.getJobPaths(1, { excludeCompanyPattern: nudgeData.excludeCompanyPattern });
    });

    await test.step('When Ứng viên xem hợp lệ 1 job rồi quay lại trang chủ', async () => {
      await viewJobValidly(jobDetailPage, jobPaths[0]);
      await homePage.navigate();
      await homePage.expectLoggedIn();
    });

    await test.step('Then Trang chủ không hiện card việc vừa xem, cũng không hiện login section của khách', async () => {
      await homePage.expectNoGuestLoginSection();
      await homePage.capture('home_logged_in_no_card');
    });
  });
});
