const test = require('node:test');
const assert = require('node:assert/strict');
const { getAdminCredentials, getAdminURL } = require('./adminAuth');

const accounts = { qc: { username: 'qc-user', password: 'qc-pass' } };

test('getAdminCredentials lấy tài khoản theo môi trường từ data', () => {
  assert.deepEqual(getAdminCredentials('qc', { accounts, overrides: {} }), { username: 'qc-user', password: 'qc-pass' });
});

test('getAdminCredentials cho phép biến môi trường ghi đè', () => {
  const creds = getAdminCredentials('qc', { accounts, overrides: { ADMIN_QC_USERNAME: 'ci-user', ADMIN_QC_PASSWORD: 'ci-pass' } });
  assert.deepEqual(creds, { username: 'ci-user', password: 'ci-pass' });
});

test('getAdminCredentials báo lỗi rõ khi môi trường chưa có tài khoản', () => {
  assert.throws(() => getAdminCredentials('stg', { accounts, overrides: {} }), /'stg'.*data\/adminAccounts\.json/);
});

test('data/adminAccounts.json có tài khoản cho qc', () => {
  const creds = getAdminCredentials('qc', { overrides: {} });
  assert.ok(creds.username && creds.password);
});

test('getAdminURL báo lỗi khi môi trường chưa khai báo adminURL', () => {
  assert.throws(() => getAdminURL({ name: 'prod' }), /'prod'.*adminURL/);
  assert.equal(getAdminURL({ name: 'qc', adminURL: 'https://admin.example.test' }), 'https://admin.example.test');
});
