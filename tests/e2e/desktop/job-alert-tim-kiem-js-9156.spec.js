const { test, expect } = require('../../../core/fixtures/baseTest');
const alertData = require('../../../data/jobAlertData.json');
const { OnboardingPopup } = require('../../../pages/desktop/OnboardingPopup');
const { JobAlertSearchPage } = require('../../../pages/desktop/JobAlertSearchPage');
const { NotificationSettingsPage } = require('../../../pages/desktop/NotificationSettingsPage');

test.describe('Feature: Tạo thông báo việc làm từ trang tìm kiếm (JS-8826, JS-9156, JS-9104) @auth @search @desktop @e2e @REQ-019 @regression', () => {
  test.describe.configure({ timeout: 240000 });

  let alertPage;

  test.beforeEach(async ({ page, authenticatedUser }) => {
    expect(authenticatedUser.phone, 'Fixture đăng nhập phải trả về tài khoản ứng viên').toBeTruthy();
    await new OnboardingPopup(page).closeIfVisible(undefined, { modalTimeout: 15000, closeBtnTimeout: 5000, modalHiddenTimeout: 10000 });
    alertPage = new JobAlertSearchPage(page);
  });

  test('TC-234 - AC-113 AC-114 AC-115 Bấm liên tiếp "Tạo thông báo việc làm" khi mạng chậm: nút khoá trong lúc lưu, chỉ 1 request và 1 alert, mở lại bộ lọc không tạo trùng', async ({}, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: 'Ứng viên đã đăng nhập (authSetup); bộ lọc từ khoá + kinh nghiệm chưa được lưu; API lưu alert bị giữ lại để mô phỏng mạng chậm' });
    let savedBefore;
    await test.step('Given Ứng viên mở kết quả tìm kiếm với bộ lọc chưa lưu', async () => {
      await alertPage.openSearch(alertData.doubleSubmitSearch);
      await alertPage.expectCriteriaNotSaved();
      savedBefore = await alertPage.readSavedCount();
      await alertPage.capture('search_criteria_not_saved');
    });

    let saveGate;
    await test.step('When Mạng chậm và ứng viên bấm liên tiếp 3 lần vào "Tạo thông báo việc làm"', async () => {
      saveGate = await alertPage.holdSaveRequests();
      await alertPage.clickCreateAlertRepeatedly(2);
    });

    await test.step('Then Trong lúc lưu nút hiện loading, bị khoá và chỉ có 1 request lưu được gửi', async () => {
      await alertPage.expectCreateButtonBusy();
      await alertPage.capture('create_alert_button_busy', false);
      alertPage.expectSaveRequestCount(1);
    });

    await test.step('When Request lưu hoàn tất', async () => {
      saveGate.release();
    });

    await test.step('Then Trang chuyển sang "Đã lưu tìm kiếm" (2 ngày một lần), tìm kiếm đã lưu tăng đúng 1', async () => {
      await alertPage.expectSavedState();
      await alertPage.expectSavedCount(savedBefore + 1);
      alertPage.expectSaveRequestCount(1);
      const body = alertPage.lastSaveRequest();
      expect(body.frequency, 'Tần suất mặc định 2 ngày/lần').toBe(2);
      expect(body.is_email_enable, 'Kênh Email mặc định bật').toBe(1);
      expect(body.is_app_enable, 'Kênh Ứng dụng mặc định bật').toBe(1);
      await alertPage.capture('alert_saved_once');
    });

    await test.step('When Ứng viên mở lại đúng bộ lọc đã lưu', async () => {
      await alertPage.openSearch(alertData.doubleSubmitSearch);
    });

    await test.step('Then Không còn nút tạo, trạng thái "Đã lưu tìm kiếm" giữ nguyên và không phát sinh alert trùng', async () => {
      await alertPage.expectSavedState();
      await alertPage.expectSavedCount(savedBefore + 1);
      await alertPage.capture('saved_criteria_reopened');
    });
  });

  test('TC-235 - AC-113 AC-116 Lọc theo xã/phường rồi tạo thông báo việc làm thì alert giữ địa điểm, danh sách alert hiển thị tỉnh và số xã/phường', async ({ page }, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: 'Ứng viên đã đăng nhập (authSetup); tìm kiếm từ khoá + 2 phường của TP.HCM (sau sáp nhập), bộ lọc chưa được lưu' });
    const { params, keyword, districtIds, locationChip } = alertData.wardSearch;
    await test.step('Given Ứng viên đang xem kết quả tìm kiếm lọc theo 2 xã/phường', async () => {
      await alertPage.openSearch(params);
      await alertPage.expectCriteriaNotSaved();
      await alertPage.capture('ward_filter_results');
    });

    await test.step('When Ứng viên bấm "Tạo thông báo việc làm"', async () => {
      await alertPage.clickCreateAlert();
      await alertPage.expectSavedState();
    });

    await test.step('Then Request lưu alert mang đủ từ khoá và danh sách xã/phường đang lọc', async () => {
      alertPage.expectSaveRequestCount(1);
      const context = alertPage.lastSaveRequest().search_context || {};
      expect(decodeURIComponent(String(context.q)), 'Alert giữ từ khoá').toBe(keyword);
      expect(context.district_ids, 'Alert không được mất địa điểm xã/phường (JS-9104)').toEqual(districtIds);
      await alertPage.capture('ward_alert_saved');
    });

    const settingsPage = new NotificationSettingsPage(page);
    await test.step('When Ứng viên mở trang Cài đặt thông báo', async () => {
      await settingsPage.open();
    });

    await test.step('Then Job alert vừa tạo hiển thị từ khoá và chip địa điểm "TP.HCM (2 xã/phường)"', async () => {
      await settingsPage.expectSavedAlertWithLocation(keyword, locationChip);
      await settingsPage.capture('ward_alert_in_settings');
    });
  });
});
