const { test, expect } = require('../../../core/fixtures/baseTest');
const alertData = require('../../../data/jobAlertData.json');
const { OnboardingPopup } = require('../../../pages/desktop/OnboardingPopup');
const { NotificationSettingsPage } = require('../../../pages/desktop/NotificationSettingsPage');

test.describe('Feature: Cài đặt thông báo hợp nhất (JS-8779 Centralized Notification) @auth @profile @desktop @e2e @REQ-020 @regression', () => {
  test.describe.configure({ timeout: 180000 });

  let settingsPage;

  test.beforeEach(async ({ page, authenticatedUser }) => {
    expect(authenticatedUser.phone, 'Fixture đăng nhập phải trả về tài khoản ứng viên').toBeTruthy();
    await new OnboardingPopup(page).closeIfVisible(undefined, { modalTimeout: 15000, closeBtnTimeout: 5000, modalHiddenTimeout: 10000 });
    settingsPage = new NotificationSettingsPage(page);
  });

  test('TC-236 - AC-117 Vào "Cài đặt thông báo" từ menu tài khoản: trang có 3 mục điều hướng và đủ 11 nhóm thông báo hệ thống với kênh mặc định', async ({}, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: 'Ứng viên mới đăng ký và đăng nhập (authSetup), chưa đổi cài đặt thông báo nào' });
    await test.step('Given Ứng viên đã đăng nhập', async () => {
      await expect(settingsPage.accountMenuButton).toBeVisible({ timeout: 20000 });
    });

    await test.step('When Ứng viên chọn avatar > "Hỗ trợ và thông báo" > "Cài đặt thông báo"', async () => {
      await settingsPage.openFromAccountMenu();
    });

    await test.step('Then Trang Cài đặt thông báo có 3 mục điều hướng và 3 section tương ứng', async () => {
      await settingsPage.expectSectionNavigation(alertData.settingsNavigation);
      await settingsPage.capture('notification_settings_opened');
    });

    await test.step('And Section "Thông báo từ hệ thống" hiển thị đủ 11 nhóm, label đúng kênh hỗ trợ mặc định', async () => {
      for (const group of alertData.systemGroupsDefault) {
        await settingsPage.expectGroupLabel(group.name, group.label);
      }
    });
  });

  test('TC-237 - AC-118 Bật/tắt từng kênh lưu ngay, label đổi theo tổ hợp kênh và giữ nguyên sau khi tải lại trang', async ({}, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: `Ứng viên đã đăng nhập; nhóm "${alertData.toggleGroup}" đang bật cả Ứng dụng và Email` });
    const group = alertData.toggleGroup;
    await test.step('Given Ứng viên mở trang Cài đặt thông báo, nhóm đang bật cả 2 kênh', async () => {
      await settingsPage.open();
      await settingsPage.expectGroupLabel(group, 'Ứng dụng, Email');
    });

    await test.step('When Ứng viên mở selector và tắt kênh Email', async () => {
      await settingsPage.openGroupSelector(group);
      const saved = await settingsPage.toggleChannel('email');
      expect(saved.status, 'API lưu cài đặt phải thành công').toBeLessThan(400);
      expect(saved.body.enabled, 'Request lưu kênh Email = tắt').toBe(false);
    });

    await test.step('Then Switch Email tắt, Ứng dụng vẫn bật và label chỉ còn "Ứng dụng"', async () => {
      await settingsPage.expectChannelState('email', false);
      await settingsPage.expectChannelState('app', true);
      await settingsPage.expectGroupLabel(group, 'Ứng dụng');
      await settingsPage.capture('email_channel_off', false);
    });

    await test.step('When Ứng viên tắt tiếp kênh Ứng dụng', async () => {
      const saved = await settingsPage.toggleChannel('app');
      expect(saved.status).toBeLessThan(400);
      expect(saved.body.enabled).toBe(false);
    });

    await test.step('Then Label đổi thành "Tắt thông báo" và giữ nguyên sau khi tải lại trang', async () => {
      await settingsPage.expectGroupLabel(group, 'Tắt thông báo');
      await settingsPage.open();
      await settingsPage.expectGroupLabel(group, 'Tắt thông báo');
      await settingsPage.capture('group_all_off_after_reload');
    });

    await test.step('When Ứng viên bật lại kênh Email', async () => {
      await settingsPage.openGroupSelector(group);
      const saved = await settingsPage.toggleChannel('email');
      expect(saved.body.enabled).toBe(true);
    });

    await test.step('Then Label hiển thị "Email"', async () => {
      await settingsPage.expectGroupLabel(group, 'Email');
      await settingsPage.capture('email_channel_on_again', false);
    });
  });

  test('TC-238 - AC-119 Lưu cài đặt thất bại thì toggle trở về trạng thái cũ, label giữ nguyên và hiện thông báo lỗi', async ({}, testInfo) => {
    testInfo.annotations.push({ type: 'Precondition', description: `Ứng viên đã đăng nhập; nhóm "${alertData.errorGroup}" đang bật cả 2 kênh; API lưu cài đặt bị giả lập trả 500` });
    const group = alertData.errorGroup;
    await test.step('Given Ứng viên mở selector của nhóm đang bật cả 2 kênh', async () => {
      await settingsPage.open();
      await settingsPage.expectGroupLabel(group, 'Ứng dụng, Email');
      await settingsPage.openGroupSelector(group);
    });

    await test.step('When API lưu cài đặt lỗi 500 và ứng viên tắt kênh Email', async () => {
      await settingsPage.failNextSettingSaves();
      const saved = await settingsPage.toggleChannel('email');
      expect(saved.status).toBe(500);
    });

    await test.step('Then Hiện thông báo "Đã có lỗi xảy ra, vui lòng thử lại sau." và label vẫn "Ứng dụng, Email"', async () => {
      await settingsPage.expectSaveErrorToast();
      await settingsPage.expectGroupLabel(group, 'Ứng dụng, Email');
      await settingsPage.capture('save_failed_rollback', false);
    });

    await test.step('And Tải lại trang thì cài đặt trên server không đổi', async () => {
      await settingsPage.open();
      await settingsPage.expectGroupLabel(group, 'Ứng dụng, Email');
    });
  });
});
