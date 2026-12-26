#!/usr/bin/env node
/**
 * engines/cloud.mjs — cloud-ready project lifecycle engine.
 *
 * Provider-independent: every op is scoped under --root/<projectId>/
 * (client isolation is hard — nothing writes outside the project
 * dir). Secrets are env-key driven; values are never printed or
 * committed. Deploy 'static' copies artifacts to a versioned store;
 * 'command' shells a user-supplied provider command — never assumes
 * credentials exist; missing ones are reported, not invented.
 *
 *   scaffold --project P --targets web,mobile,desktop [--root DIR]
 *            [--dirs web:fe/web,mobile:fe/native]
 *   build    --project P [--targets a,b] [--root DIR]
 *   secrets  check --project P [--file .env.example]
 *   deploy   --project P --target T --provider static|command
 *            [--version V] [--cmd "..."]
 *   release  --project P --version V [--notes "..."]
 *   history  --project P
 *   rollback --project P --target T --to <version>
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join, resolve, sep } from 'node:path';

const argv = process.argv.slice(2);
const CMD = argv[0];
const arg = (k, d = null) => { const i = argv.indexOf(k); return i > -1 ? argv[i + 1] : d; };
const has = (k) => argv.includes(k);
const PROJECT = arg('--project');
const ROOT = resolve(arg('--root', 'projects'));
const PDIR = PROJECT ? join(ROOT, PROJECT) : null;

const fail = (m) => { console.log(`FAIL ${m}`); process.exit(1); };
const iso = () => new Date().toISOString();
const stamp = () => iso().replace(/[:.]/g, '-');

function needProject() {
  if (!PROJECT) fail('--project <id> required');
  // client isolation: resolved project dir must stay under ROOT
  if (!resolve(PDIR).startsWith(resolve(ROOT) + sep))
    fail(`project dir escapes --root (${PDIR})`);
}
function needDir() { needProject(); if (!existsSync(PDIR)) fail(`project ${PROJECT} not scaffolded under ${ROOT}`); }
const w = (p, s) => { mkdirSync(resolve(p, '..'), { recursive: true }); writeFileSync(p, s); };
const log = (name, obj) => w(join(PDIR, '.cloud', `${name}.json`), JSON.stringify({ at: iso(), ...obj }, null, 2));

const TARGET_TPL = {
  web: {
    build: 'npm run build',
    pkg: (id) => ({ name: `${id}-web`, private: true, scripts: { dev: 'vite', build: 'vite build', test: 'vitest run --passWithNoTests' }, dependencies: { react: '^18.3.1', 'react-dom': '^18.3.1' }, devDependencies: { vite: '^5.4.0', typescript: '^5.5.0' } }),
  },
  mobile: {
    build: 'npx tsc --noEmit',
    pkg: (id) => ({ name: `${id}-mobile`, private: true, scripts: { start: 'expo start', build: 'tsc --noEmit', test: 'vitest run --passWithNoTests' }, dependencies: { expo: '~51.0.0', react: '^18.3.1', 'react-native': '0.74.0' }, devDependencies: { typescript: '^5.5.0' } }),
  },
  desktop: {
    build: 'npm run build',
    pkg: (id) => ({ name: `${id}-desktop`, private: true, scripts: { dev: 'electron .', build: 'electron-builder --dir', test: 'vitest run --passWithNoTests' }, devDependencies: { electron: '^31.0.0', typescript: '^5.5.0' } }),
  },
};

switch (CMD) {
  case 'scaffold': {
    needProject();
    if (existsSync(PDIR)) fail(`${PDIR} exists — scaffold is non-destructive; use update tasks`);
    const targets = (arg('--targets', 'web')).split(',').filter(Boolean);
    const dirs = {};
    for (const kv of (arg('--dirs', '') || '').split(',').filter(Boolean)) {
      const [k, v] = kv.split(':'); dirs[k] = v;
    }
    const multi = targets.length > 1;
    const srcRoot = multi ? join(PDIR, 'src') : join(PDIR, 'src');
    // shared contract (root src/ in monorepo; src/ in flat layout)
    for (const d of ['data', 'store', 'lib', 'strings', 'config', 'tests']) mkdirSync(join(srcRoot, d), { recursive: true });
    w(join(srcRoot, 'config', 'platform.ts'),
      `export const PLATFORM_CONFIG = {\n  targets: ${JSON.stringify(targets)} as const,\n  default: '${targets[0]}',\n` +
      (Object.keys(dirs).length ? `  dirs: ${JSON.stringify(dirs)},\n` : '') + `};\n`);
    w(join(srcRoot, 'config', 'tokens.css'), ':root {\n  --primary: #1f6feb;\n  --bg: #ffffff;\n  --fg: #111111;\n}\n');
    w(join(srcRoot, 'strings', 'en.json'), JSON.stringify({ app: { name: PROJECT } }, null, 2));
    w(join(srcRoot, 'lib', 'persist.ts'), '// canonical persistence seam — inject backend adapter here\nexport const persist = { get: async (_k: string) => null as unknown, set: async (_k: string, _v: unknown) => {} };\n');
    w(join(PDIR, '.env.example'), '# Copy to .env and fill real values — never commit .env\nAPI_BASE_URL=\n');
    w(join(PDIR, '.gitignore'), 'node_modules/\ndist/\n.env\n.cloud/\n');
    // per-target apps
    for (const t of targets) {
      const tpl = TARGET_TPL[t]; if (!tpl) fail(`unknown target ${t}`);
      const dir = join(PDIR, dirs[t] || (multi ? `apps/${t}` : '.'));
      w(join(dir, 'package.json'), JSON.stringify(tpl.pkg(PROJECT), null, 2));
      mkdirSync(join(dir, t === 'desktop' ? 'electron' : 'src'), { recursive: true });
    }
    if (multi) w(join(PDIR, 'package.json'), JSON.stringify({ name: PROJECT, private: true, workspaces: targets.map(t => dirs[t] || `apps/${t}`) }, null, 2));
    // environment.yaml — declarative-repo-setup blueprint
    w(join(PDIR, 'environment.yaml'), [
      `# environment.yaml — Devin snapshot-setup blueprint`,
      `project: ${PROJECT}`,
      `targets: [${targets.join(', ')}]`,
      `steps:`,
      ...targets.map(t => `  - name: install ${t}\n    workdir: ${dirs[t] || (multi ? `apps/${t}` : '.')}\n    command: npm install`),
      `  - name: validate\n    workdir: .\n    command: node engines/test-runner.mjs --cwd .`,
      ``,
    ].join('\n'));
    mkdirSync(join(PDIR, '.cloud'), { recursive: true });
    log('scaffold', { project: PROJECT, targets, dirs });
    console.log(`scaffolded ${PROJECT} -> ${PDIR}  targets: ${targets.join(', ')}`);
    break;
  }
  case 'build': {
    needDir();
    const cfg = join(PDIR, 'src', 'config', 'platform.ts');
    let targets = (arg('--targets', '') || '').split(',').filter(Boolean);
    let dirs = {};
    if (existsSync(cfg)) {
      const m = readFileSync(cfg, 'utf8');
      if (!targets.length) { const t = m.match(/targets:\s*\[([^\]]*)\]/); targets = t ? t[1].split(',').map(s => s.replace(/['"\s]/g, '')).filter(Boolean) : []; }
      const dm = m.match(/dirs:\s*\{([^}]*)\}/);
      if (dm) for (const kv of dm[1].split(',')) { const [k, v] = kv.split(':'); if (k && v) dirs[k.trim().replace(/['"]/g, '')] = v.trim().replace(/['"]/g, ''); }
    }
    if (!targets.length) targets = ['web'];
    const multi = targets.length > 1;
    for (const t of targets) {
      const dir = join(PDIR, dirs[t] || (multi ? `apps/${t}` : '.'));
      const tpl = TARGET_TPL[t];
      if (!existsSync(join(dir, 'package.json'))) { console.log(`  ${t}: SKIP — no package.json`); continue; }
      if (!existsSync(join(dir, 'node_modules'))) {
        console.log(`  ${t}: installing...`);
        try { execSync('npm install --silent', { cwd: dir, stdio: 'inherit' }); }
        catch { log(`build-${t}`, { target: t, status: 'FAIL', step: 'install' }); console.log(`  ${t}: FAIL install`); continue; }
      }
      try {
        execSync(tpl.build, { cwd: dir, stdio: 'inherit' });
        log(`build-${t}`, { target: t, status: 'PASS', cmd: tpl.build });
        console.log(`  ${t}: BUILD PASS`);
      } catch {
        log(`build-${t}`, { target: t, status: 'FAIL', cmd: tpl.build });
        console.log(`  ${t}: BUILD FAIL (log: .cloud/build-${t}.json)`);
      }
    }
    break;
  }
  case 'secrets': {
    needDir();
    if (argv[1] !== 'check') fail('secrets <check>');
    const f = join(PDIR, arg('--file', '.env.example'));
    if (!existsSync(f)) fail(`no ${arg('--file', '.env.example')} — declare required keys first`);
    const keys = readFileSync(f, 'utf8').split('\n')
      .map(l => l.trim()).filter(l => l && !l.startsWith('#'))
      .map(l => l.split('=')[0]);
    let missing = 0;
    for (const k of keys) {
      const set = !!process.env[k];
      console.log(`  ${k}: ${set ? 'SET' : 'MISSING'}`);
      if (!set) missing++;
    }
    console.log(missing ? `== ${missing} credential(s) missing — report them, never invent values ==` : '== all declared secrets set ==');
    break;
  }
  case 'deploy': {
    needDir();
    const target = arg('--target') || fail('--target required');
    const provider = arg('--provider') || fail('--provider static|command required');
    const version = arg('--version', stamp());
    const artifact = join(PDIR, 'dist', target);
    const src = existsSync(artifact) && readdirSync(artifact).length
      ? artifact
      : (existsSync(join(PDIR, target === 'web' ? 'apps/web/dist' : `apps/${target}/dist`)) ? join(PDIR, `apps/${target}/dist`) : null);
    if (!src) fail(`no built artifacts for ${target} — build first`);
    const store = join(PDIR, 'deploys', target, version);
    if (provider === 'static') {
      mkdirSync(store, { recursive: true });
      cpSync(src, store, { recursive: true });
      // 'current' pointer — only after successful copy
      const cur = join(PDIR, 'deploys', target, 'current');
      rmSync(cur, { recursive: true, force: true });
      cpSync(store, cur, { recursive: true });
      log(`deploy-${target}-${version}`, { target, provider, version, src, store });
      console.log(`deployed ${PROJECT}/${target} v${version} -> deploys/${target}/${version} (current updated)`);
    } else if (provider === 'command') {
      const cmd = arg('--cmd') || fail('--cmd required for provider=command');
      try {
        execSync(cmd, { cwd: PDIR, stdio: 'inherit', env: { ...process.env, ARTIFACT_DIR: src, PROJECT_ID: PROJECT, RELEASE_VERSION: version } });
        log(`deploy-${target}-${version}`, { target, provider: 'command', version });
        console.log(`deploy command OK for ${target} v${version}`);
      } catch { fail(`deploy command failed — check provider credentials (secrets check)`); }
    } else fail(`unknown provider ${provider} — adapters: static | command`);
    break;
  }
  case 'release': {
    needDir();
    const v = arg('--version') || fail('--version required');
    let commit = null;
    try { commit = execSync('git rev-parse --short HEAD', { cwd: PDIR, encoding: 'utf8' }).trim(); } catch {}
    const rel = { project: PROJECT, version: v, commit, at: iso(), notes: arg('--notes', ''), deploys: {} };
    const droot = join(PDIR, 'deploys');
    if (existsSync(droot)) for (const t of readdirSync(droot)) {
      const td = join(droot, t);
      if (statSync(td).isDirectory()) rel.deploys[t] = readdirSync(td).filter(x => x !== 'current');
    }
    mkdirSync(join(PDIR, 'releases'), { recursive: true });
    w(join(PDIR, 'releases', `${v}.json`), JSON.stringify(rel, null, 2));
    try { execSync(`git tag -f release/${PROJECT}/${v}`, { cwd: PDIR }); } catch {}
    console.log(`release ${v} recorded (commit ${commit || 'n/a'}, tag release/${PROJECT}/${v})`);
    break;
  }
  case 'manifest': {
    needDir();
    // one release manifest: platform versions + shared-core fingerprint
    const crypto = await import('node:crypto');
    const coreSrc = join(PDIR, 'src');
    const h = crypto.createHash('sha1');
    const walk = (d) => readdirSync(d, { withFileTypes: true }).forEach(e => {
      const p = join(d, e.name);
      if (e.isDirectory()) return walk(p);
      h.update(e.name); h.update(readFileSync(p));
    });
    if (existsSync(coreSrc)) walk(coreSrc);
    const coreVersion = h.digest('hex').slice(0, 12);
    const pkg = (d) => existsSync(join(d, 'package.json')) ? JSON.parse(readFileSync(join(d, 'package.json'), 'utf8')).version || '0.0.0' : null;
    const manifest = {
      project: PROJECT, at: iso(), coreVersion,
      platforms: {
        web: { version: pkg(join(PDIR, 'apps/web')) || pkg(PDIR), method: 'redeploy' },
        mobile: { version: pkg(join(PDIR, 'apps/mobile')), method: 'ota|native-rebuild (impact decides)' },
        desktop: { version: pkg(join(PDIR, 'apps/desktop')), method: 'installer+electron-updater' },
      },
      releases: existsSync(join(PDIR, 'releases'))
        ? readdirSync(join(PDIR, 'releases')).filter(f => /^\d.*\.json$/.test(f)).map(f => f.replace('.json', '')) : [],
    };
    w(join(PDIR, 'releases', 'manifest.json'), JSON.stringify(manifest, null, 2));
    console.log(JSON.stringify(manifest, null, 2));
    break;
  }
  case 'update-status': {
    needDir();
    const mf = join(PDIR, 'releases', 'manifest.json');
    const imp = join(PDIR, '.impact', 'IMPACT.json');
    if (!existsSync(mf)) fail('no manifest — run cloud.mjs manifest first');
    const m = JSON.parse(readFileSync(mf, 'utf8'));
    console.log(`core: ${m.coreVersion}`);
    for (const [t, p] of Object.entries(m.platforms))
      console.log(`  ${t}: v${p.version || '?'} via ${p.method}`);
    if (existsSync(imp)) {
      const i = JSON.parse(readFileSync(imp, 'utf8'));
      if (i.updateMethods) for (const [t, meth] of Object.entries(i.updateMethods))
        console.log(`  pending ${t}: ${meth}`);
    }
    break;
  }
  case 'history': {
    needDir();
    const rel = join(PDIR, 'releases');
    if (existsSync(rel)) for (const f of readdirSync(rel)) {
      const r = JSON.parse(readFileSync(join(rel, f), 'utf8'));
      console.log(`${r.version}  ${r.at}  commit:${r.commit || 'n/a'}  deploys:${Object.entries(r.deploys).map(([t, vs]) => `${t}[${vs.join(',')}]`).join(' ')}`);
    }
    if (!existsSync(rel) || !readdirSync(rel).length) console.log('(no releases)');
    break;
  }
  case 'rollback': {
    needDir();
    const target = arg('--target') || fail('--target required');
    const to = arg('--to') || fail('--to <version> required');
    const store = join(PDIR, 'deploys', target, to);
    if (!existsSync(store)) fail(`no deploy ${target}@${to} to roll back to`);
    const cur = join(PDIR, 'deploys', target, 'current');
    rmSync(cur, { recursive: true, force: true });
    cpSync(store, cur, { recursive: true });
    log(`rollback-${target}`, { target, to });
    console.log(`rolled back ${PROJECT}/${target} -> ${to}`);
    break;
  }
  case 'verify-delivery': {
    // post-release proof: probe the actual delivery endpoint per platform.
    //   web     --web-url <url>       index.html must be reachable (2xx)
    //   desktop --feed <latest.yml>   feed must serve latest.yml (version parsed)
    //   mobile  --update-url <url>    update manifest must be reachable
    needDir();
    const checks = [];
    const webUrl = arg('--web-url');
    const feed = arg('--feed');
    const updateUrl = arg('--update-url');
    const probe = async (name, url) => {
      try {
        const r = await fetch(url, { redirect: 'follow' });
        const body = await r.text();
        checks.push({ name, url, status: r.status, ok: r.status >= 200 && r.status < 400, bytes: body.length, body });
      } catch (e) {
        checks.push({ name, url, status: 0, ok: false, error: String(e) });
      }
    };
    if (webUrl) await probe('web', webUrl);
    if (feed) await probe('desktop-feed', feed);
    if (updateUrl) await probe('mobile-ota', updateUrl);
    if (!checks.length) fail('nothing to verify — pass --web-url and/or --feed and/or --update-url');
    let failN = 0;
    for (const c of checks) {
      if (c.name === 'desktop-feed' && c.ok) {
        const m = c.body.match(/^version:\s*(\S+)/m);
        c.detail = `feed version: ${m ? m[1] : 'unparsed'}`;
      }
      if (!c.ok) failN++;
      console.log(`${c.ok ? 'PASS' : 'FAIL'} ${c.name} — ${c.url} [${c.status}${c.detail ? `, ${c.detail}` : ''}]`);
    }
    log('verify-delivery', { checks: checks.map(({ body, ...rest }) => rest) });
    console.log(failN ? `verify-delivery FAIL (${failN})` : 'verify-delivery PASS — all probed endpoints deliver');
    process.exit(failN ? 1 : 0);
  }
  default:
    console.log('usage: cloud.mjs <scaffold|build|secrets check|deploy|release|history|rollback|manifest|update-status|verify-delivery> [opts]');
    process.exit(1);
}
