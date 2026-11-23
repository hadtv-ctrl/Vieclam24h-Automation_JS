/**
 * dashboard/routes/runnerRoutes.js
 * Handles all /api/run, /api/stop, /api/events, /api/state endpoints for test execution.
 */
const { sendJson, parseBody } = require('./routeUtils');
const {
  getActiveRun,
  getLastRun,
  getClients,
  getLogBuffer,
  publicRun,
  validateOptions,
  startRun,
  stopRun
} = require('../services/runnerService');
const { assertNotFrozen } = require('../../core/utils/circuitBreaker');
const { getDashboardConfig } = require('../../core/config/dashboardConfig');
const { isCompositeSuite, resolveCompositeRunOptions } = require('../../scripts/lib/suiteRunnerHelper');

/** Suite tổng hợp không có project/grep riêng: mở rộng suite con ở server để không chạy nhầm toàn bộ repo. */
function expandCompositeSuite(body) {
  const config = getDashboardConfig();
  const suites = config.suites || {};
  const suite = typeof body?.suiteId === 'string' ? suites[body.suiteId]
    // Runner view (app.js) gửi suiteLabel, không gửi suiteId: nhận diện suite theo label.
    :(body?.suiteLabel ? Object.values(suites).find((s) => s.label === body.suiteLabel) : null);
  if (!isCompositeSuite(suite)) return body;
  const comp = resolveCompositeRunOptions(suite, config);
  if (comp.projects.length === 0 && comp.specs.length === 0 && !comp.grep) {
    throw new Error('Suite tổng hợp không có suite con hợp lệ để chạy.');
  }
  const { specs: _ignored, ...rest } = body;
  return {
    ...rest,
    project: 'all',
    projects: comp.projects,
    grep: comp.grep,
    workers: Math.min(comp.workers, 8),
    ...(comp.specs.length > 0 ? { specs: comp.specs } : { spec: 'all' }),
  };
}

/**
 * Chạy thủ công chỉ lọc tag @smoke với project "all": project Regression cũng chứa spec @smoke và
 * Mobile Safari không thuộc bộ smoke → 58 lượt song song làm QC quá tải. Giới hạn về project của smoke-all.
 */
function scopeManualSmokeRun(body) {
  const manualAllProjects = !body?.suiteLabel && !body?.suiteId && (!body?.project || body.project === 'all')
    && !(Array.isArray(body?.projects) && body.projects.length > 0);
  if (!manualAllProjects || String(body.grep || '').trim() !== '@smoke') return body;
  const config = getDashboardConfig();
  const smokeAll = config.suites?.['smoke-all'];
  const projects = isCompositeSuite(smokeAll) ? resolveCompositeRunOptions(smokeAll, config).projects : [];
  return { ...body, projects: projects.length > 0 ? projects : ['Desktop Smoke Tests', 'Mobile Chrome Smoke Tests'] };
}
const { getActiveMobileRun } = require('../services/mobileRunnerService');
const { inspector } = require('./mobileInspectorRoutes');

const MOBILE_BUSY = 'Đang có một lượt chạy Mobile App. Đợi xong hoặc dừng nó trước.';

async function handleRunnerRoutes(request, response, url, context = {}) {
  const root = context.root || process.env.QA_PROJECT_ROOT || process.cwd();

  if (request.method === 'GET' && url.pathname === '/api/state') {
    return sendJson(response, 200, {
      activeRun: publicRun(getActiveRun()),
      lastRun: getLastRun(),
      logs: getLogBuffer()
    });
  }

  if (request.method === 'GET' && url.pathname === '/api/events') {
    response.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive'
    });
    response.write(': connected\n\n');
    const clients = getClients();
    clients.add(response);
    request.on('close', () => clients.delete(response));
    return true;
  }

  if (request.method === 'POST' && url.pathname === '/api/run') {
    if (getActiveRun()) return sendJson(response, 409, { error: 'Đang có một test run khác.' });
    if (getActiveMobileRun()) return sendJson(response, 409, { error: MOBILE_BUSY });
    if (inspector.busyReason()) return sendJson(response, 409, { error: inspector.busyReason() });
    try {
      const options = validateOptions(scopeManualSmokeRun(expandCompositeSuite(await parseBody(request))), root);
      assertNotFrozen({ suiteName: options.suite || options.file, projectRoot: root, exitOnError: false });
      return sendJson(response, 202, startRun(options, false, root));
    } catch (error) {
      const status = String(error.message || '').includes('[CIRCUIT BREAKER]') ? 403 : 400;
      return sendJson(response, status, { error: error.message });
    }
  }

  if (request.method === 'POST' && url.pathname === '/api/ui') {
    if (getActiveRun()) return sendJson(response, 409, { error: 'Đang có một test run hoặc UI Mode khác.' });
    if (getActiveMobileRun()) return sendJson(response, 409, { error: MOBILE_BUSY });
    if (inspector.busyReason()) return sendJson(response, 409, { error: inspector.busyReason() });
    try {
      const options = validateOptions(scopeManualSmokeRun(expandCompositeSuite(await parseBody(request))), root);
      assertNotFrozen({ suiteName: options.suite || options.file, projectRoot: root, exitOnError: false });
      return sendJson(response, 202, startRun(options, true, root));
    } catch (error) {
      const status = String(error.message || '').includes('[CIRCUIT BREAKER]') ? 403 : 400;
      return sendJson(response, status, { error: error.message });
    }
  }

  if (request.method === 'POST' && url.pathname === '/api/stop') {
    if (!getActiveRun()) return sendJson(response, 409, { error: 'Không có test run đang chạy.' });
    stopRun();
    return sendJson(response, 202, { message: 'Đã gửi yêu cầu dừng.' });
  }

  if (request.method === 'POST' && url.pathname === '/api/shutdown') {
    sendJson(response, 200, { message: 'Đang tắt dashboard server...' });
    if (typeof context.shutdown === 'function') {
      setImmediate(context.shutdown);
    }
    return true;
  }

  return false;
}

module.exports = { handleRunnerRoutes, expandCompositeSuite, scopeManualSmokeRun };
