const { expect } = require('@playwright/test');

class JobApplyNoCVGuestHelper {
  constructor(owner) {
    this.owner = owner;
  }

  async openApplyForm() {
    await this.owner.clickElement(this.owner.btnApplyNoCV);
    await this.owner.waitForPageReady();
  }

  async submitApply() {
    await this.owner.clickElement(this.owner.btnCommonSave);
    await this.owner.waitForPageReady();
  }

  async fillContactInfo(fullName, phone, email, intro = '') {
    if (fullName) await this.owner.fillInput(this.owner.txtFullName, fullName);
    if (phone) await this.owner.fillInput(this.owner.txtPhone, phone);
    if (email) {
      const emailField = this.owner.applyModal.locator('input[type="email"], input[name="email"]').first();
      await this.owner.fillInput(emailField, email);
    }
    if (intro) await this.owner.fillInput(this.owner.txtIntro, intro);
    await this.owner.waitForPageReady();
  }

  async fillOtp(code) {
    await this.owner.fillInput(this.owner.otpInput, code);
  }

  async submitOtp() {
    await this.owner.clickElement(this.owner.btnOtpSubmit);
    await this.owner.waitForPageReady();
  }

  async startApplyNoCV(options = {}) {
    await this.owner.clickElement(this.owner.btnApplyNoCV);
    await this.owner.handlePhoneVerificationAfterApplyIfVisible(options.otpCode);
  }

  async startGuestApplyNoCV() {
    // Đăng ký auto-handlers cho tất cả overlay có thể xuất hiện trong flow
    await this.owner.registerOverlayAutoHandlers();
    await this.owner.dismissGuestLoginModalIfVisible();
    await this.owner.dismissAllBlockingModals();
    await this.owner.clickElement(this.owner.btnApplyNoCV);
    await expect(this.owner.txtFullName).toBeVisible({ timeout: 15000 });
  }

  async fillGuestContact(data) {
    await this.owner.dismissGuestLoginModalIfVisible();
    await this.owner.dismissAllBlockingModals();
    await this.owner.fillInput(this.owner.txtFullName, data.fullName);
    await this.owner.fillInput(this.owner.txtPhone, data.phone);
  }

  async submitGuestProfile(phoneNumber = null) {
    await this.owner.dismissGuestLoginModalIfVisible();
    await this.owner.submitProfile();
    const verificationLocators = this.owner.getPhoneVerificationLocators();

    // Reset headlessui-portal-root visibility phòng trường hợp bị ẩn từ dismiss trước đó
    await this.owner.page.evaluate(() => {
      const root = document.querySelector('#headlessui-portal-root');
      if (root && root.style.display === 'none') root.style.removeProperty('display');
    }).catch(() => null);

    // Target trực tiếp phone input trong verification dialog (trong headlessui-portal-root)
    // Không dùng verificationLocators.phoneInput vì nó có thể chọn nhầm apply form input
    const verificationDialogPhone = this.owner.page.locator(
      '#headlessui-portal-root input[name="phone"], ' +
      '#headlessui-portal-root input[inputmode="numeric"], ' +
      '#headlessui-portal-root input[placeholder*="điện thoại" i]'
    ).first();

    const verificationDialogVisible = await verificationDialogPhone.isVisible({ timeout: 8000 }).catch(() => false);
    // App có thể nhảy thẳng sang bước nhập mã (ô inputmode numeric) → không điền SĐT vào ô OTP.
    const codeStepShown = await this.owner.isPhoneVerificationCodeInputVisible(verificationLocators, 1000);
    if (verificationDialogVisible && phoneNumber && !codeStepShown) {
      // Luôn fill phone vào verification dialog (không check inputValue - input này LUÔN rỗng)
      await verificationDialogPhone.fill(phoneNumber).catch(() => null);
      // Click Tiếp tục để chuyển sang bước OTP
      const continueBtn = this.owner.page.locator('#headlessui-portal-root button:has-text("Tiếp tục")').first();
      if (await continueBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await continueBtn.click({ force: true }).catch(() => null);
      } else {
        await this.owner.clickElement(verificationLocators.submitButton, { timeout: 5000, force: true });
      }
    }

    await this.owner.waitForPhoneVerificationCodeStepVisible(verificationLocators, 15000);
    await this.owner.capture('phone_verification_code_step');
  }

  async verifyGuestPhoneOtp(otpCode) {
    await this.owner.submitPhoneVerificationOtp(otpCode);
  }
}

module.exports = { JobApplyNoCVGuestHelper };
