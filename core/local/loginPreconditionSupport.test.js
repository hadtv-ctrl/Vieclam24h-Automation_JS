const test = require('node:test');
const assert = require('node:assert/strict');
const { assertRegisterApiSucceeded, waitForLoginOutcome } = require('./loginPreconditionSupport');

const httpResponse = (status) => ({ status: () => status });
const visibleAfter = (ms) => ({ waitFor: () => new Promise((resolve) => setTimeout(resolve, ms)) });
const neverVisible = { waitFor: ({ timeout }) => new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), timeout)) };

test('assertRegisterApiSucceeded chấp nhận code 200 có user id', () => {
  assert.doesNotThrow(() => assertRegisterApiSucceeded(httpResponse(200), { code: 200, data: { id: 1 } }));
});

test('assertRegisterApiSucceeded fail khi HTTP 200 nhưng body code 1009 (thiếu token guest)', () => {
  assert.throws(
    () => assertRegisterApiSucceeded(httpResponse(200), { code: 1009, msg: 'Mã bảo mật không hợp lệ', data: [] }),
    /code 1009 "Mã bảo mật không hợp lệ".*REGISTRATION_BEARER_TOKEN/
  );
});

test('assertRegisterApiSucceeded fail khi HTTP khác 200 hoặc body rỗng', () => {
  assert.throws(() => assertRegisterApiSucceeded(httpResponse(500), null), /HTTP 500, code n\/a/);
});

test('waitForLoginOutcome trả logged-in khi avatar tài khoản hiện trước', async () => {
  const outcome = await waitForLoginOutcome(
    { registerFormTitle: neverVisible },
    { accountMenuButton: visibleAfter(5) },
    '0900000000',
    200
  );
  assert.equal(outcome, 'logged-in');
});

test('waitForLoginOutcome fail ngay khi popup hiện form "Tạo tài khoản mới"', async () => {
  await assert.rejects(
    waitForLoginOutcome({ registerFormTitle: visibleAfter(5) }, { accountMenuButton: neverVisible }, '0900000000', 200),
    /SĐT 0900000000 chưa có tài khoản/
  );
});

test('waitForLoginOutcome trả timeout khi không thấy tín hiệu nào', async () => {
  const outcome = await waitForLoginOutcome(
    { registerFormTitle: neverVisible },
    { accountMenuButton: neverVisible },
    '0900000000',
    50
  );
  assert.equal(outcome, 'timeout');
});
