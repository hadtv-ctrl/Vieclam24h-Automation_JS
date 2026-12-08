/**
 * Chờ chuyển đổi CV (trang Hồ sơ) xong rồi mới xác nhận.
 * Sau upload, app hiện màn chờ "Đang chuyển đổi CV sang Hồ sơ của bạn" mà nút duy nhất là "Tạm đóng màn hình".
 * Bấm nút đó sẽ đẩy việc chuyển đổi chạy ngầm; trên Mobile Web dữ liệu không được áp vào Hồ sơ.
 * Vì vậy chờ màn "Kiểm tra thông tin" (luồng mới) hoặc toast "Chuyển đổi thành công" (luồng cũ).
 * QC có lúc chuyển đổi > 60s (app ghi 15-20s) nên chờ tối đa 150s.
 */
const { expect } = require('@playwright/test');

const CONVERSION_TIMEOUT_MS = 150000;
// Sau khi màn "Kiểm tra thông tin" hiện, các mục và trạng thái nút nạp trong vài giây.
const REVIEW_READY_TIMEOUT_MS = 20000;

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
  await waitForAddToProfileEnabled(btnAddToProfile);
  await owner.clickElement(btnAddToProfile);
}

/**
 * BE QC có lúc trả kết quả chuyển đổi rỗng: màn "Kiểm tra thông tin" chỉ có "Chọn tất cả mục", không có
 * mục nào, nút "Thêm vào Hồ sơ của tôi" bị khoá và app không báo lỗi (gặp 08/12/2026 trên máy thật,
 * chạy lại cùng file thì đủ mục). Báo [ENV] thay vì timeout click khó đọc.
 */
async function waitForAddToProfileEnabled(button, timeout = REVIEW_READY_TIMEOUT_MS) {
  const enabled = await expect(button).toBeEnabled({ timeout }).then(() => true).catch(() => false);
  if (!enabled) {
    throw new Error('[ENV] Màn "Kiểm tra thông tin" không có mục nào để thêm (nút "Thêm vào Hồ sơ của tôi" bị khoá) — '
      + 'dịch vụ chuyển đổi CV trên QC trả kết quả rỗng, chạy lại sau');
  }
}

module.exports = { confirmCvConversionWhenReady, CONVERSION_TIMEOUT_MS };
