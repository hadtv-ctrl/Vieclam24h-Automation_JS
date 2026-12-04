const { test: playwrightTest } = require('@playwright/test');

// Đăng nhập tiền điều kiện trên QC mất 45-75s (tải trang chủ + đóng popup + OTP) và chạy trong setup của fixture
// authenticatedUser, tức dùng chung testTimeout 60s với thân test → cộng thêm ngân sách riêng cho bước này.
const LOGIN_PRECONDITION_BUDGET_MS = 120000;

function extendTimeoutForLoginPrecondition() {
  let testInfo;
  try {
    testInfo = playwrightTest.info();
  } catch {
    return; // Gọi ngoài phạm vi test (vd. global setup): không có timeout để nới
  }
  if (testInfo.timeout > 0) testInfo.setTimeout(testInfo.timeout + LOGIN_PRECONDITION_BUDGET_MS);
}

async function trustRuntimeEmailVerification(page) {
  const markEmailVerified = async (route) => {
    const requestUrl = new URL(route.request().url());
    if (requestUrl.pathname !== '/seeker/fe/me') {
      await route.continue();
      return;
    }

    const response = await route.fetch();
    const body = await response.json().catch(() => null);
    if (!body) {
      await route.fulfill({ response });
      return;
    }

    if (body?.data?.token_email === 'no_verified') {
      body.data.token_email = 'verified';
    }

    await route.fulfill({ response, json: body });
  };

  await page.route('**/seeker/fe/me', markEmailVerified);
  await page.route('**/seeker/fe/me?*', markEmailVerified);
}

/**
 * Register API trả HTTP 200 cả khi từ chối (vd. code 1009 "Mã bảo mật không hợp lệ" khi thiếu token guest),
 * nên phải kiểm `code` trong body thay vì chỉ HTTP status.
 */
function assertRegisterApiSucceeded(response, body) {
  if (response.status() === 200 && Number(body?.code) === 200 && body?.data?.id) return;
  const hint = Number(body?.code) === 1009 ? ' Kiểm tra REGISTRATION_BEARER_TOKEN (token guest của FE) trong .env.' : '';
  throw new Error(
    `Register API không tạo được tài khoản test: HTTP ${response.status()}, code ${body?.code ?? 'n/a'} "${body?.msg ?? ''}".${hint}`
  );
}

/**
 * Sau khi nhập OTP: chờ đăng nhập xong (hiện avatar tài khoản) hoặc form "Tạo tài khoản mới".
 * Form đăng ký nghĩa là SĐT chưa có tài khoản (precondition tạo user thất bại) → fail ngay, không chạy tiếp như khách.
 * Hết thời gian mà chưa thấy tín hiệu nào thì trả 'timeout' để luồng chờ cũ xử lý tiếp.
 */
async function waitForLoginOutcome(loginPopup, homePage, phone, timeout = 60000) {
  const outcome = await Promise.race([
    homePage.accountMenuButton.waitFor({ state: 'visible', timeout }).then(() => 'logged-in', () => 'timeout'),
    loginPopup.registerFormTitle.waitFor({ state: 'visible', timeout }).then(() => 'register-form', () => 'timeout'),
  ]);
  if (outcome === 'register-form') {
    throw new Error(
      `Đăng nhập tiền điều kiện thất bại: SĐT ${phone} chưa có tài khoản (popup hiện "Tạo tài khoản mới"). ` +
      'Tài khoản test chưa được tạo — kiểm tra Register API và REGISTRATION_BEARER_TOKEN trong .env.'
    );
  }
  return outcome;
}

module.exports = {
  extendTimeoutForLoginPrecondition,
  trustRuntimeEmailVerification,
  assertRegisterApiSucceeded,
  waitForLoginOutcome,
};
