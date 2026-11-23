const test = require('node:test');
const assert = require('node:assert/strict');
const { resolveCompositeRunOptions, resolveConfiguredSuiteArgs, isCompositeSuite } = require('./suiteRunnerHelper');

const config = {
  suites: {
    'smoke-desktop': { type: 'single', platform: 'desktop', project: 'Desktop Smoke Tests', spec: 'all', grep: '@smoke', workers: 2 },
    'smoke-mobile': { type: 'single', platform: 'mobile', project: 'Mobile Chrome Smoke Tests', spec: 'all', grep: '@smoke', workers: 2 },
    'smoke-all': { type: 'composite', suites: ['smoke-desktop', 'smoke-mobile'], workers: 2 },
    smoke: { type: 'composite', suites: ['smoke-all'], workers: 2 },
    loop: { type: 'composite', suites: ['loop', 'smoke-desktop'] },
    empty: { type: 'composite', suites: [] },
  },
};

test('composite gộp project, grep (khử trùng) và workers của suite con', () => {
  const r = resolveCompositeRunOptions(config.suites['smoke-all'], config);
  assert.deepEqual(r, { specs: [], projects: ['Desktop Smoke Tests', 'Mobile Chrome Smoke Tests'], grep: '@smoke', workers: 2 });
});

test('composite lồng nhau (alias) được mở rộng đệ quy', () => {
  const r = resolveCompositeRunOptions(config.suites.smoke, config);
  assert.deepEqual(r.projects, ['Desktop Smoke Tests', 'Mobile Chrome Smoke Tests']);
  assert.equal(r.grep, '@smoke');
});

test('composite tự tham chiếu không lặp vô hạn', () => {
  const r = resolveCompositeRunOptions(config.suites.loop, config);
  assert.deepEqual(r.projects, ['Desktop Smoke Tests']);
});

test('composite rỗng trả về rỗng để caller chặn', () => {
  assert.equal(isCompositeSuite(config.suites.empty), true);
  assert.deepEqual(resolveCompositeRunOptions(config.suites.empty, config), { specs: [], projects: [], grep: '', workers: 2 });
});

test('CLI args của smoke-all giữ nguyên hành vi', () => {
  const args = resolveConfiguredSuiteArgs(config.suites['smoke-all'], config, ['smoke-all']);
  assert.deepEqual(args, ['--project=Desktop Smoke Tests', '--project=Mobile Chrome Smoke Tests', '--grep', '@smoke', '--workers=2']);
});
