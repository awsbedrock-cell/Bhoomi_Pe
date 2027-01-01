/**
 * tests/version.test.mjs — the record of versions tells the truth: "done" is proven,
 * it does not outlive a change, and work on one app leaves the others alone.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { site } from './site.mjs';

const book = (s) => JSON.parse(readFileSync(join(s.root, 'business/versions.json'), 'utf8'));

test('record: status, both commits, skill and date, for each app', () => {
  const s = site(); const docs = s.git(join(s.top, 'business-docs')), head = s.git();
  assert.equal(s.v('set', '--target', 'all', '--status', 'planned').code, 0);
  assert.equal(s.v('set', '--target', 'mobile', '--status', 'in-progress').code, 0);
  const { web, mobile, desktop } = book(s).versions[0].apps;
  assert.deepEqual([web.status, mobile.status, desktop.status], ['planned', 'in-progress', 'planned']);
  assert.equal(mobile.siteCommit, head); assert.equal(mobile.businessCommit, docs);
  assert.match(mobile.skill, /^\d+\.\d+\.\d+$/); assert.match(mobile.on, /^\d{4}-\d\d-\d\d$/);
  assert.match(s.v('show').out, new RegExp(`\\| 1\\.0\\.0 \\| mobile \\| in progress \\| ${head.slice(0, 12)} \\| ${docs.slice(0, 12)} \\|`));
  s.w('../business-docs/orders.md', 'total = qty * 12'); s.v('set', '--target', 'web', '--status', 'in-progress');
  assert.equal(book(s).versions[0].apps.web.businessCommit, `${docs}+uncommitted`);
  assert.equal(s.v('set', '--target', 'web', '--status', 'finished').code, 2);
  assert.equal(s.v('set', '--target', 'watch', '--status', 'planned').code, 2);
  assert.equal(s.v('set', '--target', 'web', '--status', 'blocked').code, 2);
  assert.equal(s.v('set', '--target', 'web', '--status', 'blocked', '--note', 'the price list').code, 0);
  s.end();
});

test('a status for every app is asked for at handoff, not at each commit', () => {
  const s = site(); s.git();
  assert.equal(s.v('check').code, 0);
  s.v('set', '--target', 'web', '--status', 'in-progress');
  const d = s.v('check', '--final'); assert.equal(d.code, 1); assert.match(d.out, /mobile 1\.0\.0: no status recorded/); assert.doesNotMatch(d.out, /web 1\.0\.0: no status/);
  s.end();
});

test('done: proven by the gate, void after a change, and the start of the next update', () => {
  const s = site(); const head = s.git();
  const d = s.v('set', '--target', 'web', '--status', 'done'); assert.equal(d.code, 0, d.out);
  assert.equal(book(s).versions[0].apps.web.siteCommit, head); assert.equal(s.v('check').code, 0);
  s.git(); assert.equal(s.v('check').code, 0, 'saving the record itself is no change');
  s.w('../business-docs/refunds.md', 'x'); s.w('../business-docs/orders.md', 'total = qty * 12');
  s.w('apps/web/src/components/ui/Loader.tsx', 'export function Loader() { return 1; }\n');
  const c = s.v('changed').out;
  assert.match(c, /web: since 1\.0\.0/); assert.match(c, /new document: refunds\.md/); assert.match(c, /changed document: orders\.md/); assert.match(c, /1 code file/);
  assert.match(c, /mobile: no version is recorded as done/);
  assert.match(s.v('check').out, /web 1\.0\.0 is called done, but 1 file\(s\) changed since/);
  s.git(); assert.equal(s.v('check').code, 1, 'also once it is committed');
  const pkg = JSON.parse(readFileSync(join(s.root, 'package.json'), 'utf8')); s.w('package.json', { ...pkg, version: '1.1.0' });
  assert.equal(s.v('check').code, 0, 'the next version starts open');
  s.end();
});

test('done is refused: not committed, or not seen working', () => {
  const s = site(); assert.match(s.v('set', '--target', 'mobile', '--status', 'done').out, /no commit yet/);
  rmSync(join(s.root, 'business/rendered/mobile.json')); s.r('track');
  s.git(); s.w('notes.md', 'x'); assert.match(s.v('set', '--target', 'mobile', '--status', 'done').out, /not committed yet.*notes\.md/);
  s.git(); const d = s.v('set', '--target', 'mobile', '--status', 'done');
  assert.equal(d.code, 1); assert.match(d.out, /mobile: no run has opened its pages yet/); assert.match(d.out, /mobile 1\.0\.0 is not done/);
  assert.throws(() => book(s), 'nothing is written');
  s.end();
});

test('work on one app leaves the others alone, and asks before it changes what they share', () => {
  const s = site(); s.w('apps/web/src/mine.ts', 'export {};\n'); s.git(); s.w('apps/web/src/mine.ts', 'export const a = 1;\n');
  s.v('set', '--target', 'mobile', '--status', 'in-progress');
  s.w('apps/mobile/components/ui/Loader.tsx', 'x'); assert.equal(s.v('check').code, 0, 'its own folder, and what the user had open before');
  s.w('apps/web/src/other.ts', 'x'); assert.match(s.v('check').out, /work on mobile changed web: apps\/web\/src\/other\.ts/);
  rmSync(join(s.root, 'apps/web/src/other.ts')); s.w('tokens.css', ':root{--x:1}'); s.git();
  const d = s.v('check'); assert.match(d.out, /work on mobile changed/);
  s.end();
  const t = site(); t.git(); t.v('set', '--target', 'mobile', '--status', 'in-progress'); t.w('src/lib/api.ts', 'x');
  assert.match(t.v('check').out, /changed what all apps share: src\/lib\/api\.ts/);
  t.v('set', '--target', 'mobile', '--status', 'in-progress', '--shared', 'the user wants a new field everywhere'); assert.equal(t.v('check').code, 0);
  t.end();
});

test('a site with one app may change src/ freely', () => {
  const s = site((c) => { c.targets = ['web']; }); s.git(); s.v('set', '--target', 'web', '--status', 'in-progress');
  s.w('src/lib/api.ts', 'x'); assert.equal(s.v('check').code, 0); s.end();
});
