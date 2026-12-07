class JobApplyNoCVMiniProfileHelper {
  constructor(owner) {
    this.owner = owner;
  }

  async fillMiniProfile(data) {
    // Dismiss login popup và banner trước khi fill
    await this.owner.dismissAllBlockingModals();
    await this.owner.page.evaluate(() => {
      // Proactively hide bất kỳ banner nào đang hiện
      document.querySelectorAll('.ReactModalPortal').forEach(el => {
        if (el.querySelector('img[alt="Banner"]')) el.style.display = 'none';
      });
    }).catch(() => null);
    // Province
    if (data.province) {
      try {
        const provinceBtn = this.owner.applyModal.locator('div, span, button').filter({ hasText: /^Chọn tỉnh/i }).first()
          .or(this.owner.txtProvince);
        if (await provinceBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
          await this.owner.clickElement(provinceBtn, { force: true });

          const provinceOption = this.owner.page.locator('div, li, span, button')
            .filter({ hasText: new RegExp(`^\\s*${this.owner.escapeRegExp(data.province)}\\s*$`) })
            .last();
          await provinceOption.waitFor({ state: 'visible', timeout: 5000 });
          await provinceOption.click({ force: true });
        }
      } catch (err) {
        console.log('Province option click notice:', err.message);
        await this.owner.closeActiveDropdownIfAny();
      }
    }

    // Intro (Optional based on job)
    if (data.intro) {
      try {
        const introElement = this.owner.txtIntro;
        if (await introElement.isVisible({ timeout: 3000 }).catch(() => false)) {
          await this.owner.clickElement(introElement, { force: true });
          await this.owner.fillInput(introElement, data.intro);
        }
      } catch (e) {
        console.log('Intro field notice:', e.message);
      }
    }

    // Birth Year (Optional based on job)
    if (data.birthYear && await this.owner.txtBirthYear.isVisible({ timeout: 2000 }).catch(() => false)) {
      try {
        await this.owner.clickElement(this.owner.txtBirthYear, { force: true });
        const yearOption = this.owner.page.getByRole('button', { name: data.birthYear })
          .or(this.owner.page.locator('[data-test-id="common__select-menu"]').getByText(data.birthYear, { exact: true }))
          .or(this.owner.page.getByText(data.birthYear, { exact: true }))
          .first();
        await this.owner.clickElement(yearOption, { timeout: 10000 });
      } catch (err) {
        console.log('Birth year option click notice:', err.message);
        await this.owner.closeActiveDropdownIfAny();
      }
    }

    await this.owner.closeActiveDropdownIfAny();

    // Education
    if (data.education && await this.owner.txtEducation.isVisible({ timeout: 2000 }).catch(() => false)) {
      try {
        await this.owner.clickElement(this.owner.txtEducation, { force: true });
        const eduOption = this.owner.page.getByRole('button', { name: data.education })
          .or(this.owner.page.locator('[data-test-id="common__select-menu"]').getByText(data.education, { exact: true }))
          .or(this.owner.page.getByText(data.education, { exact: true }))
          .last();
        await this.owner.clickElement(eduOption, { timeout: 10000 });
        await this.owner.closeActiveDropdownIfAny();
      } catch (err) {
        console.log('Education option click notice:', err.message);
        await this.owner.closeActiveDropdownIfAny();
      }
    }

    await this.owner.closeActiveDropdownIfAny();

    // District: select after other fields to ensure district list API response has arrived and rendered
    const districts = data.districts || (data.district ? [data.district] : []);
    if (districts.length > 0) {
      try {
        // Mở dropdown quận bằng trusted mouse click
        const districtEl = this.owner.applyModal.locator('*:has-text("Chọn quận")').last();
        const box = await districtEl.boundingBox().catch(() => null);
        if (box) {
          await this.owner.page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        } else {
          await this.owner.clickElement(districtEl, { force: true }).catch(() => null);
        }

        // Chờ menu quận hiển thị
        const districtItem = this.owner.page.locator('label, div, li, span').filter({ hasText: /Quận\s*\d+/i }).first();
        await districtItem.waitFor({ state: 'visible', timeout: 5000 }).catch(() => null);

        for (const district of districts) {
          const districtName = String(district || '').trim();
          if (!districtName) continue;

          const qEl = this.owner.page.locator('label, div, li, span').filter({ hasText: new RegExp(`^\\s*${this.owner.escapeRegExp(districtName)}\\s*$`, 'i') }).last();
          const qBox = await qEl.boundingBox().catch(() => null);
          if (qBox) {
            // Click vào ô checkbox nằm ở phía bên trái của option (offset +15px)
            await this.owner.page.mouse.click(qBox.x + 15, qBox.y + qBox.height / 2);
          } else {
            await qEl.click({ force: true }).catch(() => null);
          }
        }
      } catch (err) {
        console.log('District option click notice:', err.message);
        await this.owner.closeActiveDropdownIfAny();
      }
    }

    // Gender can be absent in some no-CV mini profile forms.
    if (data.gender) {
      const genderOption = this.owner.page.locator('label').filter({ hasText: data.gender }).locator('i').first();
      try {
        await genderOption.waitFor({ state: 'visible', timeout: 2000 });
        await this.owner.clickElement(genderOption);
      } catch (e) {
        console.log('Job hiện tại không yêu cầu chọn giới tính, bỏ qua trường optional.');
      }
    }

    // File Upload
    if (data.uploadFile) {
      let uploadSuccess = false;
      const fileInput = this.owner.fileInput || this.owner.page.locator('input[type="file"]').first();
      const hasFileInput = (await fileInput.count().catch(() => 0)) > 0;

      if (hasFileInput) {
        try {
          await fileInput.setInputFiles(data.uploadFile);
          uploadSuccess = true;
          if (await this.owner.btnDone.isVisible({ timeout: 2000 }).catch(() => false)) {
            await this.owner.clickElement(this.owner.btnDone);
          }
        } catch (fileErr) {
          console.log('FileInput setInputFiles fallback notice:', fileErr.message);
        }
      }

      if (!uploadSuccess && await this.owner.btnUploadFile.isVisible({ timeout: 2000 }).catch(() => false)) {
        try {
          const [fileChooser] = await Promise.all([
            this.owner.page.waitForEvent('filechooser', { timeout: 5000 }),
            this.owner.clickElement(this.owner.btnUploadFile),
          ]);
          await fileChooser.setFiles(data.uploadFile);
          uploadSuccess = true;
          if (await this.owner.btnDone.isVisible({ timeout: 2000 }).catch(() => false)) {
            await this.owner.clickElement(this.owner.btnDone);
          }
        } catch (chooserErr) {
          console.log('File chooser notice:', chooserErr.message);
        }
      }

      if (!uploadSuccess && !hasFileInput) {
        console.log('Job hiện tại không yêu cầu upload hình/file, bỏ qua trường optional.');
      }
    }
  }
}

module.exports = { JobApplyNoCVMiniProfileHelper };
