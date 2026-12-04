const { test } = require('../../../core/fixtures/mobileWebTest');
const { MobileRecruiterResponsiveLabelPage } = require('../../../pages/mobile-web/MobileRecruiterResponsiveLabelPage');

test.describe('Mobile Feature: Label "Tích cực phản hồi hồ sơ" theo A/B test (JS-9013, JS-9014, JS-9015) @guest @no-auth @search @mobile @e2e @REQ-018 @regression', () => {
  test.describe.configure({ timeout: 180000 });

  test('TC-233 - AC-109 AC-110 AC-111 AC-112 Mobile Web: nhóm treatment thấy label dưới tên công ty và dải label Job detail, nhóm control không thấy', async ({ page }, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: 'Khách vãng lai Mobile Web, phiên được gán nhóm treatment của experiment responsivelabel_web_jobcard_20261203' });
    const labelPage = new MobileRecruiterResponsiveLabelPage(page);
    let paths;
    await test.step('Given Khách thuộc nhóm treatment mở trang kết quả tìm kiếm trên Mobile Web', async () => {
      await labelPage.joinExperimentGroup('treatment');
      await labelPage.openSearchResults();
      await labelPage.expectExperimentGroup('treatment');
      await labelPage.capture('mobile_treatment_search_results');
    });

    await test.step('Then Chỉ tin eligible có label, label nằm ở dòng riêng ngay dưới tên công ty', async () => {
      await labelPage.expectSomeCardsLabelled();
      await labelPage.expectCardLabelLayout();
      paths = await labelPage.getEligibleAndIneligiblePaths();
    });

    await test.step('When Khách mở Job detail của tin eligible', async () => {
      await labelPage.openJobDetail(paths.eligible);
    });

    await test.step('Then Header Job detail có dải label ngay dưới dòng Hạn nộp hồ sơ', async () => {
      await labelPage.expectDetailBannerBelowDeadline();
      await labelPage.capture('mobile_treatment_detail_eligible', false);
    });

    await test.step('When Khách chuyển sang nhóm control và mở lại cùng Job detail', async () => {
      await labelPage.joinExperimentGroup('control');
      await labelPage.openJobDetail(paths.eligible);
    });

    await test.step('Then Nhóm control không thấy dải label', async () => {
      await labelPage.expectExperimentGroup('control');
      await labelPage.expectNoDetailBanner();
      await labelPage.capture('mobile_control_detail_eligible', false);
    });
  });
});
