const path = require('path');
const { test, expect } = require('../../../core/fixtures/baseTest');
const applyData = require('../../../data/applyJobData.json');
const usersData = require('../../../data/users.json');
const { OnboardingPopup } = require('../../../pages/desktop/OnboardingPopup');
const { JobApplyPage } = require('../../../pages/desktop/JobApplyPage');
const { ApplySimilarJobAlertToggle } = require('../../../pages/desktop/apply/ApplySimilarJobAlertToggle');

test.describe('Feature: Ứng tuyển việc làm @auth @applyjob @desktop @e2e @REQ-003 @smoke @smoke-desktop', () => {
  let jobApplyPage;
  let newPage; // Page của tab chi tiết việc làm

  test.afterEach(async () => {
    if (newPage) await newPage.close();
  });

  test('TC-009 - AC-008 AC-100 AC-120 Ứng tuyển việc làm bằng file CV tải lên', async ({
    page,
    authenticatedUser,
    pages,
  }) => {
    const homePage = pages.homePage;
    const jobSearchPage = pages.jobSearchPage;
    const onboardingPopup = new OnboardingPopup(page);
    test.slow();
    test.setTimeout(600000); // Tăng timeout cho luồng rất dài

    await test.step('Given Tiền điều kiện: Người dùng đã đăng nhập và sẵn sàng tại trang chủ', async () => {
      await onboardingPopup.closeIfVisible(undefined, {
        modalTimeout: 15000,
        closeBtnTimeout: 5000,
        modalHiddenTimeout: 10000,
      });
      await homePage.closeBlockingModalIfVisible();
      await homePage.expectHomepageVisible();
      await expect(homePage.logo).toBeVisible();
      await homePage.capture('after_homepage_loaded');
    });

    let appliedJobUrl;
    await test.step('When Tôi mở một việc làm chi tiết và bấm "Ứng tuyển ngay"', async () => {
      await homePage.closeBlockingModalIfVisible();
      await homePage.openJobSearch();

      await jobSearchPage.capture('before_click_first_job');
      newPage = await jobSearchPage.clickFirstJob();
      await newPage.waitForLoadState();
      jobApplyPage = new JobApplyPage(newPage);

      await jobApplyPage.capture('after_job_detail_opened');
      appliedJobUrl = newPage.url();
      await jobApplyPage.startApply({ otpCode: usersData[0]?.otp });
    });

    await test.step('And Tôi chọn phương thức ứng tuyển bằng CV', async () => {
      await jobApplyPage.applyByCV();
    });

    await test.step('And Tôi tải lên file CV từ thư mục data', async () => {
      await jobApplyPage.capture('and_cv_upload_start');
      await jobApplyPage.uploadCV(applyData.cvPath);
    });

    let similarAlertToggle;
    await test.step('And Popup ứng tuyển hiển thị toggle "Nhận thông báo việc làm tương tự" đang bật (JS-9147)', async () => {
      similarAlertToggle = new ApplySimilarJobAlertToggle(newPage);
      await similarAlertToggle.expectVisibleAndOn();
    });

    let applyRequestBody;
    await test.step('And Tôi tiếp tục', async () => {
      await jobApplyPage.capture('before_and_continue');
      const applyRequest = similarAlertToggle.waitForApplyRequestBody();
      await jobApplyPage.continueApplyCV();
      applyRequestBody = await applyRequest;
    });

    await test.step('Then Hồ sơ nộp kèm yêu cầu tạo thông báo việc làm tương tự (alert_similar = 1)', async () => {
      expect(applyRequestBody.alert_similar, 'Toggle bật thì request nộp hồ sơ gửi alert_similar = 1').toBe(1);
    });

    await test.step('Then Tôi click bulk apply', async () => {
      await jobApplyPage.bulkApply();
      await jobApplyPage.capture('after_bulk_apply', true);
    });

    await test.step('Then Việc làm hiển thị trong danh sách đã ứng tuyển', async () => {
      await jobApplyPage.openAppliedJobs();
      await jobApplyPage.expectAppliedJobsVisible();
      const applyStatus = await jobApplyPage.expectAppliedJobStatus(appliedJobUrl);
      // AC-100 (JS-9044): đơn có CV vẫn hiển thị tên file dạng link
      await jobApplyPage.expectAppliedJobCvLink(appliedJobUrl);
      test.info().annotations.push({
        type: 'Trạng thái hồ sơ',
        description: applyStatus === 'delivered' ? 'Hồ sơ đã đến nhà tuyển dụng' : 'Ứng tuyển thành công (đang chờ Admin duyệt)',
      });
      await jobApplyPage.capture('applied_jobs_list_visible', true);
    });
  });
});
