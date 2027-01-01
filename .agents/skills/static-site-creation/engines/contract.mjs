#!/usr/bin/env node
/**
 * engines/contract.mjs — the plan is data, and the code must match it.
 *
 * `business/contract.json` lists the documents read, the entities (ERD),
 * the reusable components, the layouts, every page and every journey. This engine refuses
 * a weak plan, refuses code before the user approves, and says PENDING
 * while anything on the list is missing, wrong or not seen working.
 *
 *   plan                 check the plan, write business/contract.md for the user
 *   approve --by <user>  record the user's yes for exactly this plan
 *   start                may code be written? needs the plan and the approval
 *   track                write the tracker: every page, entity and component, built and tested or not
 *   check                what exists must be right; what is left is only listed
 *   done                 everything exists, is right and was seen working
 *                        (--target web|mobile|desktop: of this app alone; desktop shows the web, so it needs both)
 *   rendered --target web|mobile|desktop --from <results.json>
 *                        record what the target's own run saw:
 *                        { "pages": {"<id>": {"360": true, "768": true}}, "components": {"<Name>": true},
 *                          "journeys": {"<id>": {"<step>": true}} }
 *                        one answer per screen width: web 360 768 1280, mobile 360 768, desktop 1024 1440;
 *                        journeys are walked at the narrowest of them
 *
 * Add --cwd <site root>. Exit 0 = OK, 1 = PENDING, 2 = wrong use. Node 22.18+.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { TARGETS, businessFiles, detect, layoutProblems, walk } from './platform.mjs';

const argv = process.argv.slice(2);
const CMD = argv[0];
const arg = (k, d) => { const i = argv.indexOf(k); return i > -1 ? argv[i + 1] : d; };
const ROOT = resolve(arg('--cwd', '.'));
// the shared libraries are copied, never edited (tests/contract.test.mjs keeps these current)
export const LIBS = {
  'validation.ts': '7303c9d729997c1fbfbd11ae5b8288b15533f18416feb9cdc57a1129ab304c2c',
  'mock-api.ts': '362c98f0698a0f409fb3938674d43f81171793e72495d1f28a14daf3b2711602',
  'layout.ts': '73efba553c64aa82a406a06e38fc25dac377fd3b913cb5a4073bf7312bd35034',
  'match.ts': 'e0b3380b20a441fad2a7a94b097119f2384f7cc5b2728c4b2441d08a77ed20d9',
};
// a page counts only when it was seen right at every one of these widths
const WIDTHS = { web: [360, 768, 1280], mobile: [360, 768], desktop: [1024, 1440] };
// React and Tailwind only; no second styling system, no other framework, no server, no database
const BANNED = /^(styled-components|@emotion\/.*|sass|node-sass|less|bootstrap|react-bootstrap|@mui\/.*|antd|@chakra-ui\/.*|jquery|vue|svelte|@angular\/.*|next|express|fastify|koa|@nestjs\/.*|pg|mysql2?|mongodb|mongoose|sqlite3|better-sqlite3|@prisma\/client|prisma|typeorm|sequelize|axios)$/;

const at = (...p) => join(ROOT, ...p);
const read = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const sha = (s) => createHash('sha256').update(s).digest('hex');
const list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/_/g, '-').toLowerCase();
const slash = (p) => p.replace(/\\/g, '/');

const bad = [];   // wrong: never acceptable
const todo = [];  // not there yet: acceptable while building
const notes = [];

if (!['plan', 'approve', 'start', 'track', 'check', 'done', 'rendered'].includes(CMD)) {
  console.error('usage: contract.mjs plan|approve|start|track|check|done|rendered [--cwd <site root>]');
  process.exit(2);
}
const FILE = at('business', 'contract.json');
if (!existsSync(FILE)) finish('no business/contract.json. Write the plan before any code.');
let C;
try { C = JSON.parse(read(FILE)); } catch (e) { finish(`business/contract.json is not valid JSON: ${e.message}`); }
for (const k of ['entities', 'components', 'layouts']) C[k] ??= {};
C.documents ??= []; C.pages ??= [];
// the apps the user asked for; a plan that names none builds all three
const PLAN = TARGETS.filter((t) => list(C.targets ?? TARGETS).includes(t));
const pageTargets = (p) => p.targets ?? PLAN;
const usedBy = (name) => C.pages.filter((p) => list(p.components).includes(name));
const { approved, ...plan } = C;
const planHash = sha(JSON.stringify(plan));

// ── the plan ──
function checkPlan() {
  if (!existsSync(at('business', 'intake.md'))) bad.push('no business/intake.md');
  if (!C.site) bad.push('no "site" folder in the contract');
  if (!PLAN.length || list(C.targets).some((t) => !TARGETS.includes(t))) bad.push('"targets" may hold web, mobile and desktop, at least one');
  if (!C.business) bad.push('no "business" folder in the contract: ask the user for it');
  else {
    const found = businessFiles(ROOT, C.business);
    if (!found) (['track', 'check', 'done'].includes(CMD) ? notes : bad).push(`business folder does not open: ${C.business}`);
    else {
      const { files } = found;
      const listed = new Map(C.documents.map((d) => [slash(d.path ?? ''), d]));
      if (!files.length) bad.push('the business folder holds no documents');
      for (const f of files) if (!listed.has(f)) bad.push(`document not read: ${f}`);
      for (const f of listed.keys()) if (!files.includes(f)) bad.push(`document listed but not in the business folder: ${f}`);
    }
    for (const d of C.documents) if (!d.learned?.trim()) bad.push(`document ${d.path}: say what was taken from it ("learned")`);
  }
  if (!Object.keys(C.entities).length) bad.push('no entities');
  if (!C.pages.length) bad.push('no pages');
  if (C.pageCount !== C.pages.length) bad.push(`pageCount says ${C.pageCount}, the list has ${C.pages.length}`);

  for (const [name, e] of Object.entries(C.entities)) {
    if (!list(e.fields).includes('id')) bad.push(`entity ${name}: no "id" field`);
    for (const r of list(e.relations)) {
      if (!C.entities[r.to]) bad.push(`entity ${name}: relation to unknown entity ${r.to}`);
      if (!list(e.fields).includes(r.field)) bad.push(`entity ${name}: relation field ${r.field} is not one of its fields`);
    }
    if (!C.pages.some((p) => list(p.entities).includes(name))) bad.push(`entity ${name}: no page uses it`);
  }
  for (const [name, c] of Object.entries(C.components)) {
    if (!/^[A-Z][A-Za-z0-9]*$/.test(name)) bad.push(`component ${name}: name it in PascalCase`);
    if (!c.purpose?.trim()) bad.push(`component ${name}: no purpose`);
    if (!c.kit && !usedBy(name).length) bad.push(`component ${name}: no page uses it (a part of other components: "kit": true)`);
  }
  for (const [name, l] of Object.entries(C.layouts)) {
    if (!list(l.slots).length) bad.push(`layout ${name}: no slots`);
    if (!C.pages.some((p) => p.layout === name)) bad.push(`layout ${name}: no page uses it`);
  }
  checkJourneys();
  const ids = new Set(), routes = new Set();
  for (const p of C.pages) {
    const n = `page ${p.id}`;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id ?? '')) bad.push(`${n}: id must be kebab-case`);
    if (ids.has(p.id)) bad.push(`${n}: listed twice`); ids.add(p.id);
    if (!p.route?.startsWith('/')) bad.push(`${n}: no route`);
    if (routes.has(p.route)) bad.push(`${n}: route ${p.route} is used twice`); routes.add(p.route);
    if (!p.purpose?.trim()) bad.push(`${n}: no business purpose`);
    if (!list(p.from).length) bad.push(`${n}: say which documents it comes from ("from")`);
    for (const d of list(p.from)) if (!C.documents.some((x) => slash(x.path ?? '') === slash(d))) bad.push(`${n}: "from" names a document that is not listed: ${d}`);
    if (!C.layouts[p.layout]) bad.push(`${n}: unknown layout ${p.layout}`);
    if (!list(p.components).length) bad.push(`${n}: no components`);
    for (const c of list(p.components)) if (!C.components[c]) bad.push(`${n}: unknown component ${c}`);
    for (const e of list(p.entities)) if (!C.entities[e]) bad.push(`${n}: unknown entity ${e}`);
    for (const t of pageTargets(p)) if (!TARGETS.includes(t)) bad.push(`${n}: unknown target ${t}`); else if (!PLAN.includes(t)) bad.push(`${n}: the plan does not build ${t}`);
    if (PLAN.some((t) => !pageTargets(p).includes(t)) && !p.targetsWhy?.trim()) bad.push(`${n}: not on every target of the plan, say why ("targetsWhy")`);
    if (!pageTargets(p).length) bad.push(`${n}: no targets`);
  }
}

/** The steps a step can lead to: its own journey's, or "journey/step". */
const stepsAfter = (j, s) => list(s.next).map((n) => (n.includes('/') ? n : `${j.id}/${n}`));
const journeysOn = (t) => list(C.journeys).filter((j) => list(j.steps).every((s) => { const p = C.pages.find((x) => x.id === s.page); return p && pageTargets(p).includes(t); }));
/** A journey is every step and every choice from its start to an end, and every screen of a prototype has its page. */
function checkJourneys() {
  if (!C.journeys) {
    // a plan the user approved before journeys existed stays valid until it changes
    if (approved?.plan === planHash && ['track', 'check', 'done'].includes(CMD)) notes.push('no journeys: this plan was approved before they were asked for. Add them with the next change of the plan');
    else bad.push('no journeys: list what each kind of person does, step by step ("journeys")');
    return;
  }
  if (!list(C.journeys).length) bad.push('no journeys: list what each kind of person does, step by step ("journeys")');
  for (const d of C.documents) {
    if (/\.html?$/i.test(d.path ?? '') && !d.screens) bad.push(`document ${d.path}: say which page shows each of its screens ("screens"; {} when it draws none)`);
    for (const [screen, page] of Object.entries(d.screens ?? {})) if (!C.pages.some((p) => p.id === page)) bad.push(`document ${d.path}: screen "${screen}" has no page (${page})`);
  }
  const all = new Map(), names = new Set();
  for (const j of list(C.journeys)) {
    if (names.has(j.id)) bad.push(`journey ${j.id}: listed twice`); names.add(j.id);
    for (const s of list(j.steps)) { if (all.has(`${j.id}/${s.id}`)) bad.push(`journey ${j.id}: step ${s.id} is listed twice`); all.set(`${j.id}/${s.id}`, { j, s }); }
  }
  for (const j of list(C.journeys)) {
    const n = `journey ${j.id}`, steps = list(j.steps);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(j.id ?? '')) bad.push(`${n}: id must be kebab-case`);
    if (!j.who?.trim()) bad.push(`${n}: say who does this ("who")`);
    if (!list(j.from).length) bad.push(`${n}: say which documents it comes from ("from")`);
    for (const d of list(j.from)) if (!C.documents.some((x) => slash(x.path ?? '') === slash(d))) bad.push(`${n}: "from" names a document that is not listed: ${d}`);
    if (!steps.length) { bad.push(`${n}: no steps`); continue; }
    if (!journeysOn('web').includes(j) && !journeysOn('mobile').includes(j) && !journeysOn('desktop').includes(j) && steps.every((s) => C.pages.some((p) => p.id === s.page))) bad.push(`${n}: no target shows all of its pages, so nobody can walk it`);
    for (const s of steps) {
      if (!C.pages.some((p) => p.id === s.page)) bad.push(`${n}: step ${s.id}: unknown page ${s.page}`);
      if (!s.does?.trim()) bad.push(`${n}: step ${s.id}: say what the person does there ("does")`);
      if (!list(s.next).length && !s.ends?.trim()) bad.push(`${n}: step ${s.id} leads nowhere: name the "next" steps, or say how it "ends"`);
      for (const x of stepsAfter(j, s)) if (!all.has(x)) bad.push(`${n}: step ${s.id} leads to unknown step ${x}`);
    }
    const follow = (from) => { const met = new Set(from); for (const k of met) if (all.has(k)) stepsAfter(all.get(k).j, all.get(k).s).forEach((x) => met.add(x)); return met; };
    // a step may also be reached from another journey
    const start = [`${j.id}/${steps[0].id}`, ...[...all.values()].filter((x) => x.j !== j).flatMap((x) => stepsAfter(x.j, x.s))];
    const met = follow(start);
    for (const s of steps) {
      if (!met.has(`${j.id}/${s.id}`)) bad.push(`${n}: no step leads to ${s.id}`);
      else if (![...follow([`${j.id}/${s.id}`])].some((k) => all.get(k)?.s.ends?.trim())) bad.push(`${n}: from step ${s.id} no end can be reached`);
    }
  }
}

/** What the user reads before saying yes. Written from the contract, so the two cannot differ. */
function planPage() {
  const o = ['# Plan', '', '<!-- written by engines/contract.mjs plan; change contract.json, not this file -->', ''];
  o.push(`- Site: ${C.site}`, `- Business: ${C.business}`, ...(C.targets ? [`- Apps: ${PLAN.map((t) => `apps/${t}`).join(', ')}`] : []), `- Documents read: ${C.documents.length}`,
    `- Pages: ${C.pages.length}`, `- Components: ${Object.keys(C.components).length}`,
    `- Layouts: ${Object.keys(C.layouts).length}`, `- Entities: ${Object.keys(C.entities).length}`, '');
  const table = (title, head, rows) => o.push(`## ${title}`, '', `| ${head.join(' | ')} |`, `|${head.map(() => '---|').join('')}`,
    ...rows.map((r) => `| ${r.map((c) => String(c ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ')).join(' | ')} |`), '');
  table('Pages', ['#', 'Page', 'Route', 'What it is for', 'Layout', 'Components', 'Entities', 'On', 'From'],
    C.pages.map((p, i) => [i + 1, p.id, p.route, p.purpose, p.layout, list(p.components).join(', '), list(p.entities).join(', '), pageTargets(p).join(', '), list(p.from).join(', ')]));
  if (C.journeys) table('Journeys', ['Journey', 'Who', 'Step', 'What they do', 'Page', 'Then'], C.journeys.flatMap((j) => list(j.steps).map((s) => [j.id, j.who, s.id, s.does, s.page, list(s.next).join(' or ') || `end: ${s.ends}`])));
  table('Components', ['Component', 'What it does', 'Used on'], Object.entries(C.components).map(([n, c]) => [n, c.purpose, c.kit ? 'inside other components' : `${usedBy(n).length} pages`]));
  table('Layouts', ['Layout', 'Slots', 'Used on'], Object.entries(C.layouts).map(([n, l]) => [n, list(l.slots).join(', '), `${C.pages.filter((p) => p.layout === n).length} pages`]));
  o.push('## Entities (ERD)', '', '```mermaid', 'erDiagram');
  for (const [n, e] of Object.entries(C.entities)) {
    o.push(`  ${n} {`, ...list(e.fields).map((f) => `    field ${f}`), '  }');
    for (const r of list(e.relations)) o.push(`  ${r.to} ||--o{ ${n} : ${r.field}`);
  }
  o.push('```', '');
  table('Documents', ['Document', 'What was taken from it'], C.documents.map((d) => [d.path, d.learned]));
  return o.join('\n');
}
const PAGE = at('business', 'contract.md');
function checkApproval() {
  if (!existsSync(PAGE) || read(PAGE) !== planPage()) bad.push('business/contract.md is out of date: run "plan"');
  if (!approved?.by || !approved?.on) bad.push('the user has not approved the plan');
  else if (approved.plan !== planHash) bad.push('the plan changed after the user approved it: ask again');
}

// ── the code ──
const seen = { web: new Set(), mobile: new Set(), desktop: new Set() };   // pages right at every width, on this code
const tried = { web: new Set(), mobile: new Set(), desktop: new Set() };  // components that worked in the playground
const walked = { web: new Set(), mobile: new Set(), desktop: new Set() }; // journeys with every step walked
const rowCount = {};
const det = detect(ROOT);
const appDir = (t) => det.dirFor(t);
const webShown = PLAN.includes('web');   // desktop shows the web build; without a web app it draws its own
const appUi = PLAN.filter((t) => t !== 'desktop' || !webShown);
const uiFiles = (t, kind) => [...walk(at(appDir(t), 'src', kind)), ...walk(at(appDir(t), kind))].filter((f) => /\.tsx$/.test(f));
const componentsOn = (t) => Object.entries(C.components).filter(([n, c]) => c.kit || usedBy(n).some((p) =>
  pageTargets(p).includes(t) || (t === 'web' && pageTargets(p).includes('desktop')))).map(([n]) => n);
const pagesOn = (t) => C.pages.filter((p) => pageTargets(p).includes(t) || (t === 'web' && pageTargets(p).includes('desktop')));
/** Four of five lines the same as the web's, comments and imports aside: a copy, also after small edits. */
function copied(phone, web) {
  const lines = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter((l) => l.length > 3 && !/^(import |\/\/)/.test(l));
  const mine = lines(phone), theirs = new Set(lines(web));
  return mine.length > 0 && mine.filter((l) => theirs.has(l)).length >= mine.length * 0.8;
}
/** Changes whenever the code a target runs changes, so an old run cannot count. */
function source(t) {
  const h = createHash('sha256');
  const dirs = ['src', ...(t === 'desktop' ? [appDir('web')] : []), appDir(t)];
  for (const d of dirs) for (const f of walk(at(d))) {
    if (!/\.(tsx?|jsx?|mjs|cjs|json|css|html)$/.test(f) || /package-lock\.json$/.test(f)) continue;
    h.update(slash(relative(ROOT, f))).update(read(f));
  }
  return h.digest('hex');
}

async function checkCode() {
  bad.push(...layoutProblems(ROOT, det, PLAN));
  for (const t of PLAN) if (!det.targets.includes(t)) todo.push(`target ${t} is missing`);
  for (const f of [at('package.json'), ...TARGETS.map((t) => at(appDir(t), 'package.json'))]) {
    if (!existsSync(f)) continue;
    const pkg = JSON.parse(read(f));
    for (const n of Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })) if (BANNED.test(n)) bad.push(`${slash(relative(ROOT, f))}: ${n} is not allowed (React and Tailwind only, no server, no database)`);
  }

  let V = null;
  for (const [f, hash] of Object.entries(LIBS)) {
    const p = at('src', 'lib', f);
    if (!existsSync(p)) todo.push(`src/lib/${f} is missing: copy it from the skill's lib/`);
    else if (sha(read(p)) !== hash) bad.push(`src/lib/${f} was changed: copy the skill's file again`);
    else if (f === 'validation.ts') V = await import(pathToFileURL(p));
  }

  // entities: real rows that pass their own checks, rules and links
  const live = {};
  for (const [name, e] of Object.entries(C.entities)) {
    const f = [name, kebab(name)].map((n) => at('src', 'data', `${n}.ts`)).find(existsSync);
    if (!f) { todo.push(`entity ${name}: src/data/${name}.ts is missing`); continue; }
    if (!/export (interface|type) /.test(read(f))) bad.push(`entity ${name}: no exported type`);
    let m;
    try { m = (await import(pathToFileURL(f))).entity; }
    catch (err) { bad.push(`entity ${name}: the file does not load on its own (use only "import type"): ${err.message.split('\n')[0]}`); continue; }
    if (!m || m.name !== name) { bad.push(`entity ${name}: must export "entity" with name "${name}"`); continue; }
    live[name] = m; rowCount[name] = list(m.rows).length;
    if (!m.rows?.length) bad.push(`entity ${name}: no sample rows`);
    const fields = Object.keys(m.spec ?? {});
    for (const x of list(e.fields)) if (!fields.includes(x)) bad.push(`entity ${name}: field ${x} has no spec`);
    for (const x of fields) if (!list(e.fields).includes(x)) bad.push(`entity ${name}: field ${x} is not in the contract`);
    const rel = (rs) => list(rs).map((r) => `${r.field}>${r.to}`).sort().join();
    if (rel(m.relations) !== rel(e.relations)) bad.push(`entity ${name}: relations differ from the contract`);
    if (!Array.isArray(m.rules)) bad.push(`entity ${name}: no rules list`);
    if (new Set(list(m.rows).map((r) => r.id)).size !== list(m.rows).length) bad.push(`entity ${name}: two rows share an id`);
    for (const r of list(m.rows)) for (const x of Object.keys(r)) if (!fields.includes(x)) { bad.push(`entity ${name}: row ${r.id} has unknown field ${x}`); break; }
    if (V) {
      for (const r of list(m.rows)) for (const [x, why] of Object.entries(V.validateRecord(r, m.spec ?? {}))) bad.push(`entity ${name}: row ${r.id}: ${x}: ${why}`);
      for (const r of list(m.rules)) if (!r.tests?.length) bad.push(`entity ${name}: rule ${r.id} has no test`);
      for (const r of V.runRuleTests(list(m.rules))) if (!r.passed) bad.push(`entity ${name}: rule test ${r.id} fails`);
    }
  }
  for (const [name, m] of Object.entries(live)) for (const { field, to } of list(m.relations)) {
    if (!live[to]) continue;
    const ids = new Set(live[to].rows.map((r) => r.id));
    for (const r of m.rows) for (const id of list(r[field])) if (id !== '' && !ids.has(id)) bad.push(`entity ${name}: row ${r.id}: ${field} "${id}" is not a ${to}`);
  }

  // page and playground data
  const json = (p, what) => { try { return JSON.parse(read(p)); } catch { bad.push(`${what}: not valid JSON`); return null; } };
  const conditionFields = (c) => (c ? [...(c.field && !c.field.startsWith('ctx.') ? [c.field.split('.')[0]] : []),
    ...[...list(c.all), ...list(c.any), ...list(c.not)].flatMap(conditionFields)] : []);
  const checkBlock = (b, where) => {
    if (!C.components[b.component]) bad.push(`${where}: unknown component ${b.component}`);
    if (b.entity && !C.entities[b.entity]) bad.push(`${where}: unknown entity ${b.entity}`);
    else for (const x of [...list(b.fields), ...conditionFields(b.where)]) if (!list(C.entities[b.entity]?.fields).includes(x)) bad.push(`${where}: ${b.component} asks for unknown field ${b.entity ?? '(no entity)'}.${x}`);
  };
  const same = (a, b) => [...new Set(a)].sort().join() === [...new Set(b)].sort().join();
  for (const p of C.pages) {
    const f = at('src', 'pages', `${p.id}.json`);
    if (!existsSync(f)) { todo.push(`page ${p.id}: src/pages/${p.id}.json is missing`); continue; }
    const d = json(f, `page ${p.id}`); if (!d) continue;
    for (const k of ['id', 'route', 'layout']) if (d[k] !== p[k]) bad.push(`page ${p.id}: ${k} differs from the contract`);
    for (const s of Object.keys(d.slots ?? {})) if (!list(C.layouts[p.layout]?.slots).includes(s)) bad.push(`page ${p.id}: layout ${p.layout} has no slot ${s}`);
    const blocks = Object.values(d.slots ?? {}).flat();
    blocks.forEach((b) => checkBlock(b, `page ${p.id}`));
    if (!same(blocks.map((b) => b.component), list(p.components))) bad.push(`page ${p.id}: components differ from the contract`);
    if (!same(blocks.map((b) => b.entity).filter(Boolean), list(p.entities))) bad.push(`page ${p.id}: entities differ from the contract`);
  }
  for (const f of walk(at('src', 'pages'))) if (f.endsWith('.json') && !C.pages.some((p) => `${p.id}.json` === basename(f))) bad.push(`src/pages/${basename(f)} is not in the contract`);
  for (const n of Object.keys(C.components)) {
    const f = at('src', 'playground', `${n}.json`);
    if (!existsSync(f)) { todo.push(`component ${n}: no playground example (src/playground/${n}.json)`); continue; }
    const d = json(f, `playground ${n}`); if (!d) continue;
    if (!list(d).length) bad.push(`playground ${n}: no examples`);
    for (const x of list(d)) {
      if (x.block?.component !== n) bad.push(`playground ${n}: an example shows another component`);
      else checkBlock(x.block, `playground ${n}`);
    }
  }

  // each app: the components and layouts on the list, nothing else, and no page written by hand
  for (const t of appUi) {
    if (!det.targets.includes(t)) continue;
    for (const [kind, names, all] of [['components', componentsOn(t), Object.keys(C.components)],
      ['layouts', [...new Set(pagesOn(t).map((p) => p.layout))], Object.keys(C.layouts)]]) {
      const files = uiFiles(t, kind), byName = {};
      for (const f of files) (byName[basename(f, '.tsx')] ??= []).push(f);
      for (const n of names) if (!byName[n]) todo.push(`${t}: ${kind.slice(0, -1)} ${n} is missing`);
      for (const [n, fs] of Object.entries(byName)) {
        if (fs.length > 1) bad.push(`${t}: ${n} is built ${fs.length} times`);
        if (/^[A-Z]/.test(n) && !['Page', 'Playground'].includes(n) && !all.includes(n)) bad.push(`${t}: ${kind.slice(0, -1)} ${n} is not in the contract`);
        for (const f of fs) if (/from ['"][^'"]*\/data\//.test(read(f)) && !/^import type/m.test(read(f).match(/^.*\/data\/.*$/m)?.[0] ?? '')) bad.push(`${t}: ${n} reads data directly: it must come from the page`);
      }
    }
    const routes = [...walk(at(appDir(t), 'src', 'pages')), ...(t === 'mobile' ? walk(at(appDir(t), 'app')) : [])].filter((f) => /\.[jt]sx$/.test(f) && !/_layout\.[jt]sx$/.test(f));
    for (const f of routes) {
      const tags = [...read(f).matchAll(/(?<![\w)\]])<([A-Za-z][\w.]*)/g)].map((m) => m[1]).filter((x) => !['Page', 'Playground'].includes(x));
      if (tags.length) bad.push(`${t}: ${slash(relative(ROOT, f))} is written by hand (<${tags[0]}>): a route file holds only <Page id="…"/>`);
    }
    if (t === 'mobile') {
      const all = routes.map(read).join('\n');
      for (const p of pagesOn(t)) if (!new RegExp(`<Page[^>]*\\bid=["'{\`]+${p.id}["'}\`]`).test(all)) todo.push(`mobile: no route file shows page ${p.id}`);
    }
  }

  // the phone has its own design: a component or layout taken over from the web is not built yet
  if (['web', 'mobile'].every((t) => det.targets.includes(t))) for (const kind of ['components', 'layouts']) {
    const web = new Map(uiFiles('web', kind).map((f) => [basename(f), f]));
    for (const f of uiFiles('mobile', kind)) if (web.has(basename(f)) && copied(read(f), read(web.get(basename(f))))) todo.push(`mobile: ${kind.slice(0, -1)} ${basename(f, '.tsx')} is the web's design: draw it for the phone`);
  }

  // seen working, on this exact code
  for (const t of PLAN) {
    const f = at('business', 'rendered', `${t}.json`);
    if (!existsSync(f)) { todo.push(`${t}: no run has opened its pages yet`); continue; }
    const r = json(f, `rendered ${t}`); if (!r) continue;
    if (r.source !== source(t)) { todo.push(`${t}: the code changed after its last run`); continue; }
    for (const p of C.pages.filter((x) => pageTargets(x).includes(t))) {
      const wrong = WIDTHS[t].filter((w) => r.pages?.[p.id]?.[w] !== true);
      wrong.forEach((w) => todo.push(`${t}: page ${p.id} was not right at width ${w}`));
      if (!wrong.length) seen[t].add(p.id);
    }
    for (const c of componentsOn(t === 'desktop' && webShown ? 'web' : t)) if (r.components?.[c] === true) tried[t].add(c); else todo.push(`${t}: component ${c} did not work in the playground`);
    for (const j of journeysOn(t)) {
      const missed = j.steps.filter((s) => r.journeys?.[j.id]?.[s.id] !== true);
      missed.forEach((s) => todo.push(`${t}: journey ${j.id}: step ${s.id} was not walked`));
      if (!missed.length) walked[t].add(j.id);
    }
  }
}

// ── the tracker: written from the checks above, never by hand ──
const MARK = '<!-- tracker: everything below is written by engines/contract.mjs track -->';
const TRACKER = resolve(ROOT, C.tracker ?? join('business', 'tracker.md'));
function trackerPage() {
  const open = [...bad, ...todo];
  const clean = (what, name) => !open.some((x) => new RegExp(`(^|: |\\b)${what} ${name}[: ]`).test(x) && !/ was not right at width | did not work in the playground/.test(x));
  const yes = (x) => (x ? 'yes' : 'no');
  const pageDone = (p) => clean('page', p.id) && pageTargets(p).every((t) => seen[t].has(p.id));
  const on = (p, t) => (pageTargets(p).includes(t) ? yes(seen[t].has(p.id)) : 'not planned');
  const compDone = (n) => clean('component', n) && clean('playground', n) && appUi.every((t) => !componentsOn(t).includes(n) || tried[t].has(n));
  const names = Object.keys(C.components), ents = Object.keys(C.entities);
  const row = (r) => `| ${r.map((c) => String(c ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ')).join(' | ')} |`;
  const table = (title, head, rows) => [`## ${title}`, '', row(head), `|${head.map(() => '---|').join('')}`, ...rows.map(row), ''];
  return [MARK, '',
    `**${C.pages.filter(pageDone).length} of ${C.pages.length} pages done**, ${names.filter(compDone).length} of ${names.length} components, ${ents.filter((e) => clean('entity', e)).length} of ${ents.length} entities. Plan approved: ${approved?.plan === planHash ? `yes, ${approved.on}` : 'no'}.`, '',
    'Built = the code exists and matches the plan. Tested = seen right at every width, on the code as it is now.', '',
    ...table('Pages', ['Page', 'Route', 'Built', 'Tested web', 'Tested mobile', 'Tested desktop', 'Done', 'Components', 'Entities', 'From'],
      C.pages.map((p) => [p.id, p.route, yes(clean('page', p.id)), on(p, 'web'), on(p, 'mobile'), on(p, 'desktop'), yes(pageDone(p)), list(p.components).join(', '), list(p.entities).join(', '), list(p.from).join(', ')])),
    ...(C.journeys ? table('Journeys', ['Journey', 'Who', 'Steps', 'Walked web', 'Walked mobile', 'Walked desktop'], C.journeys.map((j) => [j.id, j.who, list(j.steps).length, ...TARGETS.map((t) => (journeysOn(t).includes(j) ? yes(walked[t].has(j.id)) : 'not planned'))])) : []),
    ...table('Components', ['Component', 'Built', 'Tested', 'Used on'], names.map((n) => [n, yes(clean('component', n)), yes(compDone(n)), C.components[n].kit ? 'inside other components' : usedBy(n).map((p) => p.id).join(', ')])),
    ...table('Entities', ['Entity', 'Right', 'Sample rows', 'Links to', 'Used on'], ents.map((n) => [n, yes(clean('entity', n)), rowCount[n] ?? 0, list(C.entities[n].relations).map((r) => r.to).join(', '), C.pages.filter((p) => list(p.entities).includes(n)).map((p) => p.id).join(', ')])),
  ].join('\n');
}
function writeTracker() {
  const old = existsSync(TRACKER) ? read(TRACKER) : '# Tracker\n\n';
  const top = old.includes(MARK) ? old.slice(0, old.indexOf(MARK)) : `${old.trimEnd()}\n\n`;
  mkdirSync(resolve(TRACKER, '..'), { recursive: true });
  writeFileSync(TRACKER, top + trackerPage());
}
function checkTracker() {
  const now = trackerPage();   // before this check adds its own line
  const text = existsSync(TRACKER) ? read(TRACKER) : '';
  if (!text.includes(MARK) || text.slice(text.indexOf(MARK)).trimEnd() !== now.trimEnd()) bad.push('the tracker is missing or out of date: run "track"');
}

function finish(fatal) {
  if (fatal) bad.push(fatal);
  const only = arg('--target');
  if (only) {   // what another app still lacks does not hold this one up
    const others = TARGETS.filter((t) => t !== only && !(only === 'desktop' && t === 'web')).join('|');
    todo.splice(0, todo.length, ...todo.filter((x) => !new RegExp(`^(target )?(${others})(:| is missing)`).test(x)));
  }
  const open = CMD === 'check' ? bad : [...bad, ...todo];
  notes.forEach((n) => console.log(`NOTE ${n}`));
  bad.forEach((b) => console.log(`WRONG ${b}`));
  todo.forEach((x) => console.log(`TO DO ${x}`));
  if (open.length) console.log(`PENDING: ${bad.length} wrong, ${todo.length} to do`);
  else if (CMD === 'done') console.log(`DONE${only ? ` (${only})` : ''}: ${C.pages.length} pages, ${Object.keys(C.components).length} components, ${Object.keys(C.entities).length} entities, all working`);
  else console.log(`OK: ${C.pages.length} pages planned${todo.length ? `, ${todo.length} things to do` : ''}`);
  process.exit(open.length ? 1 : 0);
}

if (CMD === 'rendered') {
  const t = arg('--target'), from = arg('--from');
  if (!PLAN.includes(t) || !from) { console.error('usage: contract.mjs rendered --target web|mobile|desktop --from <results.json>'); process.exit(2); }
  const { pages = {}, components = {}, journeys = {} } = JSON.parse(read(resolve(from)));
  mkdirSync(at('business', 'rendered'), { recursive: true });
  writeFileSync(at('business', 'rendered', `${t}.json`), JSON.stringify({ source: source(t), pages, components, ...(C.journeys ? { journeys } : {}) }, null, 2) + '\n');
  console.log(`recorded ${t}: ${Object.keys(pages).length} pages, ${Object.keys(components).length} components`);
  process.exit(0);
}
checkPlan();
if (CMD === 'plan' && !bad.length) writeFileSync(PAGE, planPage());
if (CMD === 'approve') {
  if (!arg('--by')) { console.error('approve needs --by <the user who said yes>'); process.exit(2); }
  if (!existsSync(PAGE) || read(PAGE) !== planPage()) bad.push('business/contract.md is out of date: run "plan" and show it to the user first');
  if (!bad.length) writeFileSync(FILE, JSON.stringify({ ...plan, approved: { by: arg('--by'), on: new Date().toISOString().slice(0, 10), plan: planHash } }, null, 2) + '\n');
}
if (['start', 'track', 'check', 'done'].includes(CMD)) checkApproval();
if (['track', 'check', 'done'].includes(CMD)) await checkCode();
if (CMD === 'track') { writeTracker(); console.log(`tracker: ${slash(relative(ROOT, TRACKER))}`); process.exit(0); }
if (['check', 'done'].includes(CMD)) checkTracker();
finish();
