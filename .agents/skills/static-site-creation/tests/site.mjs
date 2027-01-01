/** tests/site.mjs — a small site that is complete and right, for the tests to break. */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const ENGINE = join(HERE, '..', 'engines', 'contract.mjs');
export const LIB = join(HERE, '..', '..', 'lib');
export const WIDTHS = { web: [360, 768, 1280], mobile: [360, 768], desktop: [1024, 1440] };

export const customer = `import type { Entity } from '../lib/mock-api';
export interface Customer { id: string; name: string }
export const entity: Entity<Customer & Record<string, unknown>> = { name: 'customer', rows: [{ id: 'c1', name: 'Asha' }],
  spec: { id: { required: true }, name: { required: true } }, rules: [], relations: [] };\n`;
export const order = `import type { Entity } from '../lib/mock-api';
export interface Order { id: string; customerId: string; qty: number; total: number }
export const entity: Entity<Order & Record<string, unknown>> = { name: 'order',
  rows: [{ id: 'o1', customerId: 'c1', qty: 2, total: 20 }, { id: 'o2', customerId: 'c1', qty: 1, total: 10 }],
  spec: { id: { required: true }, customerId: { required: true }, qty: { type: 'number', min: 1 }, total: { type: 'number' } },
  rules: [{ id: 'ORDER-1', type: 'compute', field: 'total', formula: 'qty * 10', tests: [{ input: { qty: 3 }, expectPatch: { total: 30 } }] }],
  relations: [{ field: 'customerId', to: 'customer' }] };\n`;
export const pages = {
  orders: { id: 'orders', route: '/orders', layout: 'ListLayout', slots: { main: [{ component: 'DataTable', entity: 'order', fields: ['id', 'total'] }] } },
  customer: { id: 'customer', route: '/customers/:id', layout: 'ListLayout', slots: { main: [{ component: 'DataTable', entity: 'customer', param: 'id' }] } },
};
const contract = () => ({
  site: '.', business: '../business-docs',
  documents: [{ path: 'orders.md', learned: 'a total is quantity times ten' }],
  entities: {
    customer: { fields: ['id', 'name'], relations: [] },
    order: { fields: ['id', 'customerId', 'qty', 'total'], relations: [{ field: 'customerId', to: 'customer' }] },
  },
  components: { DataTable: { purpose: 'rows of any entity' }, Loader: { purpose: 'busy sign', kit: true } },
  layouts: { ListLayout: { slots: ['header', 'main'] } },
  pageCount: 2,
  pages: [
    { id: 'orders', route: '/orders', purpose: 'see orders', layout: 'ListLayout', components: ['DataTable'], entities: ['order'], from: ['orders.md'] },
    { id: 'customer', route: '/customers/:id', purpose: 'see one customer', layout: 'ListLayout', components: ['DataTable'], entities: ['customer'], from: ['orders.md'] },
  ],
  journeys: [
    { id: 'first-use', who: 'customer', from: ['orders.md'], steps: [
      { id: 'choose', page: 'orders', does: 'picks what to do', next: ['later', 'cancel/open'] },
      { id: 'later', page: 'orders', does: 'only looks', ends: 'the list shows' }] },
    { id: 'cancel', who: 'customer', from: ['orders.md'], steps: [{ id: 'open', page: 'customer', does: 'cancels', ends: 'it is cancelled' }] },
  ],
});
export const WALKED = { 'first-use': { choose: true, later: true }, cancel: { open: true } };

/** A complete, right site. `change` may edit the plan before it is approved. */
export function site(change = () => {}, approve = true) {
  const top = mkdtempSync(join(tmpdir(), 'contract-'));
  const root = join(top, 'site');
  const w = (rel, s) => { const p = join(root, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, typeof s === 'string' ? s : JSON.stringify(s)); };
  const r = (command, ...args) => { const x = spawnSync(process.execPath, [ENGINE, command, '--cwd', root, ...args], { encoding: 'utf8' }); return { code: x.status, out: x.stdout + x.stderr }; };
  const v = (command, ...args) => { const x = spawnSync(process.execPath, [join(HERE, '..', 'engines', 'version.mjs'), command, '--cwd', root, ...args], { encoding: 'utf8' }); return { code: x.status, out: x.stdout + x.stderr }; };
  /** Commits everything in the site, or in the folder named. */
  const git = (cwd = root) => { for (const a of [['init', '-q'], ['add', '-A'], ['commit', '-qm', 'x']]) spawnSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', '-c', 'commit.gpgsign=false', '-c', 'core.autocrlf=false', ...a], { cwd }); return spawnSync('git', ['rev-parse', 'HEAD'], { cwd, encoding: 'utf8' }).stdout.trim(); };
  const seen = () => {
    for (const [t, ws] of Object.entries(WIDTHS)) if (!skip.has(t)) {
      const at = Object.fromEntries(ws.map((x) => [x, true]));
      w('../results.json', { pages: { orders: at, customer: at }, components: { DataTable: true, Loader: true }, journeys: WALKED });
      assert.equal(r('rendered', '--target', t, '--from', join(top, 'results.json')).code, 0);
    }
  };
  const c = contract(), skip = new Set(); change(c);
  w('../business-docs/orders.md', 'total = qty * 10');
  w('business/intake.md', '# Intake');
  w('business/contract.json', c);
  for (const t of Object.keys(WIDTHS)) c.targets?.includes(t) === false && skip.add(t);
  w('package.json', { name: 'fixture', version: '1.0.0', private: true, workspaces: ['apps/*'] });
  w('tokens.css', ':root{}');
  w('src/config/platform.ts', `export const PLATFORM_CONFIG = { targets: [${Object.keys(WIDTHS).filter((t) => !skip.has(t)).map((t) => `'${t}'`)}] } as const;\n`);
  w('src/data/customer.ts', customer); w('src/data/order.ts', order);
  for (const f of ['validation.ts', 'mock-api.ts', 'layout.ts', 'match.ts']) { mkdirSync(join(root, 'src/lib'), { recursive: true }); copyFileSync(join(LIB, f), join(root, 'src/lib', f)); }
  for (const p of Object.values(pages)) w(`src/pages/${p.id}.json`, p);
  w('src/playground/DataTable.json', [{ name: 'orders', block: { component: 'DataTable', entity: 'order' } }]);
  w('src/playground/Loader.json', [{ name: 'busy', block: { component: 'Loader' } }]);
  for (const [t, base] of [['web', 'apps/web/src'], ['mobile', 'apps/mobile'], ...(skip.has('web') ? [['desktop', 'apps/desktop/src']] : [])]) if (!skip.has(t)) {
    for (const f of ['components/ui/DataTable', 'components/ui/Loader', 'layouts/ListLayout']) w(`${base}/${f}.tsx`, `export function ${f.split('/').pop()}() { return '${t}'; }\n`);   // each app draws its own
    w(`apps/${t}/tailwind.config.js`, 'module.exports = {};\n');
  }
  if (!skip.has('mobile')) for (const p of Object.keys(pages)) w(`apps/mobile/app/${p}.tsx`, `export default () => <Page id="${p}" />;\n`);
  if (!skip.has('desktop')) w('apps/desktop/electron/main.ts', 'export {};\n'); if (!skip.has('desktop')) w('apps/desktop/electron/preload.ts', 'export {};\n');
  for (const t of Object.keys(WIDTHS)) if (!skip.has(t)) w(`apps/${t}/package.json`, { name: t, version: '1.0.0', dependencies: t === 'mobile' ? { expo: '1' } : {}, scripts: { build: 'node -e 0', test: 'node -e 0' } });
  const planned = r('plan');
  if (approve && planned.code === 0) assert.equal(r('approve', '--by', 'user').code, 0);
  seen(); r('track');
  return { root, top, w, r, v, git, seen, planned, end: () => rmSync(top, { recursive: true, force: true }) };
}
