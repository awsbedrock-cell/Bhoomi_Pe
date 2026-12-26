/**
 * tests/isolation.test.mjs — permanent acceptance tests for the
 * strict three-way platform-isolation contract.
 *
 * Every scenario runs the REAL engines (impact.mjs plan, tasks.mjs
 * create/claim/diff-check/verify/complete) against a real git
 * monorepo fixture — no mocks of the enforcement itself.
 *
 *   node --test static-site-creation/tests/
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ENGINES = join(dirname(fileURLToPath(import.meta.url)), '..', 'engines');
const TASKS = join(ENGINES, 'tasks.mjs');
const IMPACT = join(ENGINES, 'impact.mjs');

const TARGETS = ['web', 'mobile', 'desktop'];

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'iso-'));
  const w = (rel, s) => { const p = join(root, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, s); };
  w('package.json', JSON.stringify({ name: 'iso-fixture', private: true, version: '1.0.0' }));
  w('src/config/platform.ts',
    `export const PLATFORM_CONFIG = { targets: ['web','mobile','desktop'], default: 'web' };\n`);
  w('src/data/booking.ts', 'export const GST = 0.18;\n');
  for (const t of TARGETS)
    w(`apps/${t}/package.json`, JSON.stringify({
      name: `fixture-${t}`, private: true, version: '1.0.0',
      scripts: { test: 'node -e "process.exit(0)"', build: 'node -e "process.exit(0)"' },
    }));
  w('apps/web/src/index.ts', 'export {};\n');
  w('apps/mobile/app/index.tsx', 'export default function App() { return null; }\n');
  w('apps/desktop/electron/main.js', '// main\n');
  const g = (c) => execSync(`git ${c}`, { cwd: root, stdio: 'pipe' });
  g('init -q'); g('add -A');
  g('-c user.email=t@t -c user.name=t commit -qm baseline');
  return root;
}

function run(engine, args, cwd) {
  return spawnSync('node', [engine, ...args, '--cwd', cwd], { encoding: 'utf8' });
}
const ok = (r) => r.status === 0;
const out = (r) => (r.stdout || '') + (r.stderr || '');

function makeTask(root, category, extra = []) {
  const r = run(TASKS, ['create', '--project', 'fx', '--request', `${category} fix`, '--category', category, ...extra], root);
  assert.ok(ok(r), `create ${category}: ${out(r)}`);
  const id = out(r).match(/created (T-\w+)/)[1];
  assert.ok(ok(run(TASKS, ['claim', id, '--agent', 'devin'], root)), `claim ${id}`);
  return id;
}

const dirty = (root, rel, s = '// change\n') => {
  const p = join(root, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, s);
};
const git = (root, c) => execSync(`git ${c}`, { cwd: root, stdio: 'pipe' });

// ── plan: pre-implementation report for each category ──
test('plan emits allowed/protected scope for every platform', () => {
  const root = fixture();
  for (const t of TARGETS) {
    const r = run(IMPACT, ['plan', '--category', t], root);
    assert.ok(ok(r), out(r));
    const plan = JSON.parse(readFileSync(join(root, '.impact/PLAN.json'), 'utf8'));
    assert.deepEqual(plan.affectedPlatforms, [t]);
    assert.ok(plan.allowedDirs.some(d => d.endsWith(t)), `allowed must contain ${t} dir`);
    const others = TARGETS.filter(x => x !== t);
    for (const o of others) assert.ok(plan.protectedDirs.some(d => d.endsWith(o)), `${o} must be protected`);
    assert.ok(plan.protectedDirs.includes('src'), 'src must be protected for a platform task');
    assert.ok(plan.baseline.commit, 'baseline commit recorded');
  }
  run(IMPACT, ['plan', '--category', 'shared'], root);
  const ps = JSON.parse(readFileSync(join(root, '.impact/PLAN.json'), 'utf8'));
  assert.deepEqual(ps.allowedDirs, ['src']);
  for (const t of TARGETS) assert.ok(ps.protectedDirs.some(d => d.endsWith(t)));
});

// ── positive: each platform-only fix touches only its own dir ──
for (const t of TARGETS) {
  test(`${t}-only fix: only ${t} files may change`, () => {
    const root = fixture();
    const id = makeTask(root, t, ['--owns', `apps/${t}/`]);
    const file = t === 'mobile' ? `apps/${t}/app/fix.tsx` : `apps/${t}/src/fix.ts`;
    dirty(root, file);
    const dc = run(TASKS, ['diff-check', '--task', id], root);
    assert.ok(ok(dc), `diff-check must pass: ${out(dc)}`);
    const v = run(TASKS, ['verify', id], root);
    assert.ok(ok(v), `verify must pass: ${out(v)}`);
    assert.match(out(v), /PASS protected integrity/);
    const c = run(TASKS, ['complete', id, '--agent', 'devin', '--files', file, '--commit', 'n/a'], root);
    assert.ok(ok(c), `complete must pass: ${out(c)}`);
    // ledger proves protected dirs untouched
    const g = run(TASKS, ['gate'], root);
    assert.ok(ok(g) || /no in-flight/.test(out(g)));
  });
}

// ── positive: shared change lives in src/ only ──
test('shared fix: src/ allowed, all target dirs protected', () => {
  const root = fixture();
  const id = makeTask(root, 'shared', ['--owns', 'src/']);
  dirty(root, 'src/data/booking.ts', 'export const GST = 0.20;\n');
  assert.ok(ok(run(TASKS, ['diff-check', '--task', id], root)));
  dirty(root, 'apps/web/src/sneaky.ts');           // shared task must not touch targets
  const dc = run(TASKS, ['diff-check', '--task', id], root);
  assert.ok(!ok(dc), 'target-dir change under a shared task must FAIL');
  assert.match(out(dc), /protected/);
});

// ── negative: platform task touches another platform → rejected ──
for (const [cat, foreign] of [['mobile', 'web'], ['web', 'desktop'], ['desktop', 'mobile']]) {
  test(`negative: ${cat} task modifying ${foreign} is rejected`, () => {
    const root = fixture();
    const id = makeTask(root, cat);
    dirty(root, `apps/${cat}/src/fix.ts`);
    dirty(root, `apps/${foreign}/src/evil.ts`);
    const dc = run(TASKS, ['diff-check', '--task', id], root);
    assert.ok(!ok(dc), 'cross-platform change must FAIL');
    assert.match(out(dc), new RegExp(`apps/${foreign}/src/evil.ts.*protected`, 's'));
    const c = run(TASKS, ['complete', id, '--agent', 'devin', '--files', 'x'], root);
    assert.ok(!ok(c), 'complete must refuse while violations exist');
    assert.equal(JSON.parse(readFileSync(join(root, 'tasks/active', `${id}.json`), 'utf8')).status, 'active');
  });
}

// ── negative: platform task touching shared src/ → rejected as misclassified ──
test('negative: mobile task touching src/ is rejected (misclassification guard)', () => {
  const root = fixture();
  const id = makeTask(root, 'mobile');
  dirty(root, 'apps/mobile/app/fix.tsx');
  dirty(root, 'src/data/booking.ts', 'export const GST = 0.99;\n');
  const dc = run(TASKS, ['diff-check', '--task', id], root);
  assert.ok(!ok(dc));
  assert.match(out(dc), /src\/data\/booking\.ts/);
  const v = run(TASKS, ['verify', id, '--fast'], root);
  assert.ok(!ok(v));
  assert.match(out(v), /reclassify category=shared/);
});

// ── negative: committed (not just uncommitted) violations are caught ──
test('negative: committed cross-platform change is still caught', () => {
  const root = fixture();
  const id = makeTask(root, 'mobile');
  dirty(root, 'apps/mobile/app/fix.tsx');
  dirty(root, 'apps/desktop/electron/evil.js');
  git(root, 'add -A');
  git(root, '-c user.email=t@t -c user.name=t commit -qm work');
  const dc = run(TASKS, ['diff-check', '--task', id], root);
  assert.ok(!ok(dc), 'committed protected-dir change must FAIL too');
  assert.match(out(dc), /apps\/desktop\/electron\/evil\.js/);
});

// ── baseline: pre-existing dirty files are NOT the task's changes ──
test('baseline: pre-existing uncommitted work is preserved, not flagged', () => {
  const root = fixture();
  dirty(root, 'apps/web/src/user-work.ts', '// user change before claim\n'); // dirty BEFORE claim
  const id = makeTask(root, 'mobile');
  dirty(root, 'apps/mobile/app/fix.tsx');
  const dc = run(TASKS, ['diff-check', '--task', id], root);
  assert.ok(ok(dc), `pre-existing dirty must not fail: ${out(dc)}`);
  const v = run(TASKS, ['verify', id, '--fast'], root);
  assert.ok(ok(v), `verify must pass: ${out(v)}`);
  // ...but if the task commits the user's file, it becomes a violation
  git(root, 'add -A'); git(root, '-c user.email=t@t -c user.name=t commit -qm sweep');
  const dc2 = run(TASKS, ['diff-check', '--task', id], root);
  assert.ok(!ok(dc2), 'committing user work into the task must FAIL');
  assert.match(out(dc2), /apps\/web\/src\/user-work\.ts/);
});

// ── negative: --owns cannot pull a protected dir into scope ──
test('negative: create refuses ownedFiles inside protected dirs', () => {
  const root = fixture();
  const r = run(TASKS, ['create', '--project', 'fx', '--request', 'x', '--category', 'mobile', '--owns', 'src/data/'], root);
  assert.ok(!ok(r));
  assert.match(out(r), /protected/);
});

// ── negative: invalid/missing category is refused ──
test('classification is mandatory: bad category refused', () => {
  const root = fixture();
  const r = run(TASKS, ['create', '--project', 'fx', '--request', 'x', '--category', 'whatever'], root);
  assert.ok(!ok(r));
});

// ── two parallel tasks: each inside its own scope passes ──
test('parallel platform tasks stay isolated and both pass', () => {
  const root = fixture();
  const m = makeTask(root, 'mobile');
  const d = makeTask(root, 'desktop');
  dirty(root, 'apps/mobile/app/a.tsx'); dirty(root, 'apps/desktop/electron/b.js');
  assert.ok(ok(run(TASKS, ['diff-check'], root)), out(run(TASKS, ['diff-check'], root)));
});
