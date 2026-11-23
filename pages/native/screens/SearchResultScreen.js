'use strict';

const { NativeBasePage } = require('../NativeBasePage');

/** Job search result list with the "Nhận thông báo việc …" banner and its "Bật thông báo" button. */
class SearchResultScreen extends NativeBasePage {
  static locators = {
    back: { android: 'id:ic-search-result-back', ios: null },
    jobList: { android: 'id:list-jobs', ios: null },
    resultCount: { android: 'uia:new UiSelector().textMatches("^\\d[\\d.,]* kết quả$")', ios: null },
    alertBanner: { android: 'uia:new UiSelector().textStartsWith("Nhận thông báo việc")', ios: null },
    enableAlertButton: { android: '~Bật thông báo', ios: null },
  };

  constructor() {
    super('search_result');
  }

  async waitUntilLoaded(timeout = 30000) {
    await this.el('back').waitForDisplayed({ timeout });
    await this.el('jobList').waitForDisplayed({ timeout });
  }

  async resultCountText() {
    return (await this.isVisible(this.el('resultCount'), 10000)) ? this.el('resultCount').getText() : '';
  }

  async hasEnableAlertButton(timeout = 10000) {
    return this.isVisible(this.el('enableAlertButton'), timeout);
  }

  /** e.g. "Nhận thông báo việc Kế Toán, Đà Nẵng". */
  async alertBannerText() {
    return this.el('alertBanner').getText();
  }

  /** Taps "Bật thông báo"; the banner disappears once the job alert is saved. */
  async enableAlert() {
    await this.tap(this.el('enableAlertButton'));
    await this.waitGone(this.el('enableAlertButton'), 15000);
  }

  async goBack() {
    await this.tap(this.el('back'));
  }
}

module.exports = { SearchResultScreen };
