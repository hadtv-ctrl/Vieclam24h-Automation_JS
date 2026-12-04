/**
 * Quy tắc hiển thị SĐT trên màn "Xác thực OTP" (REQ-017 / JS-9069): 3 số đầu + "****" + 3 số cuối.
 */

/** "0942061949" -> "094****949" (đúng 4 dấu *). */
function maskPhone(phone) {
  const digits = String(phone).replace(/\D/g, '');
  return `${digits.slice(0, 3)}****${digits.slice(-3)}`;
}

/**
 * Chuỗi regex khớp SĐT đầy đủ ("0942061949") hoặc đã che ("094****949").
 * Dùng cho regression của luồng khác đi qua màn OTP, không dùng để chứng minh REQ-017.
 * @param {string} phone SĐT đầy đủ vừa yêu cầu OTP
 */
function otpPhonePattern(phone) {
  const digits = String(phone).replace(/\D/g, '');
  if (digits.length < 7) return digits;
  return `(?:${digits}|${digits.slice(0, 3)}\\*+${digits.slice(-3)})`;
}

module.exports = { maskPhone, otpPhonePattern };
