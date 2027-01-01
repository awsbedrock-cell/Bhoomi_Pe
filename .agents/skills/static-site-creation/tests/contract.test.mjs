/**
 * tests/contract.test.mjs — a right site passes; every way of cutting a
 * corner is named and stopped. Also covers lib/mock-api.ts and lib/layout.ts.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { ENGINE, HERE, LIB, WALKED, WIDTHS, customer, order, pages, site } from './site.mjs';

test('a complete site is DONE', () => {
  const s = site(); const d = s.r('done');
  assert.equal(d.code, 0, d.out); assert.match(d.out, /DONE: 2 pages, 2 components, 2 entities/);
  const plan = readFileSync(join(s.root, 'business/contract.md'), 'utf8');
  assert.match(plan, /Pages: 2/); assert.match(plan, /customer \|\|--o\{ order : customerId/);
  s.end();
});

for (const targets of [['web'], ['mobile'], ['desktop'], ['web', 'mobile']]) test(`the user asked for ${targets.join(' and ')} only: that is DONE`, () => {
  const s = site((c) => { c.targets = targets; }); const d = s.r('done');
  assert.equal(d.code, 0, d.out); assert.ok(readFileSync(join(s.root, 'business/contract.md'), 'utf8').includes(`- Apps: ${targets.map((t) => `apps/${t}`).join(', ')}`));
  const other = Object.keys(WIDTHS).find((t) => !targets.includes(t));
  assert.equal(s.r('rendered', '--target', other, '--from', join(s.top, 'results.json')).code, 2);
  s.w(`apps/${other}/package.json`, {}); assert.match(s.r('check').out, new RegExp(`apps/${other} exists, but the plan does not build`));
  s.end();
});

test('done for one app does not wait for another; desktop waits for the web it shows', () => {
  const s = site(); rmSync(join(s.root, 'business/rendered/mobile.json')); s.r('track');
  assert.equal(s.r('done').code, 1); assert.equal(s.r('done', '--target', 'web').code, 0); assert.equal(s.r('done', '--target', 'desktop').code, 0);
  assert.match(s.r('done', '--target', 'mobile').out, /mobile: no run has opened/);
  rmSync(join(s.root, 'business/rendered/web.json')); s.r('track');
  assert.equal(s.r('done', '--target', 'desktop').code, 1);
  s.end();
});

test('the business requirement may be one document', () => {
  const s = site((c) => { c.business = '../business-docs/orders.md'; }); assert.equal(s.r('done').code, 0); s.end();
});

test('no contract: nothing starts', () => {
  const root = mkdtempSync(join(tmpdir(), 'contract-'));
  assert.equal(spawnSync(process.execPath, [ENGINE, 'start', '--cwd', root]).status, 1);
  rmSync(root, { recursive: true, force: true });
});

test('no approval: no code; the plan changed later: no code', () => {
  const s = site(() => {}, false);
  assert.match(s.r('start').out, /user has not approved/);
  s.r('approve', '--by', 'user'); assert.equal(s.r('start').code, 0);
  const c = JSON.parse(readFileSync(join(s.root, 'business/contract.json'), 'utf8'));
  c.pages.pop(); c.pageCount = 1; c.journeys[1].steps[0].page = 'orders'; delete c.entities.customer; c.entities.order.relations = [];
  s.w('business/contract.json', c); s.r('plan');
  assert.match(s.r('start').out, /plan changed after the user approved/);
  s.end();
});

test('a prototype: each of its screens has a page', () => {
  const s = site(() => {}, false);
  s.w('../business-docs/prototype.html', '<h1>Your orders</h1>');
  const c = JSON.parse(readFileSync(join(s.root, 'business/contract.json'), 'utf8'));
  const plan = (screens) => { c.documents[1] = { path: 'prototype.html', learned: 'the screens', screens }; s.w('business/contract.json', c); return s.r('plan'); };
  assert.match(plan(undefined).out, /prototype\.html: say which page shows each of its screens/);
  assert.match(plan({ 'Your orders': 'nothing' }).out, /screen "Your orders" has no page/);
  assert.equal(plan({ 'Your orders': 'orders' }).code, 0); assert.equal(plan({}).code, 0);
  s.end();
});

test('not DONE: a step nobody walked; the plan and the tracker show the journeys', () => {
  const s = site();
  assert.match(readFileSync(join(s.root, 'business/contract.md'), 'utf8'), /\| first-use \| customer \| choose \| picks what to do \| orders \| later or cancel\/open \|/);
  assert.match(readFileSync(join(s.root, 'business/tracker.md'), 'utf8'), /\| first-use \| customer \| 2 \| yes \| yes \| yes \|/);
  const at = { 360: true, 768: true };
  s.w('../results.json', { pages: { orders: at, customer: at }, components: { DataTable: true, Loader: true }, journeys: { ...WALKED, 'first-use': { choose: true } } });
  s.r('rendered', '--target', 'mobile', '--from', join(s.top, 'results.json')); s.r('track');
  const d = s.r('done'); assert.equal(d.code, 1); assert.match(d.out, /mobile: journey first-use: step later was not walked/);
  assert.match(readFileSync(join(s.root, 'business/tracker.md'), 'utf8'), /\| first-use \| customer \| 2 \| yes \| no \| yes \|/);
  s.end();
});

test('a plan approved before journeys existed still passes, a change of it does not', () => {
  const s = site(), file = join(s.root, 'business/contract.json');
  const { approved, journeys, ...plan } = JSON.parse(readFileSync(file, 'utf8'));
  const hash = createHash('sha256').update(JSON.stringify(plan)).digest('hex');
  s.w('business/contract.json', { ...plan, approved: { ...approved, plan: hash } });
  const page = join(s.root, 'business/contract.md');
  writeFileSync(page, readFileSync(page, 'utf8').replace(/## Journeys\n[\s\S]*?(?=## Components)/, ''));
  s.r('track'); const d = s.r('done');
  assert.equal(d.code, 0, d.out); assert.match(d.out, /NOTE no journeys/);
  assert.match(s.r('plan').out, /WRONG no journeys/); assert.equal(s.r('start').code, 1);
  s.end();
});

const PLAN = {
  'business folder missing': [(c) => { delete c.business; }, /ask the user for it/],
  'business folder does not open': [(c) => { c.business = '../nowhere'; }, /does not open/],
  'a document was not read': [(c) => { c.documents = []; }, /document not read: orders\.md/],
  'nothing taken from a document': [(c) => { c.documents[0].learned = ''; }, /say what was taken/],
  'wrong page count': [(c) => { c.pageCount = 9; }, /pageCount says 9, the list has 2/],
  'page without components': [(c) => { c.pages[0].components = []; }, /page orders: no components/],
  'page without a purpose': [(c) => { c.pages[0].purpose = ''; }, /no business purpose/],
  'page that comes from no document': [(c) => { c.pages[0].from = []; }, /say which documents it comes from/],
  'page from an unlisted document': [(c) => { c.pages[0].from = ['made-up.md']; }, /not listed: made-up\.md/],
  'two pages on one route': [(c) => { c.pages[1].route = '/orders'; }, /used twice/],
  'page left off mobile without a reason': [(c) => { c.pages[0].targets = ['web', 'desktop']; }, /not on every target of the plan/],
  'component no page uses': [(c) => { c.components.Extra = { purpose: 'x' }; }, /component Extra: no page uses it/],
  'relation to nothing': [(c) => { c.entities.order.relations[0].to = 'ghost'; }, /unknown entity ghost/],
  'no journeys': [(c) => { delete c.journeys; }, /no journeys/],
  'an empty list of journeys': [(c) => { c.journeys = []; }, /no journeys/],
  'a step that leads nowhere': [(c) => { delete c.journeys[0].steps[1].ends; }, /step later leads nowhere/],
  'a choice whose step is missing': [(c) => { c.journeys[0].steps.pop(); }, /step choose leads to unknown step first-use\/later/],
  'a step nothing leads to': [(c) => { c.journeys[0].steps[0].next = ['cancel/open']; }, /no step leads to later/],
  'steps that only go round': [(c) => { c.journeys[1].steps = [{ id: 'open', page: 'orders', does: 'x', next: ['more'] }, { id: 'more', page: 'orders', does: 'x', next: ['open'] }]; }, /from step open no end can be reached/],
  'a step on an unknown page': [(c) => { c.journeys[0].steps[1].page = 'ghost'; }, /step later: unknown page ghost/],
  'a journey that comes from no document': [(c) => { c.journeys[0].from = []; }, /journey first-use: say which documents/],
  'a journey no target can show': [(c) => { c.pages[0].targets = ['web']; c.pages[1].targets = ['mobile']; c.pages.forEach((p) => { p.targetsWhy = 'x'; }); c.journeys[1].steps.push({ id: 'back', page: 'orders', does: 'x', ends: 'x' }); c.journeys[1].steps[0].next = ['back']; }, /journey cancel: no target shows all of its pages/],
  'an app nobody knows': [(c) => { c.targets = ['web', 'watch']; }, /"targets" may hold web, mobile and desktop/],
  'a page on an app that is not built': [(c) => { c.targets = ['web']; c.pages[0].targets = ['web', 'mobile']; }, /the plan does not build mobile/],
  'entity no page uses': [(c) => { c.entities.ghost = { fields: ['id'] }; }, /entity ghost: no page uses it/],
};
for (const [name, [change, why]] of Object.entries(PLAN)) test(`plan refused: ${name}`, () => {
  const s = site(change); assert.equal(s.planned.code, 1); assert.match(s.planned.out, why); s.end();
});

// kind: wrong = stops even a commit; todo = allowed while building, never DONE
const CODE = {
  'validation.ts edited': ['wrong', (s) => s.w('src/lib/validation.ts', readFileSync(join(LIB, 'validation.ts'), 'utf8') + '\n// x'), /validation\.ts was changed/],
  'no sample rows': ['wrong', (s) => s.w('src/data/customer.ts', customer.replace("[{ id: 'c1', name: 'Asha' }]", '[]')), /customer: no sample rows/],
  'row breaks its own check': ['wrong', (s) => s.w('src/data/customer.ts', customer.replace("'Asha'", "''")), /row c1: name/],
  'row points to nobody': ['wrong', (s) => s.w('src/data/order.ts', order.replace("customerId: 'c1', qty: 1", "customerId: 'c9', qty: 1")), /"c9" is not a customer/],
  'field without a check': ['wrong', (s) => s.w('src/data/customer.ts', customer.replace(', name: { required: true }', '')), /field name has no spec/],
  'rule without a test': ['wrong', (s) => s.w('src/data/order.ts', order.replace(/, tests: \[.*?\] \}\]/, ' }]')), /rule ORDER-1 has no test/],
  'rule that is wrong': ['wrong', (s) => s.w('src/data/order.ts', order.replace('qty * 10', 'qty * 11')), /rule test ORDER-1#t0 fails/],
  'page asks for an unknown field': ['wrong', (s) => s.w('src/pages/orders.json', JSON.stringify(pages.orders).replace('"total"', '"price"')), /unknown field order\.price/],
  'page uses another component': ['wrong', (s) => s.w('src/pages/orders.json', JSON.stringify(pages.orders).replace('DataTable', 'Loader')), /components differ/],
  'page uses an unknown slot': ['wrong', (s) => s.w('src/pages/orders.json', JSON.stringify(pages.orders).replace('"main"', '"left"')), /no slot left/],
  'extra page': ['wrong', (s) => s.w('src/pages/extra.json', pages.orders), /extra\.json is not in the contract/],
  'extra component': ['wrong', (s) => s.w('apps/web/src/components/ui/Extra.tsx', 'export {}'), /Extra is not in the contract/],
  'component built twice': ['wrong', (s) => s.w('apps/web/src/components/order/DataTable.tsx', 'export {}'), /DataTable is built 2 times/],
  'component reads data itself': ['wrong', (s) => s.w('apps/web/src/components/ui/Loader.tsx', "import { entity } from '@shared/data/order';\n"), /reads data directly/],
  'mobile page written by hand': ['wrong', (s) => s.w('apps/mobile/app/orders.tsx', 'export default () => <View><Page id="orders" /></View>;'), /written by hand \(<View>\)/],
  'web page written by hand': ['wrong', (s) => s.w('apps/web/src/pages/Orders.tsx', 'export default () => <div>x</div>;'), /written by hand \(<div>\)/],
  'second styling system': ['wrong', (s) => s.w('apps/web/package.json', { name: 'web', dependencies: { bootstrap: '5' } }), /bootstrap is not allowed/],
  'database': ['wrong', (s) => s.w('package.json', { name: 'x', dependencies: { pg: '8' } }), /pg is not allowed/],
  'an app in a folder of its own choice': ['wrong', (s) => s.w('src/config/platform.ts', "export const PLATFORM_CONFIG = { targets: ['web','mobile','desktop'], dirs: { mobile: 'fe/native' } };"), /the mobile app is declared in fe\/native: it belongs in apps\/mobile/],
  'an app beside the others': ['wrong', (s) => s.w('apps/admin/package.json', {}), /apps\/admin: only apps\/web/],
  'an app outside apps': ['wrong', (s) => s.w('phone/package.json', { dependencies: { expo: '1' } }), /phone is an app \(expo\)/],
  'an app at the top': ['wrong', (s) => s.w('index.html', '<p>'), /index\.html is at the top of the repo/],
  'page missing': ['todo', (s) => rmSync(join(s.root, 'src/pages/orders.json')), /orders\.json is missing/],
  'mobile page missing': ['todo', (s) => rmSync(join(s.root, 'apps/mobile/app/orders.tsx')), /no route file shows page orders/],
  'component missing on mobile': ['todo', (s) => rmSync(join(s.root, 'apps/mobile/components/ui/DataTable.tsx')), /mobile: component DataTable is missing/],
  'mobile component copied from the web': ['todo', (s) => s.w('apps/mobile/components/ui/DataTable.tsx', "/** For the phone */\nimport { View } from 'react-native';\n" + readFileSync(join(s.root, 'apps/web/src/components/ui/DataTable.tsx'), 'utf8')), /mobile: component DataTable is the web's design/],
  'mobile layout copied with a small edit': ['todo', (s) => { const lines = ['one', 'two', 'three', 'four', 'five', 'six'].map((x) => `const ${x} = '${x}';`); s.w('apps/web/src/layouts/ListLayout.tsx', lines.join('\n')); s.w('apps/mobile/layouts/ListLayout.tsx', [...lines.slice(0, 5), 'const six = 6;'].join('\n')); }, /mobile: layout ListLayout is the web's design/],
  'layout missing on web': ['todo', (s) => rmSync(join(s.root, 'apps/web/src/layouts/ListLayout.tsx')), /web: layout ListLayout is missing/],
  'no playground example': ['todo', (s) => rmSync(join(s.root, 'src/playground/DataTable.json')), /DataTable: no playground example/],
  'desktop never opened': ['todo', (s) => rmSync(join(s.root, 'business/rendered/desktop.json')), /desktop: no run has opened/],
};
for (const [name, [kind, change, why]] of Object.entries(CODE)) test(`not DONE: ${name}`, () => {
  const s = site(); change(s); if (kind === 'wrong') s.seen(); s.r('track');
  const d = s.r('done'); assert.equal(d.code, 1); assert.match(d.out, why);
  assert.equal(s.r('check').code, kind === 'wrong' ? 1 : 0, 'commit stage');
  s.end();
});

test('not DONE: a page broken at one width, or code changed after the run', () => {
  const s = site();
  const right = { 360: true, 768: true, 1280: true };
  s.w('../results.json', { pages: { orders: { ...right, 360: false }, customer: right }, components: { DataTable: true, Loader: true }, journeys: WALKED });
  s.r('rendered', '--target', 'web', '--from', join(s.top, 'results.json'));
  assert.match(s.r('done').out, /web: page orders was not right at width 360/);
  s.seen(); s.r('track'); assert.equal(s.r('done').code, 0);
  s.w('apps/web/src/components/ui/Loader.tsx', 'export function Loader() { return 1; }\n');
  assert.match(s.r('done').out, /web: the code changed after its last run/);
  s.end();
});

test('the tracker says what the checks found, and an old or hand-made one is refused', () => {
  const s = site(); const file = join(s.root, 'business/tracker.md'); const text = () => readFileSync(file, 'utf8');
  assert.match(text(), /2 of 2 pages done/);
  assert.match(text(), /\| orders \| \/orders \| yes \| yes \| yes \| yes \| yes \| DataTable \| order \| orders\.md \|/);
  rmSync(join(s.root, 'src/pages/orders.json'));
  assert.match(s.r('check').out, /tracker is missing or out of date/);
  s.w('business/tracker.md', 'My notes\n\n' + text()); s.r('track');
  assert.match(text(), /^My notes/); assert.match(text(), /0 of 2 pages done/); assert.match(text(), /\| orders \| \/orders \| no \| no/);
  assert.equal(s.r('check').code, 0);
  s.w('business/tracker.md', text().replace('0 of 2', '2 of 2'));
  assert.equal(s.r('check').code, 1);
  s.end();
});

test('the library fingerprints in the engine are current', () => {
  const engine = readFileSync(ENGINE, 'utf8');
  for (const f of ['validation.ts', 'mock-api.ts', 'layout.ts', 'match.ts'])
    assert.ok(engine.includes(createHash('sha256').update(readFileSync(join(LIB, f), 'utf8').replace(/\r\n/g, '\n')).digest('hex')), f);
});

const load = (f) => import(pathToFileURL(f));
async function app(s, saved = null) {
  const V = await load(join(LIB, 'validation.ts')), { createMockApi } = await load(join(LIB, 'mock-api.ts')), { makeRenderer } = await load(join(LIB, 'layout.ts'));
  const entities = { customer: (await load(join(s.root, 'src/data/customer.ts'))).entity, order: (await load(join(s.root, 'src/data/order.ts'))).entity };
  let kept = saved;
  const api = createMockApi({ entities, validateRecord: V.validateRecord, runRules: V.runRules, load: () => kept, save: (x) => { kept = structuredClone(x); } });
  const h = (type, props) => ({ type, props });
  const make = (components) => makeRenderer({ h, pages: Object.values(pages), layouts: { ListLayout: 'ListLayout' }, components, api, matches: V.evalCondition });
  return { api, make, kept: () => kept };
}

test('mock API: rules, checks, links, saving', async () => {
  const s = site(); const { api, kept } = await app(s);
  let told = 0; api.subscribe(() => told++);
  const made = api.create('order', { customerId: 'c1', qty: 4 });
  assert.equal(made.ok, true); assert.equal(made.row.total, 40); assert.equal(told, 1);
  assert.equal(api.create('order', { customerId: 'c9', qty: 1 }).errors.customerId, 'customerId is not a known customer');
  assert.ok(api.update('order', 'o1', { qty: 0 }).errors.qty);
  assert.equal(api.get('order', 'o1').qty, 2, 'a refused change is not kept');
  assert.equal(api.remove('customer', 'c1').ok, false);
  assert.equal(api.remove('order', made.row.id).ok, true);
  assert.equal(api.update('order', 'o1', { qty: 5 }).row.total, 50);
  assert.equal((await app(s, kept())).api.get('order', 'o1').total, 50, 'kept for the next visit');
  s.end();
});

test('layout: one page file draws slots, rows and one record; an unknown name is an error', async () => {
  const s = site(); const { api, make } = await app(s);
  const { renderPage, renderBlock } = make({ DataTable: 'DataTable' });
  const list = renderPage('orders');
  assert.equal(list.type, 'ListLayout'); assert.deepEqual(list.props.slots.main[0].props.rows.map((r) => r.id), ['o1', 'o2']);
  assert.equal(renderPage('customer', { params: { id: 'c1' } }).props.slots.main[0].props.row.name, 'Asha');
  assert.equal(renderBlock({ component: 'DataTable', entity: 'order', where: { field: 'qty', op: 'gt', value: 1 } }).props.rows.length, 1);
  api.update('order', 'o2', { qty: 7 });
  assert.equal(renderPage('orders').props.slots.main[0].props.rows[1].total, 70, 'every page follows a change');
  assert.throws(() => make({}).renderPage('orders'), /no component "DataTable"/); assert.throws(() => renderPage('x'), /no page "x"/);
  s.end();
});

const GATES = {
  'validate.sh': ['bash', ['--version'], (f) => [f]],
  'validate.ps1': ['powershell', ['-NoProfile', '-Command', 'exit 0'], (f) => ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', f]],
};
for (const [file, [shell, probe, args]] of Object.entries(GATES)) {
  const skip = spawnSync(shell, probe).status !== 0 && `${shell} is not on this computer`;
  const gateOf = (s) => (env = {}) => { const x = spawnSync(shell, args(join(HERE, '..', file).replace(/\\/g, '/')), { cwd: s.root, encoding: 'utf8', env: { ...process.env, ...env } }); return { code: x.status, out: x.stdout + x.stderr }; };
  test(`${file}: a right site passes`, { skip }, () => {
    const s = site(); s.git(); assert.equal(s.v('set', '--target', 'all', '--status', 'in-verification').code, 0);
    const right = gateOf(s)();
    assert.equal(right.code, 0, right.out); assert.match(right.out, /PASS plan and code match/); assert.match(right.out, /PASS version record/);
    s.end();
  });
  test(`${file}: unfinished work may be committed, never handed over`, { skip }, () => {
    const s = site(), gate = gateOf(s);
    rmSync(join(s.root, 'src/pages/orders.json')); s.r('track');
    const part = gate(); assert.equal(part.code, 1); assert.match(part.out, /orders\.json is missing/); assert.match(part.out, /web 1\.0\.0: no status recorded/);
    assert.equal(gate({ GATE_STAGE: 'commit' }).code, 0);
    s.end();
  });
}
