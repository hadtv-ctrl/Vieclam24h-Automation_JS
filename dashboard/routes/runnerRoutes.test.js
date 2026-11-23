const test = require('node:test');
const assert = require('node:assert/strict');
const { expandCompositeSuite } = require('./runnerRoutes');
const { getDashboardConfig } = require('../../core/config/dashboardConfig');

test('payload suite thường giữ nguyên', () => {
  const body = { suiteId: 'smoke-desktop', project: 'Desktop Smoke Tests', grep: '@smoke', spec: 'all' };
  assert.deepEqual(expandCompositeSuite(body), body);
});

test('payload không có suiteId giữ nguyên (chế độ thủ công)', () => {
  const body = { project: 'all', grep: '@smoke', spec: 'all' };
  assert.deepEqual(expandCompositeSuite(body), body);
});

test('runner view gửi suiteLabel của suite tổng hợp thì được mở rộng', (t) => {
  const suite = getDashboardConfig().suites?.['smoke-all'];
  if (!suite?.label || !suite.suites?.length) return t.skip('smoke-all chưa cấu hình suite con');
  const out = expandCompositeSuite({ suiteLabel: suite.label, project: 'all', grep: '', spec: 'all' });
  assert.ok(out.projects.length > 0);
});

test('suite tổng hợp smoke-all được mở rộng thành project + grep của suite con', (t) => {
  const suite = getDashboardConfig().suites?.['smoke-all'];
  if (!suite || !Array.isArray(suite.suites) || suite.suites.length === 0) return t.skip('smoke-all chưa cấu hình suite con');
  const out = expandCompositeSuite({ suiteId: 'smoke-all', project: 'all', grep: '', spec: 'all', workers: 2 });
  assert.equal(out.project, 'all');
  assert.ok(out.projects.length > 0, 'phải có project cụ thể, không chạy toàn bộ');
  assert.match(out.grep, /@smoke/);
  assert.ok(out.workers >= 1 && out.workers <= 8);
});

const { scopeManualSmokeRun } = require('./runnerRoutes');

test('thủ công chỉ lọc @smoke với project all thì chỉ chạy project của smoke-all', () => {
  const out = scopeManualSmokeRun({ project: 'all', grep: '@smoke', spec: 'all', workers: 2 });
  assert.ok(out.projects.length > 0);
  assert.ok(out.projects.every((p) => /Smoke Tests$/.test(p)), 'không kéo theo project Regression');
  assert.ok(!out.projects.some((p) => /Safari/.test(p)), 'không kéo theo Mobile Safari');
});

test('thủ công chọn project cụ thể hoặc tag khác thì giữ nguyên', () => {
  const picked = { project: 'Mobile Safari Smoke Tests', grep: '@smoke', spec: 'all' };
  assert.deepEqual(scopeManualSmokeRun(picked), picked);
  const otherTag = { project: 'all', grep: '@regression', spec: 'all' };
  assert.deepEqual(scopeManualSmokeRun(otherTag), otherTag);
});
