const { expect } = require('@playwright/test');
const { BasePage } = require('../BasePage');

const SETTINGS_PATH = '/cai-dat-thong-bao.html';
const SAVE_SETTING_PATTERN = /\/communication-settings\/notification-settings/;
const CHANNEL_SWITCH_NAME = { email: /Thông báo qua Email/, app: /Thông báo qua Ứng dụng/ };

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * REQ-020 (JS-8779 Centralized Notification): trang "Cài đặt thông báo" hợp nhất 3 section
 * (Thông báo việc làm đã lưu, Thông báo từ hệ thống, Nhà tuyển dụng đang theo dõi); mỗi nhóm có một
 * selector với các switch kênh Email / Ứng dụng, bật tắt là lưu ngay.
 */
class NotificationSettingsPage extends BasePage {
  constructor(page, featureName = 'notification_settings') {
    super(page, featureName);
    this.supportMenuBtn = page.getByRole('button', { name: /Hỗ trợ và thông báo/ });
    this.settingsMenuItem = page.getByText('Cài đặt thông báo', { exact: true });
    this.sectionNav = page.getByRole('navigation', { name: 'Điều hướng cài đặt thông báo' });
    this.savedAlertsHeading = page.getByRole('heading', { level: 2, name: /^Thông báo việc làm đã lưu \(\d+\)$/ });
    this.systemHeading = page.getByRole('heading', { level: 2, name: 'Thông báo từ hệ thống' });
    this.followingHeading = page.getByRole('heading', { level: 2, name: 'Nhà tuyển dụng đang theo dõi' });
    this.alertCriteria = page.getByRole('region', { name: 'Bộ lọc tìm kiếm' });
    this.errorToast = page.getByText('Đã có lỗi xảy ra, vui lòng thử lại sau.', { exact: true });
  }

  async open() {
    await this.navigate(SETTINGS_PATH);
    await this.expectLoaded();
  }

  /** Avatar > "Hỗ trợ và thông báo" > "Cài đặt thông báo" (đổi tên từ "Cài đặt thông báo qua Email"). */
  async openFromAccountMenu() {
    await this.actions.click(this.accountMenuButton);
    await this.actions.click(this.supportMenuBtn);
    await expect(this.settingsMenuItem).toBeVisible({ timeout: 15000 });
    await Promise.all([
      this.page.waitForURL(/\/cai-dat-thong-bao\.html/, { timeout: 30000 }),
      this.actions.click(this.settingsMenuItem),
    ]);
    await this.expectLoaded();
  }

  async expectLoaded() {
    await expect(this.sectionNav).toBeVisible({ timeout: 30000 });
    await expect(this.systemHeading).toBeVisible();
  }

  async expectSectionNavigation(items) {
    for (const item of items) {
      await expect(this.sectionNav.getByRole('link', { name: item, exact: true })).toBeVisible();
    }
    await expect(this.sectionNav.getByRole('link')).toHaveCount(items.length);
    await expect(this.savedAlertsHeading).toBeVisible();
    await expect(this.followingHeading).toBeVisible();
  }

  groupSelector(groupName) {
    return this.page.getByRole('button', { name: new RegExp(`^${escapeRegex(groupName)}: `) });
  }

  channelSwitch(channel) {
    return this.page.getByRole('switch', { name: CHANNEL_SWITCH_NAME[channel] });
  }

  /** Label selector của nhóm phản ánh tổ hợp kênh đang bật ("Ứng dụng, Email" / "Email" / "Ứng dụng" / "Tắt thông báo"). */
  async expectGroupLabel(groupName, label) {
    await expect(this.groupSelector(groupName)).toHaveAccessibleName(`${groupName}: ${label}`, { timeout: 15000 });
  }

  async openGroupSelector(groupName) {
    await this.actions.click(this.groupSelector(groupName));
    await expect(this.groupSelector(groupName)).toHaveAttribute('aria-expanded', 'true');
  }

  /**
   * Bật/tắt một kênh trong selector đang mở và chờ request lưu hoàn tất.
   * @param {'email'|'app'} channel
   * @returns {Promise<{ body: Record<string, unknown>, status: number }>}
   */
  async toggleChannel(channel) {
    const control = this.channelSwitch(channel);
    await expect(control).toBeVisible({ timeout: 15000 });
    const [response] = await Promise.all([
      this.page.waitForResponse((res) => res.request().method() === 'POST' && SAVE_SETTING_PATTERN.test(res.url()), { timeout: 30000 }),
      this.actions.click(control),
    ]);
    return { body: response.request().postDataJSON() || {}, status: response.status() };
  }

  async expectChannelState(channel, enabled) {
    await expect(this.channelSwitch(channel)).toHaveAttribute('aria-checked', String(enabled));
  }

  /** Giả lập API lưu cài đặt trả 5xx (US3). */
  async failNextSettingSaves() {
    await this.page.route(SAVE_SETTING_PATTERN, (route) => (route.request().method() === 'POST'
      ? route.fulfill({ status: 500, contentType: 'application/json', body: '{"message":"Internal Server Error"}' })
      : route.continue()));
  }

  async expectSaveErrorToast() {
    await expect(this.errorToast).toBeVisible({ timeout: 15000 });
  }

  async expectSavedAlertCount(count) {
    await expect(this.savedAlertsHeading).toHaveAccessibleName(`Thông báo việc làm đã lưu (${count})`, { timeout: 20000 });
  }

  /** Card job alert hiển thị từ khoá và chip địa điểm (vd. "TP.HCM (2 xã/phường)"). */
  async expectSavedAlertWithLocation(keyword, locationChip) {
    const criteria = this.alertCriteria.filter({ hasText: locationChip });
    await expect(criteria.first(), `Job alert phải giữ địa điểm "${locationChip}"`).toBeVisible({ timeout: 20000 });
    await expect(this.page.getByText(keyword, { exact: true }).first()).toBeVisible();
  }
}

module.exports = { NotificationSettingsPage, SETTINGS_PATH };
