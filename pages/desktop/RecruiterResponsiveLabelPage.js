const { expect } = require('@playwright/test');
const { BasePage } = require('../BasePage');
const env = require('../../core/config/env');
const data = require('../../data/recruiterResponsiveData.json');
const { RESULT_JOB_CARD_SELECTOR } = require('./search/JobSearchAlertSectionHelper');

/**
 * REQ-018 (JS-9013 / JS-9014 / JS-9015): label "Tích cực phản hồi hồ sơ" trên job card trang tìm kiếm
 * và dải "Nhà tuyển dụng đang tích cực phản hồi hồ sơ" trên header Job detail, theo nhóm A/B.
 * Desktop: label cùng dòng, ngay sau tên công ty. Mobile Web ghi đè `cardLayout` = 'below-company'.
 */
class RecruiterResponsiveLabelPage extends BasePage {
  constructor(page, featureName = 'recruiter_responsive_label') {
    super(page, featureName);
    this.cardLayout = 'same-row';
    this.resultCards = page.locator(RESULT_JOB_CARD_SELECTOR);
    this.cardLabel = page.getByText(data.cardLabelText, { exact: true });
    this.labelledCards = this.resultCards.filter({ has: this.cardLabel });
    this.detailBanner = page.getByText(data.detailBannerText, { exact: true });
    this.detailTitle = page.getByRole('heading', { level: 1 }).first();
    this.deadlineLine = page.getByText(/^Hạn nộp hồ sơ/).first();
  }

  /**
   * Gán phiên khách vào nhóm A/B bằng cookie định danh thiết bị (A/B engine chia nhóm theo giá trị này).
   * @param {'treatment'|'control'} groupKey
   */
  async joinExperimentGroup(groupKey) {
    const group = data.groups[groupKey];
    if (!group) throw new Error(`Nhóm A/B không hợp lệ: ${groupKey}`);
    const context = this.page.context();
    await context.clearCookies({ name: data.deviceCookieName });
    await context.addCookies([{
      name: data.deviceCookieName,
      value: group.deviceId,
      domain: new URL(env.baseURL).hostname,
      path: '/',
    }]);
  }

  async openSearchResults(params = data.searchParams) {
    // encodeURIComponent: site không giải mã '+' thành khoảng trắng trong từ khoá.
    const query = Object.entries(params).map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`).join('&');
    await this.navigate(`/tim-kiem-viec-lam-nhanh?${query}`);
    await expect(this.resultCards.first()).toBeVisible({ timeout: 30000 });
  }

  /** HTML render từ server mang group_name của experiment cho phiên hiện tại. */
  async expectExperimentGroup(groupKey) {
    const { groupName } = data.groups[groupKey];
    await expect.poll(async () => (await this.page.content()).includes(groupName), {
      message: `Phiên phải thuộc nhóm ${groupName} của ${data.experimentCode}; nếu sai, cập nhật deviceId trong data/recruiterResponsiveData.json`,
      timeout: 15000,
    }).toBe(true);
  }

  async expectSomeCardsLabelled() {
    await expect(this.labelledCards.first(), 'Trang kết quả phải có ít nhất một tin eligible mang label').toBeVisible({ timeout: 20000 });
    const total = await this.resultCards.count();
    const labelled = await this.labelledCards.count();
    expect(labelled, 'Chỉ tin eligible = yes mới có label, không phải mọi job card').toBeLessThan(total);
  }

  async expectNoCardLabelled() {
    await expect(this.resultCards.first()).toBeVisible();
    await expect(this.cardLabel, 'Nhóm control không được thấy label ở bất kỳ job card nào').toHaveCount(0);
  }

  /** Đường dẫn (không query) của tin eligible đầu tiên và tin không eligible đầu tiên trong danh sách. */
  async getEligibleAndIneligiblePaths() {
    await expect(this.labelledCards.first()).toBeVisible({ timeout: 20000 });
    const paths = await this.resultCards.evaluateAll((cards, labelText) => {
      const hasLabel = (a) => Array.from(a.querySelectorAll('span')).some((s) => s.textContent.trim() === labelText);
      const pathOf = (a) => (a ? a.getAttribute('href').split('?')[0] : null);
      return { eligible: pathOf(cards.find(hasLabel)), ineligible: pathOf(cards.find((a) => !hasLabel(a))) };
    }, data.cardLabelText);
    expect(paths.eligible, 'Cần một tin eligible = yes trong kết quả').toBeTruthy();
    expect(paths.ineligible, 'Cần một tin eligible = no trong kết quả').toBeTruthy();
    return paths;
  }

  /** Vị trí label so với tên công ty trên job card eligible đầu tiên (US 2.1 UI/UX). */
  async expectCardLabelLayout() {
    const card = this.labelledCards.first();
    await card.scrollIntoViewIfNeeded();
    const box = await card.evaluate((a, labelText) => {
      const label = Array.from(a.querySelectorAll('span')).find((s) => s.textContent.trim() === labelText);
      const company = a.querySelectorAll('h3')[1];
      const rect = (el) => el.getBoundingClientRect();
      return {
        label: { top: rect(label).top, left: rect(label).left, height: rect(label).height },
        company: { top: rect(company).top, bottom: rect(company).bottom, left: rect(company).left, right: rect(company).right },
        insideOtherControl: Boolean(label.closest('button')) || label.closest('a') !== a,
      };
    }, data.cardLabelText);
    expect(box.insideOtherControl, 'Label không phải vùng bấm riêng: bấm label = bấm job card').toBe(false);
    if (this.cardLayout === 'same-row') {
      expect(Math.abs(box.label.top - box.company.top), 'Desktop: label cùng dòng với tên công ty').toBeLessThanOrEqual(8);
      expect(box.label.left, 'Desktop: label nằm ngay sau tên công ty').toBeGreaterThanOrEqual(box.company.right);
    } else {
      expect(box.label.top, 'Mobile Web: label ở dòng riêng, dưới tên công ty').toBeGreaterThanOrEqual(box.company.bottom - 2);
      expect(Math.abs(box.label.left - box.company.left), 'Mobile Web: label thẳng hàng với tên công ty').toBeLessThanOrEqual(40);
    }
  }

  async openJobDetail(path) {
    await this.navigate(path);
    await expect(this.detailTitle).toBeVisible({ timeout: 30000 });
    await expect(this.deadlineLine).toBeVisible({ timeout: 20000 });
  }

  /** Dải label ở đáy header, ngay dưới dòng "Hạn nộp hồ sơ", không bấm được (US 3.1). */
  async expectDetailBannerBelowDeadline() {
    await expect(this.detailBanner).toBeVisible({ timeout: 20000 });
    const layout = await this.detailBanner.evaluate((banner, deadlineText) => {
      const deadline = Array.from(document.querySelectorAll('body *'))
        .find((el) => el.childElementCount === 0 && el.textContent.trim().startsWith(deadlineText));
      return {
        bannerTop: banner.getBoundingClientRect().top,
        deadlineBottom: deadline ? deadline.getBoundingClientRect().bottom : null,
        clickable: Boolean(banner.closest('a, button')),
      };
    }, 'Hạn nộp hồ sơ');
    expect(layout.deadlineBottom, 'Header phải có dòng Hạn nộp hồ sơ').not.toBeNull();
    expect(layout.bannerTop, 'Dải label nằm dưới dòng Hạn nộp hồ sơ').toBeGreaterThanOrEqual(layout.deadlineBottom - 2);
    expect(layout.clickable, 'Dải label chỉ hiển thị, không phải link/nút').toBe(false);
  }

  async expectNoDetailBanner() {
    await expect(this.detailBanner).toHaveCount(0);
  }
}

module.exports = { RecruiterResponsiveLabelPage };
