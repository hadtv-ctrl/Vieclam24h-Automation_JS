'use strict';

/**
 * Tạo Thông báo việc làm (job alert) trên app Vieclam24h, tài khoản đã đăng nhập sẵn trên máy.
 * Chạy từ Dashboard > Mobile App (hồ sơ "Vieclam24h QA", giữ dữ liệu app) hoặc:
 *   npx wdio run ./wdio.android.conf.js --spec tests/native/android/job-alert-create.native.js
 * Dữ liệu: data/native/jobAlerts.json. Vị trí bỏ trống được lấy ngẫu nhiên từ positionPool; nếu vị trí
 * đó đã bật thông báo (không có nút "Bật thông báo") thì thử vị trí ngẫu nhiên khác, tối đa maxAttempts lần.
 */

const { HomeScreen } = require('../../../pages/native/screens/HomeScreen');
const { JobSearchScreen } = require('../../../pages/native/screens/JobSearchScreen');
const { ProvincePickerScreen } = require('../../../pages/native/screens/ProvincePickerScreen');
const { SearchResultScreen } = require('../../../pages/native/screens/SearchResultScreen');
const { alerts, positionPool, maxAttempts = 3 } = require('../../../data/native/jobAlerts.json');

const home = new HomeScreen();
const search = new JobSearchScreen();
const picker = new ProvincePickerScreen();
const result = new SearchResultScreen();

/** Random positions from the pool, no repeats inside one test. */
function pickPositions(fixed, count) {
  if (fixed) return [fixed];
  const pool = [...positionPool];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

/** Steps 2-5: Tìm công việc → nhập vị trí → chọn tỉnh → Tìm kiếm. Returns the position the app kept. */
async function searchJobs(position, province) {
  await home.tapSearchBar();
  await search.waitUntilLoaded();

  const picked = await search.fillPosition(position);
  await expect(search.el('positionInput')).toHaveText(picked);

  await search.openProvincePicker();
  await picker.selectOnly(province);
  await expect(await search.provinceText()).toBe(province);

  await search.tapSearch();
  await result.waitUntilLoaded();
  return picked;
}

describe('Thông báo việc làm - tạo từ kết quả tìm kiếm @job-alert @native', () => {
  before(async function checkAppState() {
    // Step 1: app có thể đang ở màn hình bất kỳ; đưa về tab Khám phá rồi xác nhận đã đăng nhập.
    if (!(await home.isOnHome(5000))) await home.goHome();
    if (!(await home.isLoggedIn())) {
      console.log('[job-alert] App chưa đăng nhập (không có "Việc gợi ý cho ..."). Đăng nhập trên máy rồi chạy lại.');
      this.skip();
    }
    console.log(`[job-alert] Đã đăng nhập: "${await home.recommendTitleText()}"`);
  });

  afterEach(async () => {
    // Mỗi thông báo bắt đầu lại từ trang chủ, kể cả khi test trước fail giữa chừng.
    if (!(await home.isOnHome(2000))) await home.goHome();
  });

  alerts.forEach(({ id, position, province }) => {
    it(`${id} - Bật thông báo việc ${position ? `"${position}"` : '(vị trí ngẫu nhiên)'} tại ${province}`, async () => {
      const tried = [];
      for (const candidate of pickPositions(position, maxAttempts)) {
        const picked = await searchJobs(candidate, province);
        console.log(`[job-alert] ${id}: "${picked}, ${province}" - ${await result.resultCountText() || 'không đọc được số kết quả'}`);

        // Step 6: có nút "Bật thông báo" thì bấm để bật
        if (await result.hasEnableAlertButton()) {
          const banner = await result.alertBannerText();
          await expect(banner).toContain(picked);
          await expect(banner).toContain(province);
          await result.enableAlert();
          await expect(result.el('enableAlertButton')).not.toBeDisplayed();
          console.log(`[job-alert] ${id}: đã bật "${banner}"`);
          return;
        }
        tried.push(picked);
        console.log(`[job-alert] ${id}: "${picked}, ${province}" không có nút "Bật thông báo" (có thể đã bật trước đó), thử vị trí khác`);
        await home.goHome();
      }
      throw new Error(`Không thấy nút "Bật thông báo" tại ${province} sau ${tried.length} lần thử: ${tried.join(' | ')}.`);
    });
  });
});
