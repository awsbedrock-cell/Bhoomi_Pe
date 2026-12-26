#!/usr/bin/env node
/**
 * engines/tasks.mjs — two-agent task protocol (file-ledger) +
 * strict platform-isolation enforcement.
 *
 * Durable handoff between Claude (analysis) and Devin
 * (implementation) with no direct messaging needed: tasks are JSON
 * files under <repo>/tasks/{pending,active,review,done,blocked}/,
 * audited by an append-only tasks/LEDGER.jsonl.
 *
 *   create  --project P --request "..." --category web|mobile|desktop|shared|infra
 *           [--platforms a,b] [--deps m,n] [--assignee devin] [--owns 'p1,p2']
 *           [--acceptance "..."] [--tests "..."] [--context "..."]
 *           (pre-implementation report: impact.mjs plan --category C)
 *   list    [--status S]
 *   show    <id>
 *   claim   <id> --agent <name>     refuses on ownedFiles conflicts; records git baseline
 *   update  <id> [--blocker "..."]
 *   complete <id> --agent <name> --files a,b [--commit sha] [--evidence "..."]
 *            refuses when the diff since baseline violates the claimed scope
 *   review  <id> --by <agent> (--approve|--reject) [--note "..."]
 *   block   <id> --reason "..."
 *   diff-check [--task <id>]        task changes since baseline vs claimed scope
 *   verify  <id> [--fast]           scope + protected-integrity + affected tests/builds
 *   gate                          scope check over all active/review tasks (for validate.sh)
 *   ledger                         tail of the audit log
 *
 * ISOLATION CONTRACT (binding — see contract/AGENT_CONTRACT.md §2/§5):
 * a platform-category task may change only its own target dir + declared
 * ownedFiles; src/ and every other target dir are PROTECTED. 'shared'
 * inverts this (src/ only). Violations reject diff-check/verify/complete.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, appendFileSync, renameSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { detect, dirScope, gitBaseline, changedSince, scopeCheck, CATEGORIES, ARTIFACT_RE } from './platform.mjs';

const argv = process.argv.slice(2);
const CMD = argv[0];
const arg = (k, d = null) => { const i = argv.indexOf(k); return i > -1 ? argv[i + 1] : d; };
const has = (k) => argv.includes(k);
const ROOT = resolve(arg('--cwd', '.'));
const T = join(ROOT, 'tasks');
const STAGES = ['pending', 'active', 'review', 'done', 'blocked'];
for (const s of STAGES) mkdirSync(join(T, s), { recursive: true });
const LEDGER = join(T, 'LEDGER.jsonl');

const ledger = (event, taskId, agent, detail = {}) =>
  appendFileSync(LEDGER, JSON.stringify({ at: new Date().toISOString(), event, taskId, agent, detail }) + '\n');

function findTask(id) {
  for (const s of STAGES) {
    const f = join(T, s, `${id}.json`);
    if (existsSync(f)) return { stage: s, path: f, task: JSON.parse(readFileSync(f, 'utf8')) };
  }
  return null;
}
const listIn = (s) => existsSync(join(T, s)) ? readdirSync(join(T, s)).filter(f => f.endsWith('.json')) : [];
const loadAll = (...stages) => stages.flatMap(s => listIn(s).map(f => ({ stage: s, task: JSON.parse(readFileSync(join(T, s, f), 'utf8')) })));
const overlaps = (a, b) => a === b || a.startsWith(b.replace(/\/?$/, '/')) || b.startsWith(a.replace(/\/?$/, '/'));

// task -> scope descriptor for scopeCheck
function taskScope(t) {
  return {
    taskId: t.taskId,
    category: t.changeCategory,
    allowedDirs: t.allowedDirs || [],
    protectedDirs: t.protectedDirs || [],
    ownedFiles: t.ownedFiles || [],
  };
}

// files attributable to a task — vs its recorded baseline when present
function taskChanges(t) {
  if (t.baseline?.commit) return changedSince(ROOT, t.baseline);
  return changedSince(ROOT, { commit: null, dirty: [] });
}

// scope-check the changes of all tasks in `stages` together
// (a file is fine if ANY active task owns it; a protected dir or
// unscoped path is a violation)
function checkStages(stages, { label } = {}) {
  const items = loadAll(...stages).map(x => x.task);
  if (!items.length) return { ok: true, files: 0, items };
  const scopes = items.map(taskScope);
  const allChanged = new Set();
  for (const t of items) for (const f of taskChanges(t)) allChanged.add(f);
  const { violations } = scopeCheck([...allChanged], scopes);
  return { ok: violations.length === 0, files: allChanged.size, items, violations };
}

switch (CMD) {
  case 'create': {
    const category = arg('--category', 'shared');
    if (!CATEGORIES.includes(category)) {
      console.log(`FAIL --category must be one of ${CATEGORIES.join('|')} (isolation classification is mandatory)`);
      process.exit(1);
    }
    const det = detect(ROOT);
    const scope = dirScope(ROOT, det, category);
    const id = `T-${Date.now().toString(36)}`;
    const owned = (arg('--owns', '') || '').split(',').filter(Boolean);
    // declared ownedFiles must not pull protected dirs into scope —
    // a mobile task cannot "own" src/ or apps/web
    const badOwns = owned.filter(o => scope.protectedDirs.some(d =>
      o === d || o.startsWith(d.replace(/\/?$/, '/')) || d.startsWith(o.replace(/\/?$/, '/'))));
    if (badOwns.length) {
      console.log(`FAIL --owns reaches protected dirs for a '${category}' task: ${badOwns.join(', ')} — reclassify as shared or fix scope`);
      process.exit(1);
    }
    const task = {
      taskId: id,
      projectId: arg('--project', 'default'),
      request: arg('--request', ''),
      businessContext: arg('--context', ''),
      changeCategory: category,
      affectedPlatforms: (arg('--platforms', '') || '').split(',').filter(Boolean).length
        ? (arg('--platforms', '')).split(',').filter(Boolean) : scope.allowedPlatforms,
      allowedDirs: scope.allowedDirs,
      protectedDirs: scope.protectedDirs,
      sharedDeps: (arg('--deps', '') || '').split(',').filter(Boolean),
      requestedFrom: arg('--requested-from', null),
      assignedAgent: arg('--assignee', 'devin'),
      ownedFiles: owned,
      acceptanceCriteria: (arg('--acceptance', '') || '').split(';').filter(Boolean),
      testRequirements: (arg('--tests', '') || '').split(';').filter(Boolean),
      status: 'pending',
      blockers: [],
      review: null,
      createdBy: arg('--by', 'claude'),
      createdAt: new Date().toISOString(),
    };
    writeFileSync(join(T, 'pending', `${id}.json`), JSON.stringify(task, null, 2));
    ledger('create', id, task.createdBy, { project: task.projectId, category });
    console.log(`created ${id} (${category} -> ${task.assignedAgent})`);
    console.log(`  allowed:    ${[...scope.allowedDirs, ...owned].join(', ') || '(ownedFiles only)'}`);
    console.log(`  protected:  ${scope.protectedDirs.join(', ') || '-'}`);
    break;
  }
  case 'list': {
    const want = arg('--status');
    for (const s of STAGES) {
      if (want && s !== want) continue;
      for (const f of listIn(s)) {
        const t = JSON.parse(readFileSync(join(T, s, f), 'utf8'));
        console.log(`${s.padEnd(8)} ${t.taskId}  ${t.changeCategory}  -> ${t.assignedAgent}  ${t.request.slice(0, 60)}`);
      }
    }
    break;
  }
  case 'show': {
    const f = findTask(argv[1]);
    if (!f) { console.log(`task ${argv[1]} not found`); process.exit(1); }
    console.log(JSON.stringify(f.task, null, 2));
    break;
  }
  case 'claim': {
    const agent = arg('--agent', 'devin');
    const f = findTask(argv[1]);
    if (!f) { console.log(`task ${argv[1]} not found`); process.exit(1); }
    if (f.stage !== 'pending') { console.log(`FAIL ${argv[1]} is ${f.stage}, not pending`); process.exit(1); }
    // conflict: another ACTIVE task owns overlapping paths
    for (const of_ of listIn('active')) {
      const other = JSON.parse(readFileSync(join(T, 'active', of_), 'utf8'));
      if (other.taskId === argv[1]) continue;
      for (const a of [...f.task.ownedFiles, ...(f.task.allowedDirs || [])])
        for (const b of [...other.ownedFiles, ...(other.allowedDirs || [])]) {
          if (overlaps(a, b)) {
            console.log(`FAIL scope conflict: ${a} overlaps ${b} owned by ${other.taskId} (${other.claimedBy})`);
            process.exit(1);
          }
        }
    }
    f.task.claimedBy = agent; f.task.claimedAt = new Date().toISOString();
    f.task.status = 'active';
    // record the baseline: task changes are measured FROM HERE so
    // pre-existing user work is never blamed on this task
    f.task.baseline = gitBaseline(ROOT);
    renameSync(f.path, join(T, 'active', `${argv[1]}.json`));
    writeFileSync(join(T, 'active', `${argv[1]}.json`), JSON.stringify(f.task, null, 2));
    ledger('claim', argv[1], agent, { owns: f.task.ownedFiles, baseline: f.task.baseline.commit });
    console.log(`${argv[1]} claimed by ${agent} — scope: ${[...(f.task.allowedDirs || []), ...f.task.ownedFiles].join(', ') || '(none)'}`);
    console.log(`  baseline ${f.task.baseline.commit || 'n/a'} | pre-existing dirty: ${(f.task.baseline.dirty || []).length}`);
    break;
  }
  case 'update': {
    const f = findTask(argv[1]);
    if (!f) { console.log(`task ${argv[1]} not found`); process.exit(1); }
    if (has('--blocker')) { f.task.blockers.push(arg('--blocker')); ledger('blocker', argv[1], f.task.claimedBy, { blocker: arg('--blocker') }); }
    writeFileSync(f.path, JSON.stringify(f.task, null, 2));
    console.log(`${argv[1]} updated (${f.task.blockers.length} blockers)`);
    break;
  }
  case 'block': {
    const f = findTask(argv[1]);
    if (!f) { console.log(`task ${argv[1]} not found`); process.exit(1); }
    f.task.status = 'blocked';
    f.task.blockers.push(arg('--reason', 'unspecified'));
    renameSync(f.path, join(T, 'blocked', `${argv[1]}.json`));
    writeFileSync(join(T, 'blocked', `${argv[1]}.json`), JSON.stringify(f.task, null, 2));
    ledger('block', argv[1], f.task.claimedBy, { reason: arg('--reason') });
    console.log(`${argv[1]} BLOCKED — ${arg('--reason')}`);
    break;
  }
  case 'complete': {
    const agent = arg('--agent', 'devin');
    const f = findTask(argv[1]);
    if (!f) { console.log(`task ${argv[1]} not found`); process.exit(1); }
    if (f.stage !== 'active') { console.log(`FAIL ${argv[1]} is ${f.stage} — claim first`); process.exit(1); }
    if (f.task.claimedBy !== agent) { console.log(`FAIL ${argv[1]} owned by ${f.task.claimedBy}`); process.exit(1); }
    // isolation gate: refuse completion while the diff violates scope
    const changed = taskChanges(f.task);
    const { violations } = scopeCheck(changed, [taskScope(f.task)]);
    if (violations.length) {
      console.log(`FAIL scope violations — task stays active:`);
      violations.forEach(v => console.log(`  ${v.file} — ${v.reason}`));
      ledger('scope-violation', argv[1], agent, { violations: violations.map(v => v.file) });
      process.exit(1);
    }
    f.task.status = 'review';
    f.task.result = {
      files: (arg('--files', '') || '').split(',').filter(Boolean),
      commit: arg('--commit', null),
      evidence: arg('--evidence', ''),
      changedFiles: changed,
      completedBy: agent, completedAt: new Date().toISOString(),
    };
    renameSync(f.path, join(T, 'review', `${argv[1]}.json`));
    writeFileSync(join(T, 'review', `${argv[1]}.json`), JSON.stringify(f.task, null, 2));
    ledger('complete', argv[1], agent, { commit: f.task.result.commit, files: f.task.result.files.length });
    console.log(`${argv[1]} -> review (${changed.length} changed file(s) in scope, commit ${f.task.result.commit || '?'})`);
    break;
  }
  case 'review': {
    const reviewer = arg('--by', 'claude');
    const f = findTask(argv[1]);
    if (!f) { console.log(`task ${argv[1]} not found`); process.exit(1); }
    if (f.stage !== 'review') { console.log(`FAIL ${argv[1]} is ${f.stage}, not awaiting review`); process.exit(1); }
    const approve = has('--approve');
    f.task.review = { by: reviewer, verdict: approve ? 'approved' : 'rejected', note: arg('--note', ''), at: new Date().toISOString() };
    f.task.status = approve ? 'done' : 'active';
    const dst = approve ? 'done' : 'active';
    renameSync(f.path, join(T, dst, `${argv[1]}.json`));
    writeFileSync(join(T, dst, `${argv[1]}.json`), JSON.stringify(f.task, null, 2));
    ledger(approve ? 'approve' : 'reject', argv[1], reviewer, { note: arg('--note', '') });
    console.log(`${argv[1]} ${approve ? 'APPROVED -> done' : 'REJECTED -> active'}`);
    break;
  }
  case 'diff-check': {
    const want = arg('--task');
    const items = want
      ? [findTask(want)].filter(Boolean).map(x => x.task)
      : loadAll('active', 'review').map(x => x.task);
    if (want && !items.length) { console.log(`task ${want} not found`); process.exit(1); }
    if (!items.length) { console.log('PASS diff-check — no in-flight tasks'); break; }
    if (items.some(t => !t.baseline?.commit))
      console.log('WARN no git baseline — scope unverifiable (pre-existing work cannot be separated)');
    const scopes = items.map(taskScope);
    const allChanged = new Set();
    for (const t of items) for (const f of taskChanges(t)) allChanged.add(f);
    const { violations } = scopeCheck([...allChanged], scopes);
    if (violations.length) {
      console.log('FAIL isolation violations — changes outside claimed scope:');
      violations.forEach(v => console.log(`  ${v.file} — ${v.reason}`));
      ledger('diff-check-fail', '-', 'gate', { violations: violations.map(v => v.file) });
      process.exit(1);
    }
    console.log(`PASS diff-check — ${allChanged.size} file(s) within claimed scope (baseline-relative)`);
    break;
  }
  case 'verify': {
    const f = findTask(argv[1]);
    if (!f) { console.log(`task ${argv[1]} not found`); process.exit(1); }
    const t = f.task;
    const det = detect(ROOT);
    const scope = taskScope(t);
    const changed = taskChanges(t);
    const { violations } = scopeCheck(changed, [scope]);
    let ok = true;
    console.log(`== verify ${t.taskId} (${t.changeCategory}) ==`);
    // 1. scope
    if (violations.length) {
      ok = false;
      console.log('FAIL scope violations:');
      violations.forEach(v => console.log(`  ${v.file} — ${v.reason}`));
    } else console.log(`PASS scope — ${changed.length} file(s) inside allowed dirs`);
    // 2. protected-dir integrity proof
    const protectedHits = changed.filter(c => (t.protectedDirs || []).some(d => c === d || c.startsWith(d.replace(/\/?$/, '/'))));
    if (protectedHits.length) {
      ok = false;
      console.log(`FAIL protected dirs touched: ${protectedHits.join(', ')}`);
    } else console.log(`PASS protected integrity — ${(t.protectedDirs || []).join(', ') || 'none'} unchanged`);
    // 3. shared misclassification guard
    const sharedHit = changed.some(c => c.startsWith('src/'));
    if (sharedHit && t.changeCategory !== 'shared' && t.changeCategory !== 'multiplatform') {
      ok = false;
      console.log('FAIL shared src/ changed under a platform task — reclassify category=shared');
    }
    // 4. affected-platform tests + builds (unless --fast)
    if (!has('--fast')) {
      for (const p of t.affectedPlatforms || []) {
        const dir = resolve(ROOT, det.dirFor(p));
        for (const script of ['test', 'build']) {
          const pj = join(dir, 'package.json');
          if (!existsSync(pj) || !JSON.parse(readFileSync(pj, 'utf8')).scripts?.[script]) continue;
          const s = spawnSync('npm', ['run', script], { cwd: dir, shell: true, stdio: 'inherit' });
          if (s.status !== 0) { ok = false; console.log(`FAIL ${script} (${p})`); }
          else console.log(`PASS ${script} (${p})`);
        }
      }
    }
    ledger('verify', t.taskId, 'gate', { ok, changed: changed.length });
    console.log(ok ? `== verify PASS ${t.taskId} ==` : `== verify FAIL ${t.taskId} ==`);
    process.exit(ok ? 0 : 1);
  }
  case 'gate': {
    // invoked by the validation gate — fast scope check over in-flight work
    const r = checkStages(['active', 'review']);
    if (!r.items.length) { console.log('PASS isolation — no in-flight tasks'); break; }
    if (!r.ok) {
      console.log('FAIL isolation violations:');
      r.violations.forEach(v => console.log(`  ${v.file} — ${v.reason}`));
      process.exit(1);
    }
    console.log(`PASS isolation — ${r.items.length} task(s), ${r.files} file(s) all in scope`);
    break;
  }
  case 'ledger': {
    if (!existsSync(LEDGER)) { console.log('(empty ledger)'); break; }
    console.log(readFileSync(LEDGER, 'utf8').trim().split('\n').slice(-20).join('\n'));
    break;
  }
  default:
    console.log('usage: tasks.mjs <create|list|show|claim|update|complete|review|block|diff-check|verify|gate|ledger> [opts]');
    process.exit(1);
}
