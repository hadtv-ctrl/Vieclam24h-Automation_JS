'use strict';

function mapProjectName(p, key) {
  if (!p || p === 'all') {
    return key === 'mobile'
      ? ['Mobile Chrome Smoke Tests', 'Mobile Chrome Regression Tests']
      : ['Desktop Smoke Tests', 'Desktop Regression Tests'];
  }
  const lower = p.toLowerCase();
  if (lower === 'chromium' || lower.includes('desktop chrome')) {
    return ['Desktop Smoke Tests', 'Desktop Regression Tests'];
  }
  if (lower === 'mobile-chrome' || lower.includes('pixel')) {
    return ['Mobile Chrome Smoke Tests', 'Mobile Chrome Regression Tests'];
  }
  if (lower === 'mobile-safari' || lower.includes('iphone')) {
    return ['Mobile Safari Smoke Tests', 'Mobile Safari Regression Tests'];
  }
  return [p];
}

function isCompositeSuite(suite) {
  return Boolean(suite) && (suite.type === 'composite' || (Array.isArray(suite.suites) && suite.suites.length > 0));
}

/** Gộp suite con (kể cả suite con lồng nhau) thành specs/projects/grep/workers. Dùng chung cho CLI và Dashboard. */
function resolveCompositeRunOptions(suite, config, seen = new Set()) {
  const specs = [];
  const projects = [];
  const greps = [];
  let workers = suite.workers || 2;
  for (const childKey of Array.isArray(suite.suites) ? suite.suites : []) {
    const child = config.suites?.[childKey];
    if (!child || seen.has(childKey)) continue;
    seen.add(childKey);
    if (isCompositeSuite(child)) {
      const nested = resolveCompositeRunOptions(child, config, seen);
      specs.push(...nested.specs);
      projects.push(...nested.projects);
      if (nested.grep) greps.push(...nested.grep.split('|'));
      workers = Math.max(workers, nested.workers);
      continue;
    }
    if (Array.isArray(child.specs) && child.specs.length > 0) specs.push(...child.specs);
    else if (child.spec && child.spec !== 'all') specs.push(child.spec);
    if (child.project && child.project !== 'all') projects.push(...mapProjectName(child.project, child.platform));
    else if (child.platform === 'mobile') projects.push('Mobile Chrome Smoke Tests', 'Mobile Chrome Regression Tests');
    else if (child.platform === 'desktop') projects.push('Desktop Smoke Tests', 'Desktop Regression Tests');
    if (child.grep) greps.push(child.grep);
    if (child.workers) workers = Math.max(workers, child.workers);
  }
  return { specs: [...new Set(specs)], projects: [...new Set(projects)], grep: [...new Set(greps)].join('|'), workers };
}

function resolveConfiguredSuiteArgs(suite, config, matchedEntry) {
  const args = [];
  console.log(`[Suite Runner] Đang chạy kịch bản: ${suite.label || matchedEntry[0]}`);

  if (isCompositeSuite(suite)) {
    const childKeys = Array.isArray(suite.suites) ? suite.suites : [];
    console.log(`[Composite Suite] Kịch bản cha kích hoạt ${childKeys.length} kịch bản con: ${childKeys.join(', ')}`);
    const comp = resolveCompositeRunOptions(suite, config);
    args.push(...comp.specs);
    for (const proj of comp.projects) args.push(`--project=${proj}`);
    if (comp.grep) args.push('--grep', comp.grep);
    if (comp.workers) args.push(`--workers=${comp.workers}`);
  } else if (suite.platforms && typeof suite.platforms === 'object') {
    const activePlatforms = Object.entries(suite.platforms).filter(([, p]) => p.enabled !== false);
    const multiSpecs = [];
    const multiProjects = [];
    let customWorkers = suite.workers || 2;

    for (const [pKey, pVal] of activePlatforms) {
      if (Array.isArray(pVal.specs) && pVal.specs.length > 0 && pVal.specs !== 'all') {
        multiSpecs.push(...pVal.specs);
      }
      if (pVal.project && pVal.project !== 'all') {
        multiProjects.push(...mapProjectName(pVal.project, pKey));
      } else if (pKey === 'mobile') {
        multiProjects.push('Mobile Chrome Smoke Tests', 'Mobile Chrome Regression Tests');
      } else if (pKey === 'desktop') {
        multiProjects.push('Desktop Smoke Tests', 'Desktop Regression Tests');
      }
      if (pVal.workers) customWorkers = Math.max(customWorkers, pVal.workers);
    }

    if (multiSpecs.length > 0) args.push(...[...new Set(multiSpecs)]);
    for (const proj of [...new Set(multiProjects)]) args.push(`--project=${proj}`);
    if (suite.grep) args.push('--grep', suite.grep);
    if (customWorkers) args.push(`--workers=${customWorkers}`);
  } else {
    if (Array.isArray(suite.specs) && suite.specs.length > 0 && suite.specs !== 'all') args.push(...suite.specs);
    else if (suite.spec && suite.spec !== 'all') args.push(suite.spec);
    if (suite.project && suite.project !== 'all') args.push(`--project=${suite.project}`);
    if (suite.grep) args.push('--grep', suite.grep);
    if (suite.workers) args.push(`--workers=${suite.workers}`);
  }
  return args;
}

module.exports = { mapProjectName, isCompositeSuite, resolveCompositeRunOptions, resolveConfiguredSuiteArgs };
