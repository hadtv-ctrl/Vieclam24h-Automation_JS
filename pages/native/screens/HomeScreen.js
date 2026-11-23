'use strict';

const { NativeBasePage } = require('../NativeBasePage');

/** Tab "Khám phá" (home). A null locator has not been captured on that platform yet. */
class HomeScreen extends NativeBasePage {
  static locators = {
    searchBar: { android: 'text:Tìm công việc tại đây...', ios: null },
    notificationIcon: { android: 'id:ic-notification', ios: null },
    jobList: { android: 'id:list-jobs', ios: null },
    recommendTitle: { android: 'uia:new UiSelector().textStartsWith("Việc gợi ý cho")', ios: null },
    tabHome: { android: 'id:tab-home', ios: null },
    tabMyJob: { android: 'id:tab-my-job', ios: null },
    tabProfile: { android: 'id:tab-profile', ios: null },
  };

  constructor() {
    super('home');
  }

  async waitUntilLoaded(timeout = 30000) {
    await this.el('searchBar').waitForDisplayed({ timeout });
  }

  async isOnHome(timeout = 3000) {
    return this.isVisible(this.el('searchBar'), timeout);
  }

  /** Brings the app back to tab "Khám phá" from any inner screen (back up to `maxBack` times). */
  async goHome(maxBack = 5) {
    for (let i = 0; i < maxBack && !(await this.isVisible(this.el('tabHome'), 2000)); i += 1) {
      await driver.back();
    }
    await this.tap(this.el('tabHome'));
    await this.waitUntilLoaded();
  }

  /** Logged-in home shows "Việc gợi ý cho <tên>"; guests do not. */
  async isLoggedIn(timeout = 10000) {
    return this.isVisible(this.el('recommendTitle'), timeout);
  }

  async recommendTitleText() {
    return this.el('recommendTitle').getText();
  }

  async tapSearchBar() {
    await this.tap(this.el('searchBar'));
  }
}

module.exports = { HomeScreen };
