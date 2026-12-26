#!/usr/bin/env node
/**
 * engines/platform.mjs — shared platform-detection + scope module.
 *
 * Single source of truth consumed by impact.mjs (impact/delivery
 * analysis), tasks.mjs (file-ownership + protected-dir enforcement)
 * and the gates. Anything that resolves "which dir is which target"
 * or "is this change in scope" MUST come from here — a second copy
 * of these rules would drift.
 *
 *   detect(root)                 -> { targets, dirs, monorepo, dirFor }
 *   dirScope(root, det, cat)     -> { allowedDirs, protectedDirs,
 *                                    allowedPlatforms, protectedPlatforms }
 *   gitBaseline(root)            -> { commit, dirty[] }   (claim-time record)
 *   changedSince(root, baseline) -> files changed by the task only
 *   scopeCheck(files, scopes)    -> { violations[], warnings[] }
 *
 * Categories: web|mobile|desktop (one target dir), shared (root src/),
 * infra (explicit ownedFiles only).
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join, resolve, sep } from 'node:path';

// ── target detection (the gate's contract — keep semantics in sync
//    with validate.sh / validate.ps1) ──
export function detect(root) {
  const dirs = {};
  let targets = [];
  for (const c of ['src/config/platform.ts', 'config/platform.ts']) {
    const f = join(root, c);
    if (!existsSync(f)) continue;
    const src = readFileSync(f, 'utf8');
    const dm = src.match(/dirs\s*:\s*\{([^}]*)\}/);
    if (dm) for (const m of dm[1].matchAll(/(web|mobile|desktop)\s*:\s*'([^']+)'/g)) dirs[m[1]] = m[2];
    const tm = src.match(/targets\s*:\s*\[([^\]]*)\]/);
    if (tm) targets = [...tm[1].matchAll(/(web|mobile|desktop)/g)].map(x => x[1]);
    else {
      const pm = src.match(/PLATFORM\s*=\s*['"](web|mobile|desktop)['"]/);
      if (pm) targets = [pm[1]];
      else if (Object.keys(dirs).length) targets = Object.keys(dirs);
    }
    break;
  }
  if (!targets.length && existsSync(join(root, 'apps')))
    for (const t of ['web', 'mobile', 'desktop'])
      if (existsSync(join(root, 'apps', t))) targets.push(t);
  if (!targets.length) {
    const pkg = existsSync(join(root, 'package.json')) ? JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) : {};
    if ((existsSync(join(root, 'app.json')) || existsSync(join(root, 'app.config.js'))) && pkg.dependencies?.expo) targets = ['mobile'];
    else if (existsSync(join(root, 'electron')) || pkg.devDependencies?.electron) targets = ['desktop'];
    else targets = ['web'];
  }
  const monorepo = targets.length > 1;
  const dirFor = t => monorepo ? (dirs[t] || join('apps', t)) : '.';
  return { targets, dirs, monorepo, dirFor };
}

// ── category -> allowed/protected scope (symmetric for all targets) ──
// A platform-category task may touch ONLY its own target dir (+ any
// explicitly declared ownedFiles). src/ and the other targets are
// PROTECTED — touching them is a hard violation, not a warning.
// 'shared' inverts it: src/ allowed, all target dirs protected.
// 'infra' allows nothing but declared ownedFiles.
export const CATEGORIES = ['web', 'mobile', 'desktop', 'shared', 'multiplatform', 'infra'];

export function dirScope(root, det, category) {
  const targetDirs = t => [det.dirFor(t).replace(/\\/g, '/')];
  if (det.targets.includes(category)) {
    return {
      category,
      allowedPlatforms: [category],
      protectedPlatforms: det.targets.filter(t => t !== category),
      allowedDirs: targetDirs(category),
      protectedDirs: ['src', ...det.targets.filter(t => t !== category).flatMap(targetDirs)],
    };
  }
  if (category === 'shared') {
    return {
      category,
      allowedPlatforms: [...det.targets],       // shared serves all consumers
      protectedPlatforms: [],
      allowedDirs: ['src'],
      protectedDirs: det.targets.flatMap(targetDirs),  // shared ≠ platform code
    };
  }
  if (category === 'multiplatform') {
    // Scenario B — the same feature has SEPARATE implementations per
    // platform and all must change together. Everything platform-shaped
    // is allowed; nothing is protected. Isolation still applies to
    // anything outside src/ + target dirs (unrelated files = violation).
    return {
      category,
      allowedPlatforms: [...det.targets],
      protectedPlatforms: [],
      allowedDirs: ['src', ...det.targets.flatMap(targetDirs)],
      protectedDirs: [],
    };
  }
  if (category === 'infra') {
    return {
      category,
      allowedPlatforms: [],
      protectedPlatforms: [...det.targets],
      allowedDirs: [],                          // ownedFiles only
      protectedDirs: ['src', ...det.targets.flatMap(targetDirs)],
    };
  }
  return null; // unknown category — caller must refuse
}

// ── engine artifacts never count as task changes ──
export const ARTIFACT_RE = /^(?:tasks\/|\.impact\/|\.cloud\/|node_modules\/|dist\/|\.expo\/|\.next\/|releases\/|deploys\/|.*TEST-REPORT\.json$)/;

// ── git helpers (prefix-normalised: the project may be a SUBDIR of a
//    larger repo — diff output is repo-root-relative, so strip the
//    project's prefix) ──
function gitPrefix(root) {
  try {
    return execSync('git rev-parse --show-prefix', { cwd: root, encoding: 'utf8' }).trim();
  } catch { return null; } // not inside git
}
const stripPrefix = (prefix) => (p) =>
  p.startsWith(prefix) ? p.slice(prefix.length) : (prefix ? null : p);

function gitPaths(root, cmd, prefix) {
  const strip = stripPrefix(prefix);
  try {
    return execSync(cmd, { cwd: root, encoding: 'utf8' })
      .split('\n').map(l => l.trim()).filter(Boolean)
      .map(strip).filter(p => p !== null && !ARTIFACT_RE.test(p));
  } catch { return []; }
}

// normalise `git diff --name-only` output (repo-root-relative) to
// project-relative; files outside the project are dropped entirely —
// they must never count as project changes (infra or otherwise).
export function diffToProjectPaths(root, rawLines) {
  const prefix = gitPrefix(root);
  if (prefix === null) return rawLines.map(l => l.trim()).filter(Boolean);
  const strip = stripPrefix(prefix);
  return rawLines.map(l => l.trim()).filter(Boolean).map(strip).filter(p => p !== null);
}

// dirty files relative to HEAD (uncommitted tracked + untracked)
export function dirtyNow(root) {
  const prefix = gitPrefix(root);
  if (prefix === null) return null;
  const tracked = gitPaths(root, 'git diff --name-only HEAD', prefix);
  const untracked = gitPaths(root, 'git ls-files --others --exclude-standard', '')
    .map(p => p.startsWith(prefix) ? p.slice(prefix.length) : p)
    .filter(p => !ARTIFACT_RE.test(p));
  return [...new Set([...tracked, ...untracked])];
}

export function gitBaseline(root) {
  const prefix = gitPrefix(root);
  if (prefix === null) return { commit: null, dirty: [], note: 'not a git repo' };
  let commit = null;
  try { commit = execSync('git rev-parse HEAD', { cwd: root, encoding: 'utf8' }).trim(); } catch {}
  return { commit, dirty: dirtyNow(root) || [], recordedAt: new Date().toISOString() };
}

/**
 * Files attributable to the task since its baseline:
 *  - everything changed vs baseline.commit (committed OR uncommitted)
 *  - MINUS files that were already dirty at claim time and are still
 *    uncommitted-dirty now (pre-existing user work — never the task's)
 * A pre-existing file that got COMMITTED reappears in the diff → it is
 * flagged, because sweeping user work into a task commit is a violation.
 */
export function changedSince(root, baseline) {
  const prefix = gitPrefix(root);
  if (prefix === null || !baseline?.commit) return dirtyNow(root) || [];
  const all = gitPaths(root, `git diff --name-only ${baseline.commit}`, prefix);
  const untracked = gitPaths(root, 'git ls-files --others --exclude-standard', '')
    .map(p => p.startsWith(prefix) ? p.slice(prefix.length) : p)
    .filter(p => !ARTIFACT_RE.test(p));
  const preExisting = new Set(baseline.dirty || []);
  const stillDirty = new Set(dirtyNow(root) || []);
  return [...new Set([...all, ...untracked])]
    .filter(f => !(preExisting.has(f) && stillDirty.has(f)));
}

// ── scope check: union of allowed scopes across the given task set ──
// Returns violations with a reason per file. `scopes` = array of
// { taskId, allowedDirs, ownedFiles, protectedDirs }.
const under = (file, dir) => {
  const d = dir.replace(/\/?$/, '/');
  return file === dir || file.startsWith(d);
};
export function scopeCheck(files, scopes) {
  const violations = [];
  for (const f of files) {
    const owner = scopes.find(s =>
      [...(s.allowedDirs || []), ...(s.ownedFiles || [])].some(d => under(f, d)));
    if (owner) continue;
    const protectedBy = scopes.find(s => (s.protectedDirs || []).some(d => under(f, d)));
    violations.push({
      file: f,
      reason: protectedBy
        ? `protected dir (isolation: ${protectedBy.category} task ${protectedBy.taskId})`
        : 'outside all claimed scopes',
    });
  }
  return { violations };
}
