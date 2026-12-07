class JobApplyNoCVOverlayHelper {
  constructor(owner) {
    this.owner = owner;
  }

  async dismissGuestLoginModalIfVisible() {
    try {
      const guestModal = this.owner.page.locator('.ReactModalPortal').filter({ hasText: /chưa đăng nhập/i });
      if (await guestModal.isVisible({ timeout: 1500 }).catch(() => false)) {
        const closeBtn = guestModal.locator('button, [class*="close" i], svg, i').first();
        if (await closeBtn.isVisible({ timeout: 1000 }).catch(() => false)) {
          await closeBtn.click({ force: true }).catch(() => null);
        } else {
          await this.owner.page.keyboard.press('Escape').catch(() => null);
        }
        await guestModal.waitFor({ state: 'hidden', timeout: 2000 }).catch(() => null);
        if (await guestModal.isVisible().catch(() => false)) {
          await this.owner.page.evaluate(() => {
            document.querySelectorAll('.ReactModalPortal').forEach((el) => {
              if (el.innerText && el.innerText.includes('chưa đăng nhập')) {
                el.remove();
              }
            });
          }).catch(() => null);
        }
      }
    } catch (_e) {}
  }

  async registerOverlayAutoHandlers() {
    try {
      // Handler: Banner quảng cáo (img alt=Banner) trong ReactModalPortal.
      // Dùng JS hide thay vì real click để tránh phát sinh click event có thể đóng dropdown đang mở.
      const bannerLocator = this.owner.page.locator('.ReactModalPortal img[alt="Banner"]');
      await this.owner.page.addLocatorHandler(bannerLocator, async () => {
        await this.owner.page.evaluate(() => {
          document.querySelectorAll('.ReactModalPortal').forEach(el => {
            if (el.querySelector('img[alt="Banner"]')) el.style.display = 'none';
          });
        }).catch(() => null);
      });
    } catch (_e) {}
  }

  async dismissAllBlockingModals() {
    try {
      // Target bất kỳ ReactModalPortal nào đang visible (bao gồm banner img, dialog, popup)
      const portals = this.owner.page.locator('.ReactModalPortal');
      const count = await portals.count().catch(() => 0);

      for (let i = 0; i < count; i++) {
        const portal = portals.nth(i);
        if (!(await portal.isVisible({ timeout: 500 }).catch(() => false))) continue;

        // Thử nút close/dismiss trước
        const closeBtn = portal.locator(
          'button:has(.svicon-close), [class*="close" i], i.svicon-close, ' +
          'button:has-text("Đóng"), button:has-text("Bỏ qua"), ' +
          '[data-test-id*="close"], [aria-label*="close" i]'
        ).first();

        if (await closeBtn.isVisible({ timeout: 500 }).catch(() => false)) {
          await closeBtn.click({ force: true }).catch(() => null);
        } else {
          // Thử click banner image (cursor-pointer = clickable để đóng)
          const bannerImg = portal.locator('img[alt="Banner"], img[class*="cursor-pointer"]').first();
          if (await bannerImg.isVisible({ timeout: 300 }).catch(() => false)) {
            await bannerImg.click({ force: true }).catch(() => null);
          } else {
            await this.owner.page.keyboard.press('Escape').catch(() => null);
          }
        }

        // Chờ portal đóng hoặc force hide nếu vẫn visible
        await portal.waitFor({ state: 'hidden', timeout: 2000 }).catch(async () => {
          await this.owner.page.evaluate((idx) => {
            const portals = document.querySelectorAll('.ReactModalPortal');
            // Chỉ ẩn portal không phải apply/OTP form
            if (portals[idx] && !portals[idx].querySelector('input[type="tel"], [data-test-id*="apply"]')) {
              portals[idx].style.display = 'none';
            }
          }, i).catch(() => null);
        });
      }
    } catch (_e) {}

    // Dismiss HeadlessUI login popup ("Đăng nhập hoặc Đăng ký").
    // Phân biệt với phone verification dialog bằng sự hiện diện của nút Google/Email login.
    // QUAN TRỌNG: KHÔNG dùng JS hide trên #headlessui-portal-root vì persist trong session
    // và sẽ che khuất phone verification dialog xuất hiện sau khi submit form.
    try {
      const headlessLoginPopup = this.owner.page.locator(
        '#headlessui-portal-root:has(button:has-text("Google")):has(button:has-text("Email"))'
      );
      if (await headlessLoginPopup.isVisible({ timeout: 800 }).catch(() => false)) {
        // Click nút X (đầu tiên trong popup) để đóng
        const closeBtn = headlessLoginPopup.locator('button').first();
        if (await closeBtn.isVisible({ timeout: 500 }).catch(() => false)) {
          await closeBtn.click({ force: true }).catch(() => null);
        } else {
          await this.owner.page.keyboard.press('Escape').catch(() => null);
        }
        // Thử Escape lần 2 nếu vẫn còn (KHÔNG dùng JS hide để tránh ảnh hưởng verification dialog)
        const stillVisible = await headlessLoginPopup.isVisible({ timeout: 1000 }).catch(() => false);
        if (stillVisible) {
          await this.owner.page.keyboard.press('Escape').catch(() => null);
        }
      }
    } catch (_e) {}
  }
}

module.exports = { JobApplyNoCVOverlayHelper };
