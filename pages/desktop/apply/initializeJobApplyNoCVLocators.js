function initializeJobApplyNoCVLocators(owner) {
    // Locators
    owner.btnApplyNoCV = owner.page.getByRole('button', { name: /Ứng tuyển không cần CV/i }).first();
    // Container của apply form — dùng để scope locators tránh conflict với HeadlessUI popups
    owner.applyModal = owner.page.locator('[data-test-id="unified-apply__apply-job-modal"]')
      .or(owner.page.locator('.ReactModalPortal [role="dialog"]:has(input[name="mobile"])'))
      .first();
    // Locators được scope vào apply modal để tránh ambiguous match với login/verification popups
    owner.txtFullName = owner.applyModal.getByRole('textbox', { name: /Nhập họ và tên/i }).first();
    owner.txtPhone = owner.applyModal.getByRole('textbox', { name: /Nhập số điện thoại/i }).first();
    owner.accountExistsNotice = owner.page.locator(
      '[class*="notice"], [class*="alert"], [class*="modal"], [role="dialog"]'
    ).filter({
      hasText: /đã có tài khoản|đã tồn tại|đăng nhập/i,
    }).or(owner.page.getByText(/số điện thoại.*đã có tài khoản|đã được đăng ký/i)).first();
    owner.txtProvince = owner.page.getByText('Chọn tỉnh', { exact: true })
      .or(owner.page.getByRole('textbox', { name: /Chọn tỉnh/i }))
      .or(owner.page.locator('[data-test-id="common__select-input"]').filter({ hasText: /Chọn tỉnh/i }))
      .first();
    owner.txtDistrict = owner.page.getByText('Chọn quận', { exact: true })
      .or(owner.page.getByRole('textbox', { name: /Chọn quận/i }))
      .or(owner.page.locator('[data-test-id="common__select-input"]').filter({ hasText: /Chọn quận/i }))
      .first();
    owner.txtIntro = owner.page.getByRole('textbox', { name: /Chia sẻ về bản thân|Giới thiệu bản thân/i })
      .or(owner.page.getByPlaceholder(/Giới thiệu bản thân/i))
      .first();
    owner.txtBirthYear = owner.page.getByText('Chọn năm sinh', { exact: true })
      .or(owner.page.getByRole('textbox', { name: /Chọn năm sinh/i }))
      .or(owner.page.locator('[data-test-id="common__select-input"]').filter({ hasText: /Chọn năm sinh/i }))
      .first();
    owner.txtEducation = owner.page.getByText('Chọn học vấn', { exact: true })
      .or(owner.page.getByRole('textbox', { name: /Chọn học vấn/i }))
      .or(owner.page.locator('[data-test-id="common__select-input"]').filter({ hasText: /Chọn học vấn/i }))
      .first();
    owner.fileInput = owner.page.locator('input[type="file"]').first();
    owner.btnUploadFile = owner.page.getByRole('button', { name: /Chọn hình\/file|Thay hình/i }).first();
    owner.btnDone = owner.page.getByRole('button', { name: 'Xong' }).first();
    owner.btnCommonSave = owner.page.getByRole('button', { name: /Nộp hồ sơ ngay/i }).first();
    owner.chkCheckAll = owner.page.locator('[data-test-id="common__checkall"]').getByRole('checkbox').first();
    owner.bulkJobCheckboxes = owner.page.locator('[data-test-id="common__checkbox"]');
    owner.btnBulkApply = owner.page.getByRole('button', { name: /Ứng tuyển/i }).last();
    owner.btnBulkApplyZero = owner.page.getByRole('button', { name: /Ứng tuyển\s*0\s*vị trí/i }).first();
    owner.btnBulkApplyReady = owner.page.getByRole('button', { name: /\u1ee8ng tuy\u1ec3n\s*[1-9]\d*\s*v\u1ecb tr\u00ed/i }).first();
    owner.btnBulkApplyZeroStable = owner.page.getByRole('button', { name: /\u1ee8ng tuy\u1ec3n\s*0\s*v\u1ecb tr\u00ed/i }).first();
    owner.btnCommonNext = owner.page.locator('[data-test-id="common__actions-button"] [data-test-id="common__button"]').last();
    owner.btnSeeMoreJobs = owner.page.getByRole('button', { name: /Xem thêm việc gợi ý/i }).first();
    owner.msgNoSimilarJobs = owner.page
      .getByText(/Hiện chưa tìm thấy việc làm phù hợp|Không có.*(?:job|việc làm).*gợi ý|Không tìm thấy.*việc làm phù hợp/i)
      .first();
    owner.validationError = owner.page.locator('[class*="error"], [role="alert"], [class*="feedback"]')
      .filter({ hasText: /bắt buộc|vui lòng nhập|không được để trống|chưa điền/i })
      .or(owner.page.getByText(/bắt buộc.*nhập|không được để trống|vui lòng/i))
      .first();
    owner.otpModal = owner.page.locator('[class*="otp-modal"], [class*="modal"], [role="dialog"]')
      .filter({ hasText: /xác thực|mã xác minh|mã OTP/i })
      .first();
    owner.otpTitle = owner.page.getByText(/Xác thực số điện thoại|Nhập mã xác thực|Mã OTP/i).first();
    owner.otpInput = owner.page.locator('input[maxlength="1"], input[name*="otp"], input[autocomplete="one-time-code"]').first();
    owner.otpInputs = owner.page.locator('input[maxlength="1"], input[name*="otp"], input[autocomplete="one-time-code"]');
    owner.btnOtpSubmit = owner.page.getByRole('button', { name: /Xác nhận|Xác thực|Hoàn tất/i }).first();
    owner.otpError = owner.page.locator('[class*="error"], [role="alert"], [class*="feedback"]')
      .filter({ hasText: /không hợp lệ|không đúng|sai mã/i })
      .or(owner.page.getByText(/mã OTP không hợp lệ|không chính xác/i))
      .first();
    owner.msgSuccess = owner.page.getByText(/ứng tuyển thành công|nộp hồ sơ thành công/i).first();
}

module.exports = { initializeJobApplyNoCVLocators };
