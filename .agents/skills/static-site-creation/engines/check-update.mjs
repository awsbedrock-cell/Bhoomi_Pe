#!/usr/bin/env node
/**
 * engines/check-update.mjs — canonical-vs-installed sync checker.
 *
 * The canonical home of these files is THIS repo (the folder
 * containing static-site-creation/). Installed copies live at:
 *   ~/.codex/skills/<pkg>/   and   ~/.claude/skills/<pkg>/
 *
 * Usage:
 *   node engines/check-update.mjs           report only (exit 1 if drift)
 *   node engines/check-update.mjs --sync    copy canonical -> installs
 *   node engines/check-update.mjs --sync --target codex   one install only
 *
 * Never forks: --sync overwrites installed files with canonical bytes.
 * Files installed-but-not-canonical are preserved (reported as EXTRA,
 * never deleted).
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILL_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const REPO_ROOT = resolve(SKILL_DIR, '..');

// package dir -> files that form the canonical install set
const PACKAGES = {
  'static-site-creation': [
    'SKILL.md', 'VERSION', 'validate.sh', 'validate.ps1',
    'install.sh', 'install.ps1', 'INSTALL.md', 'agents/openai.yaml',
    'hooks/pre-commit', 'hooks/pre-commit.ps1',
    'engines/check-update.mjs', 'engines/test-runner.mjs',
    'engines/impact.mjs', 'engines/tasks.mjs', 'engines/cloud.mjs',
    'engines/platform.mjs', 'engines/contract.mjs', 'engines/version.mjs',
    'tests/isolation.test.mjs', 'tests/contract.test.mjs', 'tests/version.test.mjs', 'tests/site.mjs', 'tests/run.mjs',
  ],
  'static-site-creation-validator': ['SKILL.md', 'README.md'],
  'lib': ['validation.ts', 'mock-api.ts', 'layout.ts', 'match.ts'],
  'contract': ['AGENT_CONTRACT.md', 'claude.md', 'devin.md'],
};

const sync = process.argv.includes('--sync');
const tIdx = process.argv.indexOf('--target');
const onlyTarget = tIdx > -1 ? process.argv[tIdx + 1] : null;

const INSTALL_ROOTS = [
  { name: 'codex', root: join(homedir(), '.codex', 'skills') },
  { name: 'claude', root: join(homedir(), '.claude', 'skills') },
].filter(r => !onlyTarget || r.name === onlyTarget);

const canonicalVersion = existsSync(join(SKILL_DIR, 'VERSION'))
  ? readFileSync(join(SKILL_DIR, 'VERSION'), 'utf8').trim() : 'unknown';

let drift = 0, updated = 0, unchanged = 0, added = 0;
const extra = [];

console.log(`== check-update == canonical: ${REPO_ROOT} (v${canonicalVersion})`);

for (const [pkg, files] of Object.entries(PACKAGES)) {
  const canonDir = pkg === 'lib' ? join(REPO_ROOT, 'lib') : join(REPO_ROOT, pkg);
  for (const r of INSTALL_ROOTS) {
    const instDir = join(r.root, pkg);
    if (!existsSync(instDir)) {
      console.log(`  ${r.name}/${pkg}: NOT INSTALLED`);
      if (sync) mkdirSync(instDir, { recursive: true });
      else { drift++; continue; }
    }
    const iv = existsSync(join(instDir, 'VERSION'))
      ? readFileSync(join(instDir, 'VERSION'), 'utf8').trim() : 'none';
    for (const f of files) {
      const canon = join(canonDir, f), inst = join(instDir, f);
      if (!existsSync(canon)) { console.log(`  ${r.name}/${pkg}/${f}: MISSING in canonical`); drift++; continue; }
      const same = existsSync(inst) &&
        readFileSync(canon).equals(readFileSync(inst));
      if (same) { unchanged++; continue; }
      drift++;
      if (sync) {
        const existed = existsSync(inst);
        mkdirSync(dirname(inst), { recursive: true });
        copyFileSync(canon, inst);
        if (existed) { updated++; console.log(`  ${r.name}/${pkg}/${f}: UPDATED`); }
        else { added++; console.log(`  ${r.name}/${pkg}/${f}: ADDED`); }
      } else {
        console.log(`  ${r.name}/${pkg}/${f}: ${existsSync(inst) ? 'DIFFERS' : 'MISSING'}`);
      }
    }
    // installed files outside the canonical set — preserved, reported
    if (existsSync(instDir)) {
      const walk = (d) => readdirSync(d).forEach(e => {
        const p = join(d, e);
        if (statSync(p).isDirectory()) return walk(p);
        const rel = relative(instDir, p).replace(/\\/g, '/');
        if (!files.includes(rel)) extra.push(`${r.name}/${pkg}/${rel}`);
      });
      walk(instDir);
    }
    console.log(`  ${r.name}/${pkg}: installed v${iv} vs canonical v${canonicalVersion}`);
  }
}

if (extra.length) {
  console.log('  EXTRA installed files (preserved, not canonical):');
  extra.forEach(e => console.log(`    ${e}`));
}

if (!sync) {
  console.log(drift === 0
    ? `== IN SYNC — ${unchanged} files identical ==`
    : `== DRIFT — ${drift} file(s) differ. Run: node engines/check-update.mjs --sync ==`);
} else {
  console.log(`== SYNCED — updated:${updated} unchanged:${unchanged} added:${added} extra-preserved:${extra.length} ==`);
}
process.exit(drift === 0 || sync ? 0 : 1);
