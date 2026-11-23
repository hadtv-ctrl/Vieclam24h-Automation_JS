'use strict';

const { NativeBasePage, uiRegex } = require('../NativeBasePage');

/** Bottom sheet "Chọn tỉnh/thành" (multi-select): search, Bỏ chọn, Áp dụng. */
class ProvincePickerScreen extends NativeBasePage {
  static locators = {
    title: { android: 'text:Chọn tỉnh/thành', ios: null },
    close: { android: '~Đóng', ios: null },
    searchInput: { android: 'uia:new UiSelector().className("android.widget.EditText")', ios: null },
    clearSearch: { android: 'id:ic-clear', ios: null },
    clearSelection: { android: '~Bỏ chọn', ios: null },
    apply: { android: '~Áp dụng', ios: null },
    noResult: { android: 'text:Không tìm thấy khu vực này', ios: null },
  };

  constructor() {
    super('province_picker');
  }

  async waitUntilLoaded(timeout = 15000) {
    await this.el('title').waitForDisplayed({ timeout });
  }

  /** Row of one province; its content-desc is the name plus a trailing space ("Đà Nẵng "). */
  provinceRow(name) {
    return this.uia(`new UiSelector().clickable(true).descriptionMatches("^${uiRegex(String(name).trim())}\\s*$")`);
  }

  /** Clears the current selection, searches `name`, ticks it and applies. Search ignores accents. */
  async selectOnly(name) {
    await this.waitUntilLoaded();
    await this.tap(this.el('clearSelection'));
    await this.type(this.el('searchInput'), name);
    await this.hideKeyboard();
    if (await this.isVisible(this.el('noResult'), 2000)) {
      throw new Error(`[ProvincePicker] Không tìm thấy tỉnh/thành "${name}"`);
    }
    await this.tap(this.provinceRow(name));
    await this.tap(this.el('apply'));
    await this.waitGone(this.el('title'));
  }
}

module.exports = { ProvincePickerScreen };
