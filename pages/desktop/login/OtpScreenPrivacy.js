const { maskPhone } = require('./otpPhonePattern');

/**
 * Locator cho việc kiểm tra che SĐT trên màn "Xác thực OTP" (REQ-017 / JS-9069).
 * Chỉ trả locator; assertion đặt ở spec để truy vết được.
 */
class OtpScreenPrivacy {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.pageBody = page.locator('body');
  }

  /** Dòng "Zalo số 091****678" / "SMS số 091****678" với SĐT đã che đúng quy tắc. */
  maskedChannelLine(channel, phone) {
    const escaped = maskPhone(phone).replace(/\*/g, '\\*');
    return this.page.getByText(new RegExp(`${channel}[\\s\\S]*${escaped}`)).first();
  }
}

module.exports = { OtpScreenPrivacy };
