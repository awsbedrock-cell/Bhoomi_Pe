#!/usr/bin/env node
/**
 * engines/test-runner.mjs — per-target regression orchestration.
 *
 * Runs `npm test` in every declared target dir, inventories test
 * coverage by layer (tests/<layer>/*.test.*), writes TEST-REPORT.json
 * and prints a deterministic summary. Missing suite = PENDING (fail).
 *
 * Layers (convention, mirrors SKILL.md): unit component integration
 * contract crud auth rbac business e2e
 *
 * Usage:
 *   node engines/test-runner.mjs [--cwd <app-root>] [--report <path>]
 * Exit 0 = all targets pass + suite present; 1 otherwise.
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const LAYERS = ['unit', 'component', 'integration', 'contract', 'crud', 'auth', 'rbac', 'business', 'e2e'];
const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf(k); return i > -1 ? argv[i + 1] : d; };
const CWD = resolve(arg('--cwd', '.'));
const REPORT = arg('--report', join(CWD, 'TEST-REPORT.json'));

// ── target detection (same order as the gates) ──
function readTargets(root) {
  for (const c of ['src/config/platform.ts', 'config/platform.ts']) {
    const f = join(root, c);
    if (!existsSync(f)) continue;
    const src = readFileSync(f, 'utf8');
    const tm = src.match(/targets\s*:\s*\[([^\]]*)\]/);
    const dirs = {};
    const dm = src.match(/dirs\s*:\s*\{([^}]*)\}/);
    if (dm) for (const m of dm[1].matchAll(/(web|mobile|desktop)\s*:\s*'([^']+)'/g)) dirs[m[1]] = m[2];
    if (tm) {
      const t = [...tm[1].matchAll(/(web|mobile|desktop)/g)].map(x => x[1]);
      return { targets: t, dirs };
    }
    const pm = src.match(/PLATFORM\s*=\s*['"](web|mobile|desktop)['"]/);
    if (pm) return { targets: [pm[1]], dirs };
    if (Object.keys(dirs).length) return { targets: Object.keys(dirs), dirs };
  }
  return null;
}

function detect(root) {
  const d = readTargets(root);
  if (d) return d;
  const found = { targets: [], dirs: {} };
  for (const t of ['web', 'mobile', 'desktop']) {
    if (existsSync(join(root, 'apps', t))) found.targets.push(t);
  }
  if (found.targets.length) return found;
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  if (existsSync(join(root, 'app.json')) || existsSync(join(root, 'app.config.js')) || existsSync(join(root, 'app.config.ts')))
    if ('expo' in (pkg.dependencies || {})) return { targets: ['mobile'], dirs: {} };
  if (existsSync(join(root, 'electron')) || 'electron' in (pkg.devDependencies || {}))
    return { targets: ['desktop'], dirs: {} };
  return { targets: ['web'], dirs: {} };
}

function walkTests(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) { if (!/node_modules|dist|\.expo|\.git/.test(e)) walkTests(p, out); }
    else if (/\.test\.(ts|tsx|js|jsx|mts)$/.test(e) || /\.spec\.(ts|tsx|js|jsx|mts)$/.test(e)) out.push(p);
  }
  return out;
}

const { targets, dirs } = detect(CWD);
const monorepo = targets.length > 1 || existsSync(join(CWD, 'apps', targets[0]));
const dirFor = t => monorepo ? (dirs[t] || join('apps', t)) : '.';

console.log(`== test-runner == targets: ${targets.join(', ')}`);
const results = {};
let fail = 0;

for (const t of targets) {
  const dir = resolve(CWD, dirFor(t));
  const pkgPath = join(dir, 'package.json');
  const entry = { dir: dirFor(t), hasSuite: false, layers: {}, passed: false };
  if (!existsSync(pkgPath)) {
    entry.error = 'no package.json'; fail = 1;
    results[t] = entry; continue;
  }
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  const files = walkTests(join(dir, 'tests')).concat(walkTests(join(dir, 'src'))).concat(walkTests(join(dir, 'app')));
  for (const l of LAYERS) entry.layers[l] = files.filter(f => f.replace(/\\/g, '/').includes(`/tests/${l}/`) || f.replace(/\\/g, '/').includes(`/${l}/`)).length;
  entry.testFiles = files.length;
  entry.hasSuite = !!(pkg.scripts && pkg.scripts.test) && files.length > 0;
  if (!entry.hasSuite) {
    fail = 1;
    console.log(`  ${t}: FAIL no test suite — missing suite = PENDING (P1)`);
    results[t] = entry; continue;
  }
  const t0 = Date.now();
  const r = spawnSync('npm', ['test'], { cwd: dir, shell: true, stdio: 'pipe' });
  entry.ms = Date.now() - t0;
  entry.passed = r.status === 0;
  if (!entry.passed) fail = 1;
  console.log(`  ${t}: ${entry.passed ? 'PASS' : 'FAIL'} tests (${files.length} files, ${entry.ms}ms)`);
  if (!entry.passed) {
    const tail = String(r.stderr || r.stdout || '').split('\n').slice(-8).join('\n');
    console.log(tail.split('\n').map(l => `    ${l}`).join('\n'));
  }
  results[t] = entry;
}

// coverage summary across all targets
const covered = LAYERS.filter(l => Object.values(results).some(r => (r.layers[l] || 0) > 0));
const missing = LAYERS.filter(l => !covered.includes(l));
console.log(`  layers covered: ${covered.join(', ') || 'none'}`);
if (missing.length) console.log(`  layers missing: ${missing.join(', ')}`);

const report = {
  generatedAt: new Date().toISOString(),
  cwd: CWD, targets, dirs, results,
  layers: { covered, missing },
  verdict: fail ? 'PENDING' : 'PASS',
};
writeFileSync(REPORT, JSON.stringify(report, null, 2));
console.log(`== ${fail ? 'PENDING — test violations open' : 'ALL TESTS PASS'} == (report: ${REPORT})`);
process.exit(fail);
