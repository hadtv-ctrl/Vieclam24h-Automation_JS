const { defineQaConfig } = require('./core/config/defineConfig');

const config = defineQaConfig();

// Bộ smoke là tập con của regression: project "* Regression Tests" chạy cả spec gắn @smoke,
// để các suite theo tính năng (@applyjob, @profile, @auth...) không mất luồng happy path P0.
// Sửa ở đây vì core/ bị đồng bộ framework ghi đè.
for (const project of config.projects || []) {
  if (/Regression Tests$/.test(project.name)) delete project.grepInvert;
}

// Spec mobile web chạy trên Chrome của máy Android thật cắm USB (xem
// core/fixtures/custom/androidRealDevice.fixture.js). Viewport, UA và touch là của máy thật nên
// không dùng `devices[...]`. Chạy với 1 worker: cả worker dùng chung một Chrome trên máy.
config.projects = config.projects || [];
config.projects.push({
  name: 'Mobile Chrome Real Device Regression Tests',
  testMatch: 'e2e/mobile-web/**/*.spec.js',
  grep: /@e2e/,
  use: { androidRealDevice: true, isMobile: true, hasTouch: true, video: 'off' },
});

module.exports = config;
