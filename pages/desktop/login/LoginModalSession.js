/**
 * Đăng nhập / huỷ trong popup Đăng nhập đang mở sẵn (mở từ một điểm chạm bất kỳ, không qua header).
 * Được LoginPopup sở hữu; dùng chung page, actions và locator SĐT/OTP của popup.
 */
class LoginModalSession {
  /** @param {import('../LoginPopup').LoginPopup} popup */
  constructor(popup) {
    this.popup = popup;
    this.page = popup.page;
    this.actions = popup.actions;
  }

  /**
   * Đăng nhập bằng SĐT + OTP SMS. Popup mặc định "Nhận OTP qua Zalo"; OTP cố định 1111 của QC chỉ áp dụng kênh SMS.
   * @param {{ phone?: string, username?: string, otp?: string }} user Tài khoản đã đăng ký (workerUserData.user)
   */
  async loginWithPhoneOtpInOpenModal(user) {
    const popup = this.popup;
    const phone = user.phone || user.username;
    if (!phone) throw new Error('loginWithPhoneOtpInOpenModal: thiếu số điện thoại của tài khoản test');
    await popup.phoneInput.waitFor({ state: 'visible', timeout: 20000 });
    await popup.fillPhone(phone);
    await popup.requestSmsOtp({ maxAttempts: 3, otpTimeout: 10000, loadingTimeout: 15000 });
    await popup.otpInputs.first().waitFor({ state: 'visible', timeout: 15000 });
    await popup.fillOtpCode(user.otp || '1111');
    const consentAgreeBtn = this.page.getByRole('button', { name: 'Đồng ý', exact: true });
    if (await consentAgreeBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await this.actions.click(consentAgreeBtn);
    }
    await popup.otpInputs.first().waitFor({ state: 'hidden', timeout: 45000 });
  }

  /** Đóng popup đăng nhập bằng nút X của popup (huỷ đăng nhập; popup không đóng bằng phím Esc). */
  async closeLoginModal() {
    const popup = this.popup;
    await popup.phoneInput.waitFor({ state: 'visible', timeout: 20000 });
    // Nút X là icon nằm ngay trong dialog đăng nhập (không có accessible name), scope theo dialog chứa tiêu đề popup.
    const loginDialog = this.page.getByRole('dialog').filter({ has: this.page.getByRole('heading', { name: 'Đăng nhập hoặc Đăng ký' }) });
    const closeBtn = loginDialog.locator('[data-test-id="common__close-button"], [class*="svicon-close"]').first();
    await this.actions.click(closeBtn);
    await popup.phoneInput.waitFor({ state: 'hidden', timeout: 10000 });
  }
}

module.exports = { LoginModalSession };
