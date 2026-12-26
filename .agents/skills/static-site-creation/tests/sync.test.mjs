/**
 * tests/sync.test.mjs — permanent acceptance tests for the shared-bug
 * three-platform synchronization contract (9A scenarios A–F).
 *
 *   A: shared bug -> one request identifies all platform consumers
 *   B: separate implementations -> multiplatform scope covers all
 *   C: initiation platform must not change the outcome
 *   E: releaseSync plan + verify-delivery requirements emitted
 *   F7-9 (platform isolation) live in isolation.test.mjs
 *
 *   node --test static-site-creation/tests/
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ENGINES = join(dirname(fileURLToPath(import.meta.url)), '..', 'engines');
const TASKS = join(ENGINES, 'tasks.mjs');
const IMPACT = join(ENGINES, 'impact.mjs');
const TARGETS = ['web', 'mobile', 'desktop'];

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'sync-'));
  const w = (rel, s) => { const p = join(root, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, s); };
  w('package.json', JSON.stringify({ name: 'sync-fixture', private: true, version: '1.0.0' }));
  w('src/config/platform.ts',
    `export const PLATFORM_CONFIG = { targets: ['web','mobile','desktop'], default: 'web' };\n`);
  w('src/data/booking.ts', 'export const GST = 0.18;\nexport const total = (n) => n * (1 + GST);\n');
  // every platform really consumes the shared module
  w('apps/web/src/index.ts', `import { total } from '../../../src/data/booking';\nexport const t = total;\n`);
  w('apps/mobile/app/index.tsx', `import { total } from '../../../src/data/booking';\nexport default () => null;\n`);
  w('apps/desktop/src/renderer.ts', `import { total } from '../../../src/data/booking';\nexport const t = total;\n`);
  // scenario-B: same feature, separate implementations per platform
  for (const t of TARGETS)
    w(`apps/${t}/src/features/calc.ts`, `export const calc = () => '${t}';\n`);
  for (const t of TARGETS)
    w(`apps/${t}/package.json`, JSON.stringify({
      name: `fixture-${t}`, private: true, version: '1.0.0',
      scripts: { test: 'node -e "process.exit(0)"', build: 'node -e "process.exit(0)"' },
    }));
  const g = (c) => execSync(`git ${c}`, { cwd: root, stdio: 'pipe' });
  g('init -q'); g('add -A');
  g('-c user.email=t@t -c user.name=t commit -qm baseline');
  return root;
}

const run = (engine, args, cwd) => spawnSync('node', [engine, ...args, '--cwd', cwd], { encoding: 'utf8' });
const ok = (r) => r.status === 0;
const out = (r) => (r.stdout || '') + (r.stderr || '');
const dirty = (root, rel, s = '// change\n') => {
  const p = join(root, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, s);
};

function makeTask(root, category, extra = []) {
  const r = run(TASKS, ['create', '--project', 'fx', '--request', `${category} fix`, '--category', category, ...extra], root);
  assert.ok(ok(r), `create ${category}: ${out(r)}`);
  const id = out(r).match(/created (T-\w+)/)[1];
  assert.ok(ok(run(TASKS, ['claim', id, '--agent', 'devin'], root)), `claim ${id}`);
  return id;
}

// ── Scenario A (F1/F2): shared bug -> all three consumers identified ──
test('shared change names concrete consuming files on all three platforms', () => {
  const root = fixture();
  dirty(root, 'src/data/booking.ts', 'export const GST = 0.18;\nexport const total = (n) => Math.round(n * (1 + GST));\n');
  const r = run(IMPACT, ['diff'], root);
  assert.ok(ok(r), out(r));
  const imp = JSON.parse(readFileSync(join(root, '.impact/IMPACT.json'), 'utf8'));
  assert.deepEqual(imp.affectedTargets.sort(), [...TARGETS].sort(), 'all three consumers affected');
  const cons = imp.consumers['src/data/booking.ts'];
  assert.ok(cons, 'consumer detail recorded');
  for (const t of TARGETS) {
    assert.ok(Array.isArray(cons[t]) && cons[t].length > 0, `${t} consumers listed`);
  }
});

// ── Scenario B (F3): separate implementations -> multiplatform scope ──
test('multiplatform task may change src/ and all three target dirs', () => {
  const root = fixture();
  const id = makeTask(root, 'multiplatform');
  dirty(root, 'apps/web/src/features/calc.ts', 'export const calc = () => "web2";\n');
  dirty(root, 'apps/mobile/src/features/calc.ts', 'export const calc = () => "mobile2";\n');
  dirty(root, 'apps/desktop/src/features/calc.ts', 'export const calc = () => "desktop2";\n');
  dirty(root, 'src/data/booking.ts', '// shared helper touched too\n');
  const r = run(TASKS, ['diff-check', '--task', id], root);
  assert.ok(ok(r), out(r));
  const v = run(TASKS, ['verify', id], root);
  assert.ok(ok(v), out(v)); // scope + all-platform tests/builds
});

test('impact.mjs related finds peer implementations across platforms', () => {
  const root = fixture();
  const r = run(IMPACT, ['related', 'apps/web/src/features/calc.ts'], root);
  assert.ok(ok(r), out(r));
  assert.match(out(r), /mobile: apps\/mobile\/src\/features\/calc\.ts/);
  assert.match(out(r), /desktop: apps\/desktop\/src\/features\/calc\.ts/);
});

// ── Scenario C (F4-F6): entry platform must not change the outcome ──
test('shared task scope is identical regardless of requested-from platform', () => {
  for (const from of TARGETS) {
    const root = fixture();
    const r = run(TASKS, ['create', '--project', 'fx', '--request', 'shared bug', '--category', 'shared', '--requested-from', from], root);
    assert.ok(ok(r), out(r));
    const id = out(r).match(/created (T-\w+)/)[1];
    const task = JSON.parse(readFileSync(join(root, 'tasks/pending', `${id}.json`), 'utf8'));
    assert.deepEqual(task.affectedPlatforms.sort(), [...TARGETS].sort(),
      `requested-from ${from}: all three platforms must be affected`);
    assert.equal(task.requestedFrom, from);
  }
});

// ── Scenario E (F10): releaseSync plan per affected platform ──
test('shared change emits releaseSync for all three delivery channels', () => {
  const root = fixture();
  dirty(root, 'src/data/booking.ts');
  assert.ok(ok(run(IMPACT, ['diff'], root)));
  const imp = JSON.parse(readFileSync(join(root, '.impact/IMPACT.json'), 'utf8'));
  assert.equal(imp.releaseSync.length, 3);
  const byTarget = Object.fromEntries(imp.releaseSync.map(s => [s.target, s]));
  assert.equal(byTarget.web.delivery, 'redeploy');
  assert.equal(byTarget.desktop.delivery, 'installer');
  assert.match(byTarget.mobile.delivery, /ota|native-rebuild/);
  for (const t of TARGETS) assert.ok(byTarget[t].verifyDelivery, `${t} has delivery verification step`);
});

// ── negative: multiplatform still can't touch unrelated files ──
test('multiplatform task still blocks files outside src/ + target dirs', () => {
  const root = fixture();
  const id = makeTask(root, 'multiplatform');
  dirty(root, 'README.md', '# unrelated\n');
  const r = run(TASKS, ['diff-check', '--task', id], root);
  assert.ok(!ok(r), 'unrelated file must fail scope check');
  assert.match(out(r), /README\.md/);
});
