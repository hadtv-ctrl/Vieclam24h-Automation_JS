'use strict';

/**
 * Base class for shared native Screens (PLAN-25). A Screen declares
 * `static locators = { name: { android: '...', ios: '...' } }` (one line per locator, so the
 * Dashboard Inspector can merge cells) and calls `this.el(name)` to get a WebdriverIO element.
 */

const { resolveLocator } = require('../../core/native/locators');

class NativeBasePage {
  constructor(screenKey) {
    this.screenKey = screenKey;
  }

  get platform() {
    return driver.isIOS ? 'ios' : 'android';
  }

  /** Element for a named locator of this Screen on the running platform. */
  el(name) {
    return $(resolveLocator(this.constructor.locators, name, this.platform, this.constructor.name));
  }

  /** Android-only UiSelector element (dynamic text that cannot live in `static locators`). */
  uia(selector) {
    if (this.platform !== 'android') throw new Error(`[${this.constructor.name}] uia() is Android-only`);
    return $(`android=${selector}`);
  }

  async tap(element, timeout = 15000) {
    await element.waitForDisplayed({ timeout });
    await element.click();
  }

  async type(element, value, timeout = 15000) {
    await element.waitForDisplayed({ timeout });
    await element.click();
    await element.clearValue();
    await element.setValue(String(value));
  }

  async isVisible(element, timeout = 5000) {
    try {
      await element.waitForDisplayed({ timeout });
      return true;
    } catch (_) {
      return false;
    }
  }

  async waitGone(element, timeout = 10000) {
    await element.waitForDisplayed({ timeout, reverse: true });
  }

  async hideKeyboard() {
    if (await driver.isKeyboardShown()) await driver.hideKeyboard();
  }
}

/** Escapes a value for a UiSelector string argument. */
function uiText(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

/**
 * Escapes a value for a Java regex inside UiSelector.*Matches(). The UiSelector parser passes
 * backslashes through as-is (verified on UiAutomator2 3.7), so only quotes are escaped on top.
 */
function uiRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/"/g, '\\"');
}

module.exports = { NativeBasePage, uiText, uiRegex };
