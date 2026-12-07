class JobApplyNoCVDropdownHelper {
  constructor(owner) {
    this.owner = owner;
  }

  async closeActiveDropdownIfAny() {
    await this.owner.page.keyboard.press('Escape').catch((_err) => null);

    const outsideTarget = this.owner.page.getByText('Địa điểm làm việc')
      .or(this.owner.page.getByText('Thông tin ứng tuyển'))
      .or(this.owner.page.getByText('Hồ sơ ứng tuyển'))
      .first();

    if (await outsideTarget.isVisible({ timeout: 500 }).catch(() => false)) {
      await outsideTarget.click({ force: true }).catch((_err) => null);
    }

    const districtMenuOption = this.owner.page.locator('button:has-text("Quận 1"):visible').first();
    if (await districtMenuOption.isVisible({ timeout: 500 }).catch(() => false)) {
      await this.owner.page.locator('body').click({ position: { x: 10, y: 10 }, force: true }).catch((_err) => null);
    }
  }

  escapeRegExp(value) {
    return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  async selectFromDropdownMenu(optionName, timeout = 10000) {
    const escaped = this.owner.escapeRegExp(optionName);
    const menu = this.owner.page.locator(
      '[data-test-id="common__select-menu"]:visible, ' +
      '[data-test-id="select__modal-menu__container"]:visible, ' +
      '[role="listbox"]:visible, ' +
      '.select__menu:visible, ' +
      '#headlessui-portal-root:visible'
    ).last();

    await menu.waitFor({ state: 'visible', timeout: 5000 }).catch(() => null);

    const option = menu
      .getByRole('heading', { name: new RegExp(escaped, 'i') })
      .or(menu.getByRole('button', { name: new RegExp(escaped, 'i') }))
      .or(menu.getByRole('option', { name: new RegExp(escaped, 'i') }))
      .or(menu.locator('li, [role="option"], div, span').filter({ hasText: new RegExp(`^\\s*${escaped}\\s*$`, 'i') }))
      .or(menu.getByText(new RegExp(`^\\s*${escaped}\\s*$`, 'i')))
      .first();

    await option.scrollIntoViewIfNeeded().catch(() => null);
    await this.owner.clickElement(option, { timeout, force: true }).catch(async () => {
      await option.click({ force: true, timeout: 3000 });
    });
  }
}

module.exports = { JobApplyNoCVDropdownHelper };
