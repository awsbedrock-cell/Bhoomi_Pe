#!/usr/bin/env node
/**
 * engines/version.mjs — which version of each app is how far, on which commits.
 *
 * Writes business/versions.json and, for people, business/versions.md: for every
 * version and each of web, mobile and desktop the status, the commit of the site,
 * the commit of the business documents, the version of this skill and the date.
 *
 *   set --target web|mobile|desktop|all --status planned|in-progress|in-verification|done|blocked
 *       [--version X] [--note "..."] [--shared "<why, as the user agreed>"]
 *                 "done" first runs the whole gate for that app; "blocked" needs a note.
 *                 X is the version in package.json unless given.
 *   show          the record
 *   changed [--target T]
 *                 what differs from the last version that was done: documents and code.
 *                 This is where "update from last" starts.
 *   check [--final]
 *                 WRONG when an app called done has changed since, or when work on one app
 *                 touched another one or the shared src/. --final also wants a record for every app.
 *
 * Add --cwd <site root>. Exit 0 = OK, 1 = PENDING, 2 = wrong use.
 */
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TARGETS, businessFiles, changedSince, detect, gitBaseline } from './platform.mjs';

const STATUSES = ['planned', 'in-progress', 'in-verification', 'done', 'blocked'];
const argv = process.argv.slice(2);
const arg = (k, d = null) => { const i = argv.indexOf(k); return i > -1 ? argv[i + 1] ?? d : d; };
const ROOT = resolve(arg('--cwd', '.'));
const HERE = dirname(fileURLToPath(import.meta.url));
const at = (...p) => join(ROOT, ...p);
const json = (p, d) => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : d);
const use = (m) => { console.error(m); process.exit(2); };
const no = (m) => { console.log(`PENDING ${m}`); process.exit(1); };

const FILE = at('business', 'versions.json'), PAGE = at('business', 'versions.md');
const plan = json(at('business', 'contract.json'), {});
const det = detect(ROOT);
const APPS = TARGETS.filter((t) => (plan.targets ?? (plan.pages ? TARGETS : det.targets)).includes(t));
const book = json(FILE, { versions: [], documents: {} });
const VERSION = arg('--version', json(at('package.json'), {}).version);
const entry = (v) => book.versions.find((x) => x.version === v);

const git = (cwd, ...args) => { const r = spawnSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 1 << 28 }); return r.status === 0 ? r.stdout.trim() : null; };
const lines = (s) => (s ? s.split('\n').filter(Boolean) : []);
/** The folders an app is made of: a desktop app shows the web build. */
const own = (t) => [det.dirFor(t), ...(t === 'desktop' && APPS.includes('web') ? [det.dirFor('web')] : [])].map((d) => d.replace(/\\/g, '/'));
const SHARED = ['src', 'tokens.css'];
const exist = (paths) => paths.filter((p) => existsSync(at(p)));
const under = (f, d) => f === d || f.startsWith(`${d}/`);
/** Files that differ from a commit, saved or not. null: this copy of the repo does not hold that commit. */
function since(commit, paths) {
  if (!commit || git(ROOT, 'cat-file', '-e', `${commit}^{commit}`) === null) return null;
  return [...new Set([...lines(git(ROOT, 'diff', '--name-only', '--relative', commit, '--', ...paths)),
    ...lines(git(ROOT, 'ls-files', '--others', '--exclude-standard', '--', ...paths))])];
}
function business() {
  const found = plan.business && businessFiles(ROOT, plan.business);
  if (!found) return { commit: null, documents: {} };
  const where = ['--', found.only ?? '.'];
  const commit = git(found.dir, 'log', '-1', '--format=%H', ...where) || null;
  const open = commit && git(found.dir, 'status', '--porcelain', ...where);
  const documents = Object.fromEntries(found.files.map((f) => [f, createHash('sha256').update(readFileSync(join(found.dir, f))).digest('hex').slice(0, 16)]));
  return { commit: commit && (open ? `${commit}+uncommitted` : commit), documents };
}
/** VERSION beside the skill; a site that only copied the gate has it in validate.sh. */
function skillVersion() {
  const v = join(HERE, '..', 'VERSION'), gate = join(HERE, '..', 'validate.sh');
  if (existsSync(v)) return readFileSync(v, 'utf8').trim();
  return existsSync(gate) ? readFileSync(gate, 'utf8').match(/GATE_VERSION="([^"]+)"/)?.[1] ?? 'unknown' : 'unknown';
}
const short = (c) => (c ? c.replace(/^([0-9a-f]{12})[0-9a-f]+/, '$1') : 'none');
function page() {
  const cell = (s) => String(s ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ');
  return ['# Versions', '', '<!-- written by engines/version.mjs; never by hand -->', '',
    '| Version | App | Status | Site commit | Business commit | Skill | Date | Note |', '|---|---|---|---|---|---|---|---|',
    ...[...book.versions].reverse().flatMap((v) => TARGETS.filter((t) => v.apps[t]).map((t) => { const a = v.apps[t];
      return `| ${[v.version, t, a.status.replace('-', ' '), short(a.siteCommit), short(a.businessCommit), a.skill, a.on, a.note].map(cell).join(' | ')} |`; })), ''].join('\n');
}
function save() {
  mkdirSync(dirname(FILE), { recursive: true });
  writeFileSync(FILE, JSON.stringify(book, null, 2) + '\n'); writeFileSync(PAGE, page());
}

/** What is wrong with the record as it stands, for the version being worked on. */
function problems() {
  const bad = [], notes = [], v = entry(VERSION);
  if (!v) return { bad, notes };
  const working = APPS.filter((t) => v.apps[t] && v.apps[t].status !== 'planned');
  for (const t of working) {
    const a = v.apps[t];
    if (!STATUSES.includes(a.status)) bad.push(`${t} ${VERSION}: unknown status ${a.status}`);
    if (a.status === 'done') {
      const files = since(a.siteCommit, exist([...SHARED, ...own(t)]));
      if (files === null) notes.push(`${t} ${VERSION}: commit ${short(a.siteCommit)} is not in this copy of the repo, so it was not compared`);
      else if (files.length) bad.push(`${t} ${VERSION} is called done, but ${files.length} file(s) changed since, first ${files[0]}: raise the version in package.json, or set it back to in-progress`);
    } else if (a.baseline?.commit) {
      // an app that was already there and is not part of this work stays as it is; then so does what it shares
      const resting = APPS.filter((x) => !working.includes(x) && git(ROOT, 'cat-file', '-e', `${a.baseline.commit}:./${own(x)[0]}/package.json`) !== null);
      if (!resting.length) continue;
      const files = changedSince(ROOT, a.baseline);
      for (const x of resting) { const f = files.find((y) => under(y, own(x)[0])); if (f) bad.push(`work on ${t} changed ${x}: ${f}. Undo it, or set ${x} to in-progress if the user asked for it`); }
      const f = files.find((y) => SHARED.some((d) => under(y, d)));
      if (f && !v.shared) bad.push(`work on ${t} changed what all apps share: ${f}. Ask the user, then set --shared "<why>", and test every app again`);
    }
  }
  return { bad: [...new Set(bad)], notes };
}

switch (argv[0]) {
  case 'set': {
    const t = arg('--target'), status = arg('--status'), note = arg('--note'), shared = arg('--shared');
    const on = t === 'all' ? APPS : [t];
    if (!STATUSES.includes(status) || !t) use(`usage: version.mjs set --target web|mobile|desktop|all --status ${STATUSES.join('|')} [--note ".."] [--shared ".."]`);
    if (!on.every((x) => APPS.includes(x))) use(`${t} is not in the plan (${APPS.join(', ')})`);
    if (!VERSION) use('no version: put one in package.json');
    if (status === 'blocked' && !note) use('blocked needs --note: what is it waiting for?');
    const head = git(ROOT, 'rev-parse', 'HEAD');
    if (status === 'done') {
      if (!head) no('the site has no commit yet: commit it, then set it to done');
      const open = lines(git(ROOT, 'status', '--porcelain', '--', '.')).filter((l) => !/business\/versions\.(json|md)"?$/.test(l));
      if (open.length) no(`not committed yet, so no commit holds this version: ${open.slice(0, 5).map((l) => l.trim().replace(/^\S+\s+/, '')).join(', ')}`);
      const { bad } = problems();
      if (bad.length) no(bad.join('\n'));
      for (const x of on) {
        const env = { ...process.env, GATE_ONLY: x, GATE_RECORD: 'skip' }; delete env.GATE_STAGE;
        const ps = process.platform === 'win32', gate = join(HERE, '..', ps ? 'validate.ps1' : 'validate.sh');
        const r = ps ? spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', gate], { cwd: ROOT, encoding: 'utf8', env })
          : spawnSync('bash', [gate], { cwd: ROOT, encoding: 'utf8', env });
        if (r.status !== 0) { console.log(((r.stdout ?? '') + (r.stderr ?? '')).trim()); no(`${x} ${VERSION} is not done: the gate found the above`); }
      }
    }
    const b = business(), v = entry(VERSION) ?? (book.versions.push({ version: VERSION, apps: {} }), book.versions.at(-1));
    if (shared) v.shared = shared;
    for (const x of on) {
      const old = v.apps[x];
      const baseline = ['planned', 'done'].includes(status) ? null : old?.baseline ?? gitBaseline(ROOT);
      v.apps[x] = { status, siteCommit: head, businessCommit: b.commit, skill: skillVersion(), on: new Date().toISOString().slice(0, 10), ...(note ? { note } : {}), ...(baseline ? { baseline } : {}) };
      if (status === 'done') book.documents[x] = b.documents;
    }
    save();
    console.log(`${VERSION}: ${on.join(', ')} ${status.replace('-', ' ')} | site ${short(head)} | business ${short(b.commit)}`);
    break;
  }
  case 'show': console.log(book.versions.length ? page() : 'no version recorded yet'); break;
  case 'changed': {
    const t = arg('--target'), now = business().documents;
    if (t && !APPS.includes(t)) use(`${t} is not in the plan (${APPS.join(', ')})`);
    for (const x of t ? [t] : APPS) {
      const last = [...book.versions].reverse().find((v) => v.apps[x]?.status === 'done');
      if (!last) { console.log(`${x}: no version is recorded as done: compare the whole site with every document`); continue; }
      const old = book.documents[x] ?? {}, say = (word, fs) => fs.forEach((f) => console.log(`  ${word} document: ${f}`));
      console.log(`${x}: since ${last.version} (${last.apps[x].on}, site ${short(last.apps[x].siteCommit)}, business ${short(last.apps[x].businessCommit)})`);
      say('new', Object.keys(now).filter((f) => !old[f]));
      say('changed', Object.keys(now).filter((f) => old[f] && old[f] !== now[f]));
      say('removed', Object.keys(old).filter((f) => !now[f]));
      if (JSON.stringify(Object.entries(old).sort()) === JSON.stringify(Object.entries(now).sort())) console.log('  the documents are the same');
      const code = since(last.apps[x].siteCommit, exist([...SHARED, ...own(x)]));
      console.log(code === null ? '  the code could not be compared: that commit is not in this copy of the repo' : `  ${code.length} code file(s) changed`);
    }
    break;
  }
  case 'check': {
    const { bad, notes } = problems(), only = process.env.GATE_ONLY;
    if (argv.includes('--final')) for (const t of APPS) if ((!only || only === t) && !entry(VERSION)?.apps[t]) bad.push(`${t} ${VERSION}: no status recorded: run version.mjs set --target ${t} --status in-verification`);
    notes.forEach((n) => console.log(`NOTE ${n}`)); bad.forEach((b) => console.log(`WRONG ${b}`));
    const v = entry(VERSION);
    console.log(bad.length ? `PENDING: ${bad.length} wrong` : `OK: ${v ? `${VERSION}: ${APPS.map((t) => `${t} ${v.apps[t]?.status.replace('-', ' ') ?? 'not recorded'}`).join(', ')}` : 'no status recorded yet for this version'}`);
    process.exit(bad.length ? 1 : 0);
  }
  default: use('usage: version.mjs set|show|changed|check [--cwd <site root>]');
}
