#!/usr/bin/env node
/**
 * engines/impact.mjs — dependency graph + change-impact engine.
 *
 * Builds an import graph over the shared contract (root src/) and
 * every declared target app, classifies a git diff as shared /
 * target / infra, resolves consuming platforms transitively, and
 * emits an IMPACT report (json + md) plus selective build/test plan.
 *
 * Commands:
 *   graph                     print import graph stats
 *   diff [--staged|--base R]  classify the diff -> IMPACT report
 *   targets                   just the affected target list
 *   build                     run npm run build ONLY in affected dirs
 *   check --proposed <file>   compare current diff vs proposed report
 *   plan --category C         pre-implementation scope report (allowed/protected dirs)
 *
 * Exit: 0 normal; 1 on errors; check exits 1 on scope violations.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { execSync, spawnSync } from 'node:child_process';
import { basename, dirname, join, relative, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import { detect, dirScope, gitBaseline, diffToProjectPaths, CATEGORIES } from './platform.mjs';

const ENGINE_DIR = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const CMD = argv[0] || 'diff';
const arg = (k, d) => { const i = argv.indexOf(k); return i > -1 ? argv[i + 1] : d; };
const ROOT = resolve(arg('--cwd', '.'));

// ── detection lives in platform.mjs (shared with tasks.mjs) ──

// ── file collection ──
const SKIP = /^(node_modules|dist|build|\.expo|\.next|\.git|coverage)$/;
const SRC_EXT = /\.(ts|tsx|js|jsx|mts|cts)$/;
function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) { if (!SKIP.test(e)) walk(p, out); }
    else if (SRC_EXT.test(e)) out.push(p);
  }
  return out;
}

// ── import graph ──
const IMPORT_RE = /(?:import|export)[^'"]*from\s+['"]([^'"]+)['"]|require\(\s*['"]([^'"]+)['"]\s*\)|import\(\s*['"]([^'"]+)['"]\s*\)/g;
const TRY_EXT = ['.ts', '.tsx', '.js', '.jsx', '.mts', '.d.ts', '/index.ts', '/index.tsx', '/index.js'];

function resolveImport(spec, fromFile, root, sharedRoot) {
  if (spec.startsWith('@shared/') || spec.startsWith('~/')) {
    const base = join(sharedRoot, spec.replace(/^@shared\/|^~\//, ''));
    for (const e of TRY_EXT) if (existsSync(base + e)) return base + e;
    if (existsSync(base) && !extname(base)) for (const e of TRY_EXT) if (existsSync(base + e)) return base + e;
    return existsSync(base) ? base : null;
  }
  if (spec.startsWith('.')) {
    const base = resolve(dirname(fromFile), spec);
    for (const e of TRY_EXT) if (existsSync(base + e)) return base + e;
    return existsSync(base) && SRC_EXT.test(base) ? base : null;
  }
  return null; // bare specifiers = external packages
}

function buildGraph(root, det) {
  const sharedRoot = join(root, 'src');
  const files = new Set(walk(join(root, 'src')));
  const targetFiles = {};
  for (const t of det.targets) {
    const d = join(root, det.dirFor(t));
    const topLevel = existsSync(d)
      ? readdirSync(d).filter(e => SRC_EXT.test(e) && statSync(join(d, e)).isFile()).map(e => join(d, e))
      : [];
    targetFiles[t] = new Set([...topLevel, ...walk(join(d, 'src')), ...walk(join(d, 'app')), ...walk(join(d, 'electron'))]);
    for (const f of targetFiles[t]) files.add(f);
  }
  const edges = {};       // file -> [imported files]
  for (const f of files) {
    const src = readFileSync(f, 'utf8');
    edges[f] = [];
    for (const m of src.matchAll(IMPORT_RE)) {
      const spec = m[1] || m[2] || m[3];
      const r = spec && resolveImport(spec, f, root, sharedRoot);
      if (r && r !== f) edges[f].push(r);
    }
  }
  // reverse map: sharedFile -> [target -> Set(consuming files)]
  const consumers = {};
  for (const t of det.targets) {
    for (const f of targetFiles[t]) {
      // BFS from f over edges; every shared src file reachable is consumed
      const seen = new Set(), q = [f];
      while (q.length) {
        const cur = q.pop();
        for (const next of edges[cur] || []) {
          if (seen.has(next)) continue;
          seen.add(next); q.push(next);
          const rel = relative(root, next).replace(/\\/g, '/');
          if (rel.startsWith('src/')) {
            ((consumers[next] ||= {})[t] ||= new Set()).add(f);
          }
        }
      }
    }
  }
  return { files, edges, consumers, targetFiles };
}

// Scenario B — same feature implemented separately per platform:
// find peer implementation files (same path relative to the target
// dir, then same basename) across the other declared targets.
function peerImplementations(rel, det, root) {
  const inTarget = det.targets.find(t => {
    const d = det.dirFor(t).replace(/\\/g, '/') + '/';
    return rel.startsWith(d);
  });
  if (!inTarget) return {};
  const d = det.dirFor(inTarget).replace(/\\/g, '/') + '/';
  const relInTarget = rel.slice(d.length);
  const peers = {};
  for (const t of det.targets) {
    if (t === inTarget) continue;
    const candidate = join(root, det.dirFor(t), relInTarget);
    const found = [candidate, ...TRY_EXT.map(e => candidate.replace(/\.[^.]+$/, '') + e)]
      .find(f => existsSync(f) && f !== resolve(root, rel));
    if (found) {
      peers[t] = [relative(root, found).replace(/\\/g, '/')];
      continue;
    }
    // fallback: same basename anywhere under the target's src
    const base = basename(rel);
    const hits = [...walk(join(root, det.dirFor(t), 'src'))]
      .filter(f => basename(f) === base)
      .map(f => relative(root, f).replace(/\\/g, '/'));
    if (hits.length) peers[t] = hits;
  }
  return peers;
}

// ── diff classification ──
function gitDiff(root, staged, base) {
  const args = staged ? ['diff', '--name-only', '--cached']
    : base ? ['diff', '--name-only', base]
    : ['diff', '--name-only', 'HEAD'];
  // engine artifacts never count as changed source
  const artifact = /^(?:\.impact\/|.*TEST-REPORT\.json$|node_modules\/|dist\/|\.expo\/)/;
  try {
    // repo-root-relative -> project-relative; outside-project files dropped
    const tracked = diffToProjectPaths(root,
      execSync(`git ${args.join(' ')}`, { cwd: root, encoding: 'utf8' }).split('\n'));
    // ls-files output is already project-root-relative (runs from cwd)
    const untracked = execSync('git ls-files --others --exclude-standard', { cwd: root, encoding: 'utf8' })
      .split('\n').map(l => l.trim()).filter(Boolean);
    return [...new Set([...tracked, ...untracked])].filter(l => !artifact.test(l));
  } catch { return []; }
}

function classify(rel, root, det) {
  if (rel.startsWith('src/')) return { kind: 'shared' };
  for (const t of det.targets) {
    const d = det.dirFor(t).replace(/\\/g, '/');
    if (rel === d || rel.startsWith(d + '/')) return { kind: 'target', target: t };
  }
  return { kind: 'infra' };
}

function analyze(root) {
  const det = detect(root);
  const graph = buildGraph(root, det);
  return { det, graph };
}

function impact(root, staged, base) {
  const { det, graph } = analyze(root);
  const changed = gitDiff(root, staged, base);
  const affected = new Set();
  const per = { shared: [], infra: [] };
  for (const t of det.targets) per[t] = [];
  for (const rel of changed) {
    const abs = resolve(root, rel);
    const c = classify(rel, root, det);
    if (c.kind === 'shared') {
      per.shared.push(rel);
      const cons = graph.consumers[abs];
      if (cons) for (const t of Object.keys(cons)) affected.add(t);
      else for (const t of det.targets) affected.add(t); // unknown consumers -> conservative all
    } else if (c.kind === 'target') {
      per[c.target].push(rel); affected.add(c.target);
    } else {
      per.infra.push(rel);
      for (const t of det.targets) affected.add(t); // infra can affect everything
    }
  }
  const affectedList = det.targets.filter(t => affected.has(t));
  // Delivery method per target: JS/TS-only changes can ship OTA on expo
  // targets and as a plain redeploy on web; native manifests/deps force
  // a full binary rebuild. Desktop always repackages (JS is bundled).
  const NATIVE = /package\.json|package-lock\.json|(^|\/)android\/|(^|\/)ios\/|(^|\/)electron\/|metro\.config|babel\.config|Podfile|\.podspec/;
  const targetFiles = (t) => changed.filter(rel =>
    classify(rel, root, det).kind === 'target' && classify(rel, root, det).target === t);
  const sharedFiles = changed.filter(rel => classify(rel, root, det).kind === 'shared');
  const updateMethods = {};
  for (const t of affectedList) {
    const native = [...targetFiles(t), ...sharedFiles].some(rel => NATIVE.test(rel));
    updateMethods[t] = t === 'web' ? 'redeploy'
      : t === 'desktop' ? 'installer'
      : native ? 'native-rebuild' : 'ota';
  }
  // Scenario A/C — shared change: name the concrete consuming files per
  // platform so one fix request provably reaches every consumer.
  const consumerDetail = {};
  for (const rel of sharedFiles) {
    const abs = resolve(root, rel);
    const cons = graph.consumers[abs];
    consumerDetail[rel] = cons
      ? Object.fromEntries(Object.entries(cons).map(([t, files]) =>
          [t, [...files].map(f => relative(root, f).replace(/\\/g, '/'))]))
      : { all: det.targets }; // unknown consumers -> conservative all
  }
  // Scenario B — platform change: surface peer implementations elsewhere
  const relatedImplementations = {};
  for (const rel of changed) {
    const peers = peerImplementations(rel, det, root);
    if (Object.keys(peers).length) relatedImplementations[rel] = peers;
  }
  return {
    root: relative(process.cwd(), root) || '.', generatedAt: new Date().toISOString(),
    mode: det.monorepo ? 'monorepo' : 'single', targets: det.targets,
    changedFiles: changed,
    classification: per,
    affectedTargets: affectedList,
    unaffectedTargets: det.targets.filter(t => !affected.has(t)),
    requiredBuilds: affectedList.map(t => ({ target: t, dir: det.dirFor(t).replace(/\\/g, '/') })),
    requiredTests: affectedList,
    updateMethods,
    consumers: consumerDetail,
    relatedImplementations,
    releaseSync: affectedList.map(t => ({ target: t, delivery: updateMethods[t],
      verifyDelivery: t === 'web' ? 'deploy + probe new bundle URL'
        : t === 'desktop' ? 'publish latest.yml + verify installed app updates'
        : updateMethods[t] === 'ota' ? 'publish update channel + verify installed app receives it'
        : 'rebuild + redistribute binary' })),
    risks: per.shared.length ? [`shared changes on ${per.shared.length} file(s) — all consumers rebuilt+tested`] : [],
  };
}

switch (CMD) {
  case 'graph': {
    const { det, graph } = analyze(ROOT);
    console.log(`== impact graph == ${graph.files.size} files, ${Object.values(graph.edges).flat().length} edges`);
    for (const t of det.targets)
      console.log(`  ${t}: ${graph.targetFiles[t].size} files`);
    const sharedConsumers = Object.entries(graph.consumers);
    console.log(`  shared modules with consumers: ${sharedConsumers.length}`);
    for (const [f, c] of sharedConsumers.slice(0, 15))
      console.log(`    ${relative(ROOT, f)} <- ${Object.keys(c).join(',')}`);
    break;
  }
  case 'diff': case 'targets': {
    const r = impact(ROOT, argv.includes('--staged'), arg('--base', null));
    if (CMD === 'targets') { console.log(r.affectedTargets.join(' ')); break; }
    const outDir = join(ROOT, '.impact'); mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, 'IMPACT.json'), JSON.stringify(r, null, 2));
    const md = [
      `# IMPACT — ${r.generatedAt}`,
      `mode: ${r.mode} | targets: ${r.targets.join(', ')}`,
      `changed files: ${r.changedFiles.length}`,
      `shared: ${r.classification.shared.join(', ') || '-'}`,
      ...r.targets.map(t => `  ${t}: ${(r.classification[t] || []).join(', ') || '-'}`),
      `infra: ${r.classification.infra.join(', ') || '-'}`,
      `affected: ${r.affectedTargets.join(', ') || 'none'}`,
      `unaffected: ${r.unaffectedTargets.join(', ') || 'none'}`,
      `required builds: ${r.requiredBuilds.map(b => b.dir).join(', ') || 'none'}`,
      `delivery: ${Object.entries(r.updateMethods).map(([t, m]) => `${t}=${m}`).join(' ') || 'none'}`,
      `consumers: ${Object.entries(r.consumers).map(([f, c]) => `${f} <- ${Object.entries(c).map(([t, fs]) => `${t}[${fs.length}]`).join(',')}`).join(' | ') || '-'}`,
      `related implementations: ${Object.entries(r.relatedImplementations).map(([f, p]) => `${f} ~ ${Object.entries(p).map(([t, fs]) => `${t}:${fs.join(',')}`).join(',')}`).join(' | ') || '-'}`,
      `release sync: ${r.releaseSync.map(s => `${s.target}:${s.delivery}`).join(' ') || '-'}`,
      `risks: ${r.risks.join('; ') || 'none'}`,
    ].join('\n');
    writeFileSync(join(outDir, 'IMPACT.md'), md);
    console.log(md);
    break;
  }
  case 'build': {
    const r = impact(ROOT, false, arg('--base', null));
    if (!r.affectedTargets.length) { console.log('== nothing affected — no builds =='); break; }
    let fail = 0;
    for (const b of r.requiredBuilds) {
      const dir = resolve(ROOT, b.dir);
      console.log(`-- build ${b.target} (${b.dir})`);
      const s = spawnSync('npm', ['run', 'build'], { cwd: dir, shell: true, stdio: 'inherit' });
      if (s.status !== 0) { fail = 1; console.log(`FAIL build ${b.target}`); }
      else console.log(`PASS build ${b.target}`);
    }
    console.log(`unaffected (not built): ${r.unaffectedTargets.join(', ') || 'none'}`);
    process.exit(fail);
  }
  case 'plan': {
    // pre-implementation scope report — required before any change
    const category = arg('--category');
    if (!category || !CATEGORIES.includes(category)) {
      console.log(`FAIL plan needs --category ${CATEGORIES.join('|')}`); process.exit(1);
    }
    const det = detect(ROOT);
    const scope = dirScope(ROOT, det, category);
    const baseline = gitBaseline(ROOT);
    const plan = {
      generatedAt: new Date().toISOString(), category, root: relative(process.cwd(), ROOT) || '.',
      targets: det.targets,
      affectedPlatforms: scope.allowedPlatforms,
      protectedPlatforms: scope.protectedPlatforms,
      allowedDirs: scope.allowedDirs, protectedDirs: scope.protectedDirs,
      baseline,
    };
    const outDir = join(ROOT, '.impact'); mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, 'PLAN.json'), JSON.stringify(plan, null, 2));
    const md = [
      `# PLAN — ${plan.generatedAt}`,
      `category: ${category} | targets: ${det.targets.join(', ')}`,
      `affected: ${plan.affectedPlatforms.join(', ') || 'none'}`,
      `protected platforms: ${plan.protectedPlatforms.join(', ') || 'none'}`,
      `allowed dirs: ${plan.allowedDirs.join(', ') || '(ownedFiles only)'}`,
      `protected dirs: ${plan.protectedDirs.join(', ') || '-'}`,
      `baseline commit: ${baseline.commit || 'none'} | pre-existing dirty: ${baseline.dirty.length}`,
    ].join('\n');
    writeFileSync(join(outDir, 'PLAN.md'), md);
    console.log(md);
    break;
  }
  case 'check': {
    const propFile = arg('--proposed', join(ROOT, '.impact', 'IMPACT.json'));
    if (!existsSync(propFile)) { console.log('FAIL no proposed IMPACT.json — run impact diff first'); process.exit(1); }
    const proposed = JSON.parse(readFileSync(propFile, 'utf8'));
    const r = impact(ROOT, argv.includes('--staged'), arg('--base', null));
    const declared = new Set(proposed.changedFiles);
    const unexpected = r.changedFiles.filter(f => !declared.has(f));
    if (unexpected.length) {
      console.log('FAIL changes outside proposed impact scope:');
      unexpected.forEach(f => console.log(`  ${f}`));
      process.exit(1);
    }
    console.log(`PASS scope — ${r.changedFiles.length} file(s) all within proposed impact`);
    break;
  }
  case 'related': {
    // peer-implementation detection — "same feature, separate impls"
    const file = argv[1];
    if (!file) { console.log('usage: impact.mjs related <file>'); process.exit(1); }
    const det = detect(ROOT);
    const peers = peerImplementations(file, det, ROOT);
    if (!Object.keys(peers).length) { console.log(`no peer implementations found for ${file}`); break; }
    console.log(`peer implementations of ${file}:`);
    for (const [t, files] of Object.entries(peers))
      for (const f of files) console.log(`  ${t}: ${f}`);
    break;
  }
  default:
    console.log('usage: impact.mjs [graph|diff|targets|build|check|plan|related] [--cwd root] [--staged] [--base ref] [--proposed file] [--category C]');
    process.exit(1);
}
