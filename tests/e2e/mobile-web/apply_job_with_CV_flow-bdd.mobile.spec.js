const { test, expect } = require('../../../core/fixtures/mobileWebTest');
const applyData = require('../../../data/applyJobData.json');
const usersData = require('../../../data/users.json');
const { ApplySimilarJobAlertToggle } = require('../../../pages/desktop/apply/ApplySimilarJobAlertToggle');

test.describe('Mobile Feature: Ứng tuyển việc làm bằng CV trên Mobile Web @auth @applyjob @mobile @e2e @REQ-003 @smoke @smoke-mobile', () => {
  // Timeout cấp describe để áp dụng cả lúc setup fixture authenticatedUser (đăng nhập chậm trên WebKit)
  test.describe.configure({ timeout: 480000 });

  let jobApplyPage;
  let newPage;

  test.afterEach(async () => {
    if (newPage) await newPage.close();
  });

  test('TC-010 - AC-008 AC-100 AC-120 Ứng tuyển việc làm bằng file CV tải lên trên mobile web', async ({
    authenticatedUser,
    onboardingPopup,
    homePage,
    jobSearchPage,
    createJobApplyPage,
  }) => {

    await test.step('Given Tiền điều kiện: Người dùng mobile đã đăng nhập và sẵn sàng tại trang chủ', async () => {
      await onboardingPopup.closeIfVisible();
      await homePage.expectHomepageVisible();
      await expect(homePage.logo).toBeVisible();
      await homePage.capture('after_mobile_homepage_loaded');
    });

    let appliedJobUrl;
    await test.step('When Tôi mở việc làm chi tiết trên mobile và bấm "Ứng tuyển ngay"', async () => {
      await homePage.closeBlockingModalIfVisible();
      await homePage.openJobSearch();

      await jobSearchPage.capture('before_mobile_click_first_job');
      newPage = await jobSearchPage.clickFirstJob();
      await newPage.waitForLoadState();
      jobApplyPage = createJobApplyPage(newPage);

      await jobApplyPage.capture('after_mobile_job_detail_opened');
      appliedJobUrl = jobSearchPage.lastOpenedJobHref || newPage.url();
      await jobApplyPage.startApply({ otpCode: usersData[0]?.otp });
    });

    await test.step('And Tôi chọn phương thức ứng tuyển bằng CV trên mobile', async () => {
      await jobApplyPage.applyByCV();
    });

    await test.step('And Tôi tải lên file CV từ thư mục data', async () => {
      await jobApplyPage.capture('and_mobile_cv_upload_start');
      await jobApplyPage.uploadCV(applyData.cvPath);
    });

    let similarAlertToggle;
    await test.step('And Popup ứng tuyển hiển thị toggle "Nhận thông báo việc làm tương tự" đang bật (JS-9147)', async () => {
      similarAlertToggle = new ApplySimilarJobAlertToggle(newPage);
      await similarAlertToggle.expectVisibleAndOn();
    });

    let applyRequestBody;
    await test.step('And Tôi tiếp tục ứng tuyển', async () => {
      await jobApplyPage.capture('before_mobile_and_continue');
      const applyRequest = similarAlertToggle.waitForApplyRequestBody();
      await jobApplyPage.continueApplyCV();
      applyRequestBody = await applyRequest;
    });

    await test.step('Then Hồ sơ nộp kèm yêu cầu tạo thông báo việc làm tương tự (alert_similar = 1)', async () => {
      expect(applyRequestBody.alert_similar, 'Toggle bật thì request nộp hồ sơ gửi alert_similar = 1').toBe(1);
    });

    await test.step('Then Tôi click bulk apply trên mobile', async () => {
      await jobApplyPage.bulkApply();
      await jobApplyPage.capture('after_mobile_bulk_apply', true);
    });

    await test.step('Then Việc làm hiển thị trong danh sách đã ứng tuyển trên mobile', async () => {
      await jobApplyPage.openAppliedJobs();
      await jobApplyPage.expectAppliedJobsVisible();
      const applyStatus = await jobApplyPage.expectAppliedJobStatus(appliedJobUrl, { jobTitle: jobSearchPage.lastOpenedJobTitle });
      // AC-100 (JS-9044): đơn có CV vẫn hiển thị tên file dạng link
      await jobApplyPage.expectAppliedJobCvLink(appliedJobUrl, { jobTitle: jobSearchPage.lastOpenedJobTitle });
      test.info().annotations.push({
        type: 'Trạng thái hồ sơ',
        description: applyStatus === 'delivered' ? 'Hồ sơ đã đến nhà tuyển dụng' : 'Ứng tuyển thành công (đang chờ Admin duyệt)',
      });
      await jobApplyPage.capture('mobile_applied_jobs_list_visible', true);
    });
  });
});
