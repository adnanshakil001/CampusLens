/**
 * Lighthouse budget runner for the CampusLens production build.
 *
 * - Runs mobile (default Lighthouse preset) and desktop Lighthouse on the key
 *   routes: /, /colleges, /compare, /predictor.
 * - Starts `next start` on -p <port> if no server is already listening there.
 * - Writes JSON + HTML reports to frontend/artifacts/lighthouse/ plus a
 *   summary.json / summary.md table.
 * - Measures first-load JS per route with Playwright and compares it against
 *   artifacts/baseline/route-js-baseline.json (budget: no regression > +15%).
 * - Exits non-zero if any budget in plan.md §5.7 is missed.
 *
 * Usage: npm run lighthouse  (or node scripts/lighthouse.mjs --port 3100)
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'artifacts', 'lighthouse');
const baselineJsPath = path.join(root, 'artifacts', 'baseline', 'route-js-baseline.json');

const argPort = (() => {
  const i = process.argv.indexOf('--port');
  return i >= 0 ? Number(process.argv[i + 1]) : null;
})();
const port = argPort || Number(process.env.LH_PORT) || 3100;
const base = process.env.LH_BASE_URL || `http://localhost:${port}`;
const isLocalBase = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(base);

const ROUTES = [
  { key: 'home', path: '/' },
  { key: 'colleges', path: '/colleges' },
  { key: 'compare', path: '/compare' },
  { key: 'predictor', path: '/predictor' },
];

const BUDGETS = {
  mobile: {
    performance: 90,
    accessibility: 100,
    bestPractices: 95,
    seo: 95,
    lcpMs: 2500,
    cls: 0.1,
    tbtMs: 200, // lab proxy for INP <= 200ms (field INP needs CrUX)
  },
  desktop: {
    accessibility: 100,
    bestPractices: 95,
    seo: 95,
    cls: 0.1,
  },
};
const JS_REGRESSION_LIMIT = 1.15;

fs.mkdirSync(outDir, { recursive: true });

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    process.env.LIGHTHOUSE_CHROMIUM_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p));
}

async function serverReady() {
  try {
    const res = await fetch(base + '/', { signal: AbortSignal.timeout(3000) });
    return res.ok || res.status === 404;
  } catch {
    return false;
  }
}

async function waitForServer(timeoutMs) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await serverReady()) return true;
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

let serverProc = null;
async function ensureServer() {
  if (await serverReady()) return;
  if (!isLocalBase) {
    throw new Error(`Server at ${base} is not reachable.`);
  }
  console.log(`Starting production server on ${base} ...`);
  const nextBin = path.join(root, 'node_modules', 'next', 'dist', 'bin', 'next');
  const logPath = path.join(outDir, 'server.log');
  const logFd = fs.openSync(logPath, 'w');
  serverProc = spawn(process.execPath, [nextBin, 'start', '-p', String(port)], {
    cwd: root,
    stdio: ['ignore', logFd, logFd],
  });
  const ok = await waitForServer(45_000);
  if (!ok) {
    throw new Error(`next start did not become ready on ${base}. See ${logPath}`);
  }
}

function stopServer() {
  if (serverProc && !serverProc.killed) {
    serverProc.kill();
    serverProc = null;
  }
}

async function measureRouteJs() {
  if (!isLocalBase) return null;
  let chromium;
  try {
    ({ chromium } = await import('@playwright/test'));
  } catch {
    return null;
  }
  const browser = await chromium.launch({ headless: true });
  const results = [];
  try {
    for (const route of ROUTES) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      await page.goto(base + route.path, { waitUntil: 'load', timeout: 45_000 });
      await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
      const resources = await page.evaluate(() =>
        performance
          .getEntriesByType('resource')
          .filter((r) => r.initiatorType === 'script' || /\.js(\?|$)/.test(r.name))
          .map((r) => ({
            name: r.name.replace(location.origin, ''),
            transferSize: r.transferSize,
            encodedBodySize: r.encodedBodySize,
            decodedBodySize: r.decodedBodySize,
          }))
      );
      const sum = (field) => resources.reduce((a, r) => a + (r[field] || 0), 0);
      results.push({
        route: route.key,
        path: route.path,
        requestCount: resources.length,
        jsTransferBytes: sum('transferSize'),
        jsEncodedBytes: sum('encodedBodySize'),
        jsDecodedBytes: sum('decodedBodySize'),
      });
      await context.close();
    }
  } finally {
    await browser.close();
  }
  return results;
}

const fmtMs = (v) => `${Math.round(v)}ms`;

async function main() {
  await ensureServer();

  const lighthouse = (await import('lighthouse')).default;
  const { desktopConfig } = await import('lighthouse');
  const chromeLauncher = await import('chrome-launcher');
  const chromePath = findChrome();

  const runs = [];
  const failures = [];

  for (const route of ROUTES) {
    for (const mode of ['mobile', 'desktop']) {
      const url = base + route.path;
      process.stdout.write(`Lighthouse ${mode.padEnd(7)} ${route.path} ... `);
      const chrome = await chromeLauncher.launch({
        chromePath,
        chromeFlags: ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage'],
      });
      let lhr;
      let reports;
      try {
        const flags = {
          port: chrome.port,
          output: ['json', 'html'],
          logLevel: 'error',
          onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
        };
        const config = mode === 'desktop' ? desktopConfig : undefined;
        const result = await lighthouse(url, flags, config);
        lhr = result.lhr;
        reports = result.report;
      } finally {
        await chrome.kill();
      }

      const reportList = Array.isArray(reports) ? reports : [reports];
      const jsonReport = reportList.find((r) => r.trimStart().startsWith('{')) ?? reportList[0];
      const htmlReport = reportList.find((r) => r.trimStart().toLowerCase().startsWith('<!doctype')) ?? '';
      const baseName = `${route.key}-${mode}`;
      fs.writeFileSync(path.join(outDir, `${baseName}.json`), jsonReport);
      fs.writeFileSync(path.join(outDir, `${baseName}.html`), htmlReport);

      const cats = lhr.categories;
      const score = (id) => Math.round((cats[id]?.score ?? 0) * 100);
      const num = (id) => lhr.audits[id]?.numericValue ?? 0;
      const row = {
        route: route.key,
        path: route.path,
        mode,
        url,
        fetchedAt: new Date().toISOString(),
        performance: score('performance'),
        accessibility: score('accessibility'),
        bestPractices: score('best-practices'),
        seo: score('seo'),
        lcpMs: Math.round(num('largest-contentful-paint')),
        cls: Number(num('cumulative-layout-shift').toFixed(4)),
        tbtMs: Math.round(num('total-blocking-time')),
        speedIndexMs: Math.round(num('speed-index')),
        inpProxyTbtMs: Math.round(num('total-blocking-time')),
        json: path.relative(root, path.join(outDir, `${baseName}.json`)).replace(/\\/g, '/'),
        html: path.relative(root, path.join(outDir, `${baseName}.html`)).replace(/\\/g, '/'),
        budgets: { pass: true, failed: [] },
      };

      const b = BUDGETS[mode];
      const fail = (msg) => {
        row.budgets.failed.push(msg);
        failures.push(`${route.key} [${mode}]: ${msg}`);
      };
      if (b.performance != null && row.performance < b.performance) fail(`performance ${row.performance} < ${b.performance}`);
      if (b.accessibility != null && row.accessibility < b.accessibility) fail(`accessibility ${row.accessibility} < ${b.accessibility}`);
      if (b.bestPractices != null && row.bestPractices < b.bestPractices) fail(`best-practices ${row.bestPractices} < ${b.bestPractices}`);
      if (b.seo != null && row.seo < b.seo) fail(`seo ${row.seo} < ${b.seo}`);
      if (b.lcpMs != null && row.lcpMs > b.lcpMs) fail(`LCP ${fmtMs(row.lcpMs)} > ${b.lcpMs}ms`);
      if (b.cls != null && row.cls > b.cls) fail(`CLS ${row.cls} > ${b.cls}`);
      if (b.tbtMs != null && row.tbtMs > b.tbtMs) fail(`TBT/INP-proxy ${fmtMs(row.tbtMs)} > ${b.tbtMs}ms`);
      row.budgets.pass = row.budgets.failed.length === 0;
      runs.push(row);
      console.log(
        `perf ${row.performance} a11y ${row.accessibility} bp ${row.bestPractices} seo ${row.seo} lcp ${fmtMs(row.lcpMs)} cls ${row.cls} tbt ${fmtMs(row.tbtMs)}${row.budgets.pass ? '' : '  <-- BUDGET MISS'}`
      );
    }
  }

  // First-load JS comparison against Phase 1 baseline.
  const jsResults = await measureRouteJs();
  const jsComparisons = [];
  if (jsResults && fs.existsSync(baselineJsPath)) {
    const baseline = JSON.parse(fs.readFileSync(baselineJsPath, 'utf8'));
    for (const current of jsResults) {
      const baseRow = baseline.results.find((r) => r.route === current.route);
      if (!baseRow) continue;
      const ratio = current.jsTransferBytes / baseRow.jsTransferBytes;
      const deltaPct = Number(((ratio - 1) * 100).toFixed(1));
      const pass = ratio <= JS_REGRESSION_LIMIT;
      jsComparisons.push({
        route: current.route,
        baselineBytes: baseRow.jsTransferBytes,
        currentBytes: current.jsTransferBytes,
        baselineKb: Math.round(baseRow.jsTransferBytes / 1024),
        currentKb: Math.round(current.jsTransferBytes / 1024),
        deltaPct,
        limitPct: 15,
        pass,
      });
      if (!pass) failures.push(`${current.route} [js]: first-load JS +${deltaPct}% > +15%`);
    }
  }

  const summary = {
    generatedAt: new Date().toISOString(),
    base,
    node: process.version,
    budgets: BUDGETS,
    jsRegressionLimitPct: 15,
    runs,
    routeJs: jsResults,
    routeJsVsBaseline: jsComparisons,
    passed: failures.length === 0,
    failures,
  };
  fs.writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');

  const md = [];
  md.push('# Lighthouse budget run');
  md.push('');
  md.push(`Generated: ${summary.generatedAt} against \`${base}\`.`);
  md.push('');
  md.push('| Route | Mode | Perf | A11y | BP | SEO | LCP | CLS | TBT (INP proxy) | Budget |');
  md.push('| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: |');
  for (const r of runs) {
    md.push(
      `| \`${r.path}\` | ${r.mode} | ${r.performance} | ${r.accessibility} | ${r.bestPractices} | ${r.seo} | ${fmtMs(r.lcpMs)} | ${r.cls} | ${fmtMs(r.tbtMs)} | ${r.budgets.pass ? 'PASS' : 'MISS'} |`
    );
  }
  if (jsComparisons.length) {
    md.push('');
    md.push('## First-load JS vs Phase 1 baseline');
    md.push('');
    md.push('| Route | Baseline | Current | Delta | Budget (+15%) |');
    md.push('| :--- | ---: | ---: | ---: | :---: |');
    for (const j of jsComparisons) {
      md.push(
        `| \`${j.route}\` | ${j.baselineKb} KB | ${j.currentKb} KB | ${j.deltaPct >= 0 ? '+' : ''}${j.deltaPct}% | ${j.pass ? 'PASS' : 'MISS'} |`
      );
    }
  }
  md.push('');
  md.push(failures.length ? `**Result: FAIL (${failures.length} budget miss(es))**` : '**Result: PASS — all budgets met.**');
  if (failures.length) {
    md.push('');
    for (const f of failures) md.push(`- ${f}`);
  }
  fs.writeFileSync(path.join(outDir, 'summary.md'), md.join('\n') + '\n');

  console.log('');
  console.log(failures.length ? `FAIL: ${failures.length} budget miss(es)` : 'PASS: all budgets met');
  for (const f of failures) console.log(`  - ${f}`);
  return failures.length ? 1 : 0;
}

main()
  .then((code) => {
    stopServer();
    process.exit(code);
  })
  .catch((err) => {
    console.error(err);
    stopServer();
    process.exit(1);
  });
