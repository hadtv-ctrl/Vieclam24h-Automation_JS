const { test } = require('../../../core/fixtures/baseTest');
const { RecruiterResponsiveLabelPage } = require('../../../pages/desktop/RecruiterResponsiveLabelPage');

test.describe('Feature: Label "Tích cực phản hồi hồ sơ" theo A/B test (JS-9013, JS-9014, JS-9015) @guest @no-auth @search @desktop @e2e @REQ-018 @regression', () => {
  test.describe.configure({ timeout: 180000 });

  let labelPage;

  test.beforeEach(async ({ page }) => {
    labelPage = new RecruiterResponsiveLabelPage(page);
  });

  test('TC-231 - AC-109 AC-110 AC-112 Nhóm treatment: job card tin eligible có label ngay sau tên công ty, Job detail có dải label dưới hạn nộp hồ sơ', async ({}, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: 'Khách vãng lai Desktop 1920, phiên được gán nhóm treatment của experiment responsivelabel_web_jobcard_20261203' });
    let paths;
    await test.step('Given Khách thuộc nhóm treatment mở trang kết quả tìm kiếm', async () => {
      await labelPage.joinExperimentGroup('treatment');
      await labelPage.openSearchResults();
      await labelPage.expectExperimentGroup('treatment');
      await labelPage.capture('treatment_search_results');
    });

    await test.step('Then Chỉ tin eligible có label, label nằm cùng dòng ngay sau tên công ty và không phải vùng bấm riêng', async () => {
      await labelPage.expectSomeCardsLabelled();
      await labelPage.expectCardLabelLayout();
      paths = await labelPage.getEligibleAndIneligiblePaths();
    });

    await test.step('When Khách mở thẳng link Job detail của tin eligible', async () => {
      await labelPage.openJobDetail(paths.eligible);
    });

    await test.step('Then Header Job detail có dải "Nhà tuyển dụng đang tích cực phản hồi hồ sơ" ngay dưới dòng Hạn nộp hồ sơ', async () => {
      await labelPage.expectDetailBannerBelowDeadline();
      await labelPage.capture('treatment_detail_eligible', false);
    });

    await test.step('When Khách mở Job detail của tin không eligible', async () => {
      await labelPage.openJobDetail(paths.ineligible);
    });

    await test.step('Then Header Job detail không có dải label', async () => {
      await labelPage.expectNoDetailBanner();
      await labelPage.capture('treatment_detail_ineligible', false);
    });
  });

  test('TC-232 - AC-111 Nhóm control: không có label trên job card và không có dải label trên Job detail của tin eligible', async ({}, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: 'Khách vãng lai Desktop 1920; tin eligible lấy từ phiên treatment, sau đó phiên được chuyển sang nhóm control' });
    let paths;
    await test.step('Given Đã xác định tin eligible từ kết quả tìm kiếm của nhóm treatment', async () => {
      await labelPage.joinExperimentGroup('treatment');
      await labelPage.openSearchResults();
      await labelPage.expectExperimentGroup('treatment');
      paths = await labelPage.getEligibleAndIneligiblePaths();
    });

    await test.step('When Khách thuộc nhóm control mở cùng trang kết quả tìm kiếm', async () => {
      await labelPage.joinExperimentGroup('control');
      await labelPage.openSearchResults();
      await labelPage.expectExperimentGroup('control');
    });

    await test.step('Then Không job card nào có label', async () => {
      await labelPage.expectNoCardLabelled();
      await labelPage.capture('control_search_results');
    });

    await test.step('When Khách nhóm control mở Job detail của tin eligible', async () => {
      await labelPage.openJobDetail(paths.eligible);
    });

    await test.step('Then Header Job detail không có dải label', async () => {
      await labelPage.expectNoDetailBanner();
      await labelPage.capture('control_detail_eligible', false);
    });
  });
});
