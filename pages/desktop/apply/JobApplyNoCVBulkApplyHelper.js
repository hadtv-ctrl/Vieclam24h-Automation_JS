class JobApplyNoCVBulkApplyHelper {
  constructor(owner) {
    this.owner = owner;
  }

  async bulkApply(dataJob2) {
    // Wait for either the bulk apply list, the success action, or the empty-state message.
    const target = this.owner.chkCheckAll.or(this.owner.btnSeeMoreJobs).or(this.owner.msgNoSimilarJobs).or(this.owner.btnBulkApplyZero);
    try {
      await target.first().waitFor({ state: 'visible', timeout: 15000 });
    } catch {
      console.log('Không tìm thấy danh sách Bulk Apply, kết thúc kịch bản.');
      return false;
    }

    const hasBulkApplyJobs = await this.owner.waitForBulkApplyListReady();
    if (!hasBulkApplyJobs) {
      console.log('Khong co job trong danh sach Bulk Apply sau khi cho danh sach render xong.');
      return false;
    }

    if (await this.owner.btnSeeMoreJobs.isVisible()) {
        console.log('Không có job nào gợi ý để Bulk Apply, kết thúc kịch bản.');
        await this.owner.clickElement(this.owner.btnSeeMoreJobs);
        return false;
    }

    if (!(await this.owner.chkCheckAll.isVisible())) {
        console.log('Không tìm thấy danh sách Bulk Apply, bỏ qua.');
        return false;
    }

    await this.owner.capture('before_bulk_apply');
    await this.owner.actions.check(this.owner.chkCheckAll);
    await this.owner.capture('after_bulk_apply');

    await this.owner.actions.waitForVisible(this.owner.btnBulkApplyReady, { timeout: 15000 });
    await this.owner.clickElement(this.owner.btnBulkApplyReady);

    // Check if missing info form or confirm modal appears for next job
    try {
      const modalAppeared = await this.owner.btnCommonSave.or(this.owner.txtProvince).first().isVisible({ timeout: 8000 }).catch(() => false);
      if (modalAppeared) {
        await this.owner.capture('and_profile2_start');

        const submitBtn = this.owner.btnCommonSave.or(this.owner.btnCommonNext).first();
        const isReadyToSubmit = await submitBtn.isEnabled({ timeout: 2000 }).catch(() => false);
        if (!isReadyToSubmit && dataJob2) {
          await this.owner.fillMiniProfile(dataJob2);
        }
        await this.owner.capture('and_profile2_end');

        if (await submitBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
          const box = await submitBtn.boundingBox();
          if (box) {
            await this.owner.page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
          } else {
            await submitBtn.click({ force: true });
          }
        }
      }
    } catch (e) {
      console.log('Error filling missing info for Bulk Apply:', e.message);
    }

    // Wait for loading icon to disappear if present
    await this.owner.waitForGlobalLoadingHidden(15000);

    // Wait for the final popup and click 'Xem thêm việc gợi ý' if present
    try {
      await this.owner.btnSeeMoreJobs.waitFor({ state: 'visible', timeout: 8000 });
      await this.owner.capture('after_click_submit_all');
      await this.owner.clickElement(this.owner.btnSeeMoreJobs);
    } catch {
      console.log('Không thấy nút Xem thêm việc gợi ý sau khi Bulk Apply thành công.');
    }

    // Ensure any remaining apply modal or backdrop is closed before navigating away
    try {
      const modal = this.owner.page.locator('#apply-job-modal');
      if (await modal.isVisible({ timeout: 2000 }).catch(() => false)) {
        const closeBtn = modal.locator('button').filter({ has: this.owner.page.locator('svg, i, [class*="close"]') }).first();
        if (await closeBtn.isVisible({ timeout: 1000 }).catch(() => false)) {
          await closeBtn.click();
        } else {
          await this.owner.page.keyboard.press('Escape');
        }
        await modal.waitFor({ state: 'hidden', timeout: 5000 });
      }
    } catch (dismissErr) {
      console.log('Modal dismiss notice:', dismissErr.message);
    }

    return true;
  }

  async hasNoBulkApplyJobs() {
    try {
      await this.owner.bulkJobCheckboxes.first().waitFor({ state: 'visible', timeout: 500 });
      return false;
    } catch {
      // Continue checking explicit empty-state signals.
    }

    try {
      await this.owner.msgNoSimilarJobs.or(this.owner.btnBulkApplyZero).first().waitFor({ state: 'visible', timeout: 3000 });
      return true;
    } catch {
      let bulkApplyText = '';
      try {
        bulkApplyText = await this.owner.btnBulkApply.textContent();
      } catch (error) {
        console.log('Bulk Apply button text was not available while checking empty state.');
      }
      return /Ứng tuyển\s*0\s*vị trí/i.test(bulkApplyText || '');
    }
  }

  async waitForBulkApplyListReady(timeout = 20000) {
    try {
      await this.owner.waitForGlobalLoadingHidden(15000);
    } catch (error) {
      console.log('Bulk Apply loading indicator was not present or did not settle before list wait.');
    }

    try {
      const result = await this.owner.page.waitForFunction(
        () => {
          const isVisible = (element) => {
            const rect = element.getBoundingClientRect();
            const style = window.getComputedStyle(element);
            return (
              style.visibility !== 'hidden' &&
              style.display !== 'none' &&
              Number(style.opacity) !== 0 &&
              rect.width > 1 &&
              rect.height > 1
            );
          };

          const jobCheckboxes = Array.from(document.querySelectorAll('[data-test-id="common__checkbox"]'))
            .filter((element) => isVisible(element) && !element.closest('[data-test-id="common__checkall"]'));

          if (jobCheckboxes.length > 0) return 'has-jobs';

          const hasEmptyState = Array.from(document.querySelectorAll('body *')).some((element) =>
            isVisible(element) &&
            /Hi\u1ec7n ch\u01b0a t\u00ecm th\u1ea5y vi\u1ec7c l\u00e0m ph\u00f9 h\u1ee3p|Kh\u00f4ng c\u00f3.*(?:job|vi\u1ec7c l\u00e0m).*g\u1ee3i \u00fd|Kh\u00f4ng t\u00ecm th\u1ea5y.*vi\u1ec7c l\u00e0m ph\u00f9 h\u1ee3p/i.test(element.textContent || '')
          );

          if (hasEmptyState) return 'empty';
          return null;
        },
        null,
        { timeout, polling: 'raf' }
      );
      return (await result.jsonValue()) === 'has-jobs';
    } catch {
      return false;
    }
  }
}

module.exports = { JobApplyNoCVBulkApplyHelper };
