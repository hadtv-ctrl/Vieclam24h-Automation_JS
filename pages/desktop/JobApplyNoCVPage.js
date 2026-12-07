const { BasePage } = require('../BasePage');
const { ScreenshotHelper } = require('../../core/utils/commonUtils');
const { JobApplyNoCVSubmitHelper } = require('./apply/JobApplyNoCVSubmitHelper');
const { initializeJobApplyNoCVLocators } = require('./apply/initializeJobApplyNoCVLocators');
const { JobApplyNoCVGuestHelper } = require('./apply/JobApplyNoCVGuestHelper');
const { JobApplyNoCVOverlayHelper } = require('./apply/JobApplyNoCVOverlayHelper');
const { JobApplyNoCVDropdownHelper } = require('./apply/JobApplyNoCVDropdownHelper');
const { JobApplyNoCVMiniProfileHelper } = require('./apply/JobApplyNoCVMiniProfileHelper');
const { JobApplyNoCVBulkApplyHelper } = require('./apply/JobApplyNoCVBulkApplyHelper');

class JobApplyNoCVPage extends BasePage {
  constructor(page) {
    super(page);
    this.screenshotHelper = new ScreenshotHelper(page, 'job-apply-nocv');
    initializeJobApplyNoCVLocators(this);
    this.guestHelper = new JobApplyNoCVGuestHelper(this);
    this.overlayHelper = new JobApplyNoCVOverlayHelper(this);
    this.dropdownHelper = new JobApplyNoCVDropdownHelper(this);
    this.miniProfileHelper = new JobApplyNoCVMiniProfileHelper(this);
    this.bulkApplyHelper = new JobApplyNoCVBulkApplyHelper(this);
    this.submitHelper = new JobApplyNoCVSubmitHelper(this);
  }

  async openApplyForm() {
    return this.guestHelper.openApplyForm();
  }

  async submitApply() {
    return this.guestHelper.submitApply();
  }

  async fillContactInfo(fullName, phone, email, intro) {
    return this.guestHelper.fillContactInfo(fullName, phone, email, intro);
  }

  async fillOtp(code) {
    return this.guestHelper.fillOtp(code);
  }

  async submitOtp() {
    return this.guestHelper.submitOtp();
  }

  async startApplyNoCV(options) {
    return this.guestHelper.startApplyNoCV(options);
  }

  async startGuestApplyNoCV() {
    return this.guestHelper.startGuestApplyNoCV();
  }

  async fillGuestContact(data) {
    return this.guestHelper.fillGuestContact(data);
  }

  async submitGuestProfile(phoneNumber) {
    return this.guestHelper.submitGuestProfile(phoneNumber);
  }

  async verifyGuestPhoneOtp(otpCode) {
    return this.guestHelper.verifyGuestPhoneOtp(otpCode);
  }

  async dismissGuestLoginModalIfVisible() {
    return this.overlayHelper.dismissGuestLoginModalIfVisible();
  }

  async registerOverlayAutoHandlers() {
    return this.overlayHelper.registerOverlayAutoHandlers();
  }

  async dismissAllBlockingModals() {
    return this.overlayHelper.dismissAllBlockingModals();
  }

  async closeActiveDropdownIfAny() {
    return this.dropdownHelper.closeActiveDropdownIfAny();
  }

  escapeRegExp(value) {
    return this.dropdownHelper.escapeRegExp(value);
  }

  async selectFromDropdownMenu(optionName, timeout) {
    return this.dropdownHelper.selectFromDropdownMenu(optionName, timeout);
  }

  async fillMiniProfile(data) {
    return this.miniProfileHelper.fillMiniProfile(data);
  }

  async bulkApply(dataJob2) {
    return this.bulkApplyHelper.bulkApply(dataJob2);
  }

  async hasNoBulkApplyJobs() {
    return this.bulkApplyHelper.hasNoBulkApplyJobs();
  }

  async waitForBulkApplyListReady(timeout) {
    return this.bulkApplyHelper.waitForBulkApplyListReady(timeout);
  }

  async submitProfile() {
    return this.submitHelper.submit();
  }
}

module.exports = { JobApplyNoCVPage };
