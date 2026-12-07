/**
 * Bấm "Nộp hồ sơ ngay" ở form ứng tuyển không cần CV và xác nhận app đã phản hồi. Được JobApplyNoCVPage sở hữu.
 */
class JobApplyNoCVSubmitHelper {
  /** @param {import('../JobApplyNoCVPage').JobApplyNoCVPage} owner */
  constructor(owner) {
    this.owner = owner;
  }

  /** Tín hiệu app đã xử lý lượt bấm: sang bước SĐT/OTP, Bulk Apply, thông báo thành công (lỗi validate xử lý riêng). */
  responseSignal() {
    const o = this.owner;
    const page = o.page;
    return page.locator('#headlessui-portal-root input:visible')
      .or(o.otpTitle)
      .or(o.chkCheckAll)
      .or(o.btnSeeMoreJobs)
      .or(o.msgNoSimilarJobs)
      .or(o.btnBulkApplyZero)
      .or(page.getByText(/Ứng tuyển thành công|Nộp hồ sơ thành công/i))
      .first();
  }

  /**
   * QC 2026-12-05 (TC-016 Chrome, TC-014 Safari): lượt bấm thỉnh thoảng bị nuốt, form đứng yên và không tạo đơn.
   * Sau mỗi lần bấm chờ form đóng hoặc có tín hiệu phản hồi; chỉ bấm lại khi nút vẫn hiện, bật và không có tín hiệu.
   * Hết số lần bấm mà vẫn không phản hồi thì báo lỗi rõ để xem xét bug.
   * @param {{ maxAttempts?: number, responseTimeout?: number }} [options]
   */
  async submit(options = {}) {
    const o = this.owner;
    const maxAttempts = options.maxAttempts ?? 3;
    const responseTimeout = options.responseTimeout ?? 12000;
    await o.dismissGuestLoginModalIfVisible();
    await o.waitForGlobalLoadingHidden(15000);
    await o.dismissGuestLoginModalIfVisible();
    await o.actions.waitForVisible(o.btnCommonSave, { timeout: 15000 });
    await o.dismissAllBlockingModals();
    await o.dismissGuestLoginModalIfVisible();

    const signal = this.responseSignal();
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      await o.btnCommonSave.scrollIntoViewIfNeeded().catch(() => null);
      // Bấm thường trước để Playwright chờ nút ổn định; lớp phủ mỏng chặn thì mới force.
      await o.btnCommonSave.click({ timeout: 5000 })
        .catch(() => o.btnCommonSave.click({ force: true }));
      const responded = await Promise.any([
        signal.waitFor({ state: 'visible', timeout: responseTimeout }),
        o.btnCommonSave.waitFor({ state: 'hidden', timeout: responseTimeout }),
      ]).then(() => true, () => false);
      if (responded) return;
      await o.waitForGlobalLoadingHidden(10000);
      // Lỗi validate hoặc nút đã bị khoá (đang gửi) → để bước sau của test báo lỗi đúng chỗ, không bấm lại.
      if (await o.validationError.isVisible().catch(() => false)) return;
      if (!(await o.btnCommonSave.isEnabled().catch(() => false))) return;
      console.log(`[NoCV submit] Lần bấm ${attempt}/${maxAttempts} chưa thấy app phản hồi, bấm lại.`);
    }
    throw new Error(`Bấm "Nộp hồ sơ ngay" ${maxAttempts} lần nhưng form không phản hồi (không sang bước SĐT/OTP, Bulk Apply hay thông báo).`);
  }
}

module.exports = { JobApplyNoCVSubmitHelper };
