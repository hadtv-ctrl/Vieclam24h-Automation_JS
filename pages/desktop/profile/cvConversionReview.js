/**
 * Chờ chuyển đổi CV (trang Hồ sơ) xong rồi mới xác nhận.
 * Sau upload, app hiện màn chờ "Đang chuyển đổi CV sang Hồ sơ của bạn" mà nút duy nhất là "Tạm đóng màn hình".
 * Bấm nút đó sẽ đẩy việc chuyển đổi chạy ngầm; trên Mobile Web dữ liệu không được áp vào Hồ sơ.
 * Vì vậy chờ màn "Kiểm tra thông tin" (luồng mới) hoặc toast "Chuyển đổi thành công" (luồng cũ).
 * QC có lúc chuyển đổi > 60s (app ghi 15-20s) nên chờ tối đa 150s.
 */
const CONVERSION_TIMEOUT_MS = 150000;

/** @param {{ page: import('@playwright/test').Page, clickElement: Function, capture?: Function }} owner */
async function confirmCvConversionWhenReady(owner, { timeout = CONVERSION_TIMEOUT_MS } = {}) {
  const { page } = owner;
  const reviewScreen = page.getByText('Kiểm tra thông tin', { exact: true });
  const successToast = page.getByText('Chuyển đổi thành công');
  // BE QC có lúc trả "Phiên xử lý CV đã hết hạn" khi chuyển đổi quá lâu: lỗi môi trường, không phải script
  const expiredPopup = page.getByText('Phiên xử lý CV đã hết hạn').first();
  await reviewScreen.or(successToast).or(expiredPopup).first().waitFor({ state: 'visible', timeout });
  if (typeof owner.capture === 'function') await owner.capture('before_confirm_cv_conversion', false);
  if (await expiredPopup.isVisible()) {
    throw new Error('[ENV] QC báo "Phiên xử lý CV đã hết hạn" — dịch vụ chuyển đổi CV chậm/lỗi, chạy lại sau');
  }
  if (!(await reviewScreen.isVisible())) return; // luồng cũ: verifyAndApplyCVData xử lý toast

  const btnAddToProfile = page.getByRole('button', { name: /Thêm vào Hồ sơ của tôi/i }).first();
  await owner.clickElement(btnAddToProfile);
}

module.exports = { confirmCvConversionWhenReady, CONVERSION_TIMEOUT_MS };
