'use strict';

const { NativeBasePage } = require('../NativeBasePage');

/** "Tìm kiếm việc làm": position input, province field and the Tìm kiếm button. */
class JobSearchScreen extends NativeBasePage {
  static locators = {
    title: { android: 'text:Tìm kiếm việc làm', ios: null },
    back: { android: 'id:ic-back', ios: null },
    positionInput: { android: 'id:input-search-job-position', ios: null },
    positionSuggestions: { android: 'id:list-job-positions', ios: null },
    provinceField: { android: 'uia:new UiSelector().clickable(true).descriptionMatches("^\\S, [^,]+, [\\uE000-\\uF8FF]$")', ios: null },
    searchButton: { android: '~Tìm kiếm', ios: null },
  };

  constructor() {
    super('job_search');
  }

  async waitUntilLoaded(timeout = 30000) {
    await this.el('positionInput').waitForDisplayed({ timeout });
  }

  /**
   * Types the position. When the suggestion list offers the same text (case-insensitive) it is picked,
   * otherwise the keyboard is closed so the typed text is searched as-is.
   */
  async fillPosition(position) {
    await this.type(this.el('positionInput'), position);
    const wanted = String(position).trim().toLocaleLowerCase('vi');
    if (await this.isVisible(this.el('positionSuggestions'), 4000)) {
      const items = await $$('android=new UiSelector().resourceId("list-job-positions").childSelector(new UiSelector().clickable(true))');
      for (const item of items) {
        const label = String(await item.getAttribute('content-desc') || '').trim();
        if (label.toLocaleLowerCase('vi') === wanted) {
          await item.click();
          return label;
        }
      }
    }
    await this.hideKeyboard();
    return position;
  }

  async positionValue() {
    return this.el('positionInput').getText();
  }

  async openProvincePicker() {
    await this.hideKeyboard();
    await this.tap(this.el('provinceField'));
  }

  /** Text of the province field, e.g. "Đà Nẵng" (content-desc is "<icon>, Đà Nẵng, <icon>"). */
  async provinceText() {
    const desc = String(await this.el('provinceField').getAttribute('content-desc') || '');
    const parts = desc.split(',').map((p) => p.trim()).filter((p) => p && !/^[-]+$/.test(p));
    return parts.join(', ');
  }

  async tapSearch() {
    await this.hideKeyboard();
    await this.tap(this.el('searchButton'));
  }
}

module.exports = { JobSearchScreen };
