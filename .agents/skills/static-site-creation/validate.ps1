# static-site-creation/validate.ps1 -- hard gate for the skill rules.
# Single- and multi-target repos: resolves targets (PLATFORM_CONFIG
# -> apps/ dirs -> expo/electron markers -> web), checks the shared
# contract once, then runs EVERY target's profile checks.
# Run from the APP ROOT (folder containing package.json).
# Prints PASS/FAIL per check; exit 1 if anything fails.
$fail = 0
$GATE_VERSION = "2.5.0"
function Say($m) { Write-Host $m }
$skipDirs = '^(node_modules|dist|build|\.expo|\.next|\.git|coverage)$'

# collect source files without ever descending into node_modules
function Get-SrcFiles($roots, $exts) {
  $out = New-Object System.Collections.Generic.List[object]
  $stack = New-Object System.Collections.Generic.Stack[string]
  foreach ($r in $roots) { if (Test-Path $r) { $stack.Push((Resolve-Path $r).Path) } }
  while ($stack.Count -gt 0) {
    $d = $stack.Pop()
    foreach ($item in Get-ChildItem $d -Force -ErrorAction SilentlyContinue) {
      if ($item.PSIsContainer) {
        if ($item.Name -notmatch $skipDirs) { $stack.Push($item.FullName) }
      } elseif ($item.Extension -match $exts) { $out.Add($item) }
    }
  }
  $out
}
# find dirs by name without descending into node_modules
function Get-Dirs($roots, $names) {
  $out = @()
  $stack = New-Object System.Collections.Generic.Stack[string]
  foreach ($r in $roots) { if (Test-Path $r) { $stack.Push((Resolve-Path $r).Path) } }
  while ($stack.Count -gt 0) {
    $d = $stack.Pop()
    foreach ($item in Get-ChildItem $d -Directory -Force -ErrorAction SilentlyContinue) {
      if ($item.Name -match $names) { $out += $item }
      elseif ($item.Name -notmatch $skipDirs) { $stack.Push($item.FullName) }
    }
  }
  $out
}

Say "== static-site-creation validate =="
if (-not (Test-Path package.json)) { Say "FAIL no package.json -- run from app root"; exit 1 }
$pj = Get-Content package.json -Raw | ConvertFrom-Json
Say ("gate v" + $GATE_VERSION + " | project: " + $pj.name + "@" + $pj.version)

# -- target detection (same order as SKILL.md -> Platform targets) --
$targets = @()
$DIRS = @{}
$pfile = ""
foreach ($c in "src/config/platform.ts", "config/platform.ts") { if (Test-Path $c) { $pfile = $c; break } }
if ($pfile) {
  # declared custom dirs: dirs: { mobile: 'fe/native', ... } (rule 14)
  $dm = Select-String -Path $pfile -Pattern 'dirs *: *\{[^}]*\}' | Select-Object -First 1
  if ($dm) {
    [regex]::Matches($dm.Matches[0].Value, "(web|mobile|desktop) *: *'([^']+)'") | ForEach-Object { $DIRS[$_.Groups[1].Value] = $_.Groups[2].Value }
  }
  $tm = Select-String -Path $pfile -Pattern 'targets *: *\[[^]]*\]' | Select-Object -First 1
  if ($tm) {
    $targets = [regex]::Matches($tm.Matches[0].Value, '(web|mobile|desktop)') | ForEach-Object { $_.Value } | Select-Object -Unique
  }
  if (-not $targets) {
    $pm = Select-String -Path $pfile -Pattern "PLATFORM *= *['`"](web|mobile|desktop)['`"]" | Select-Object -First 1
    if ($pm) { $targets = @($pm.Matches[0].Groups[1].Value) }
  }
  if (-not $targets -and $DIRS.Count -gt 0) { $targets = @($DIRS.Keys) }
}
$pkg = Get-Content package.json -Raw
if (-not $targets -and (Test-Path apps)) {
  foreach ($d in "web", "mobile", "desktop") { if ((Test-Path "apps/$d") -or ($DIRS[$d] -and (Test-Path $DIRS[$d]))) { $targets += $d } }
  $targets = @($targets | Select-Object -Unique)
}
if (-not $targets) {
  if (((Test-Path app.json) -or (Get-ChildItem app.config.* -ErrorAction SilentlyContinue)) -and $pkg -match '"expo"') {
    $targets = @("mobile")
  } elseif ((Test-Path electron) -or (Get-ChildItem electron-builder.* -ErrorAction SilentlyContinue) -or $pkg -match '"electron":') {
    $targets = @("desktop")
  } else {
    $targets = @("web")
  }
}
$targets = @($targets)
# one app lives in apps/<target> too; single = an old repo that is the app itself
$mode = "single"; if ($targets.Count -gt 1 -or (Test-Path "apps/$($targets[0])")) { $mode = "monorepo" }
# GATE_ONLY=web|mobile|desktop: build and test this app alone (version.mjs uses it)
$run = $targets; if ($env:GATE_ONLY) { $run = @($env:GATE_ONLY) }

function DirFor($t) {
  if ($mode -eq "monorepo") {
    if ($DIRS[$t]) { return $DIRS[$t] }
    return "apps/$t"
  }
  return "."
}
$dirlist = ($targets | ForEach-Object { "$_=$(DirFor $_)" }) -join " "
Say ("mode: " + $mode + " | targets: " + ($targets -join ", ") + " | dirs: " + $dirlist)
$scanRoots = @('src', 'app', 'apps', 'electron', 'packages') | Where-Object { Test-Path $_ }

# -- structural floor -- shared contract, once --
if (-not ((Get-SrcFiles @('src') '\.css$' | Where-Object { $_.Name -eq 'tokens.css' }) -or (Test-Path tokens.css))) { Say "FAIL no tokens.css -- design truth missing (rule 4)"; $fail = 1 }
if ($mode -eq "single") {
  if (-not (Get-ChildItem tailwind.config.* -ErrorAction SilentlyContinue)) { Say "FAIL no tailwind.config -- rule 2/4"; $fail = 1 }
} else {
  foreach ($t in $targets) {
    $td = DirFor $t
    if (-not (Test-Path "$td/package.json")) { Say "FAIL $td has no package.json -- targets must run standalone (rule 14)"; $fail = 1 }
    if ($t -ne "desktop" -or (Test-Path "$td/src")) {
      if (-not (Get-ChildItem "$td/tailwind.config.*" -ErrorAction SilentlyContinue)) { Say "FAIL no tailwind.config in $td -- rule 2/4"; $fail = 1 }
    }
  }
}
$hasData = (Get-Dirs @('src', 'apps') '^(data|store|mock|context)$') -or (Get-SrcFiles @('src') '\.ts$' | Where-Object { $_.Name -eq 'mock.ts' })
if (-not $hasData) { Say "FAIL no data layer (data/|store/|mock.ts) -- rule 7"; $fail = 1 }
if (-not (Get-SrcFiles @('src') '\.(ts|tsx|js|jsx)$' | Where-Object { $_.Name -match 'brand' -or $_.FullName -match 'config' })) { Say "WARN no brand config found (rule 6)" }
if (-not $pfile) { Say "WARN no config/platform.ts -- targets detected, not declared (rule 14)" }
# entity mockups must be typed -- every data file should export a type
foreach ($d in (Get-Dirs @('src', 'apps') '^(data|store|mock)$')) {
  Get-ChildItem "$($d.FullName)\*.ts*" -ErrorAction SilentlyContinue | ForEach-Object {
    if (-not (Select-String -Path $_.FullName -Pattern 'export (interface|type|class) ' | Select-Object -First 1)) { Say ("WARN " + $_.Name + " has no exported type (rule 8)") }
  }
}
# env usage must be documented
$envUse = Get-SrcFiles $scanRoots '\.(ts|tsx)$' | Select-String 'import\.meta\.env\.|process\.env\.EXPO_PUBLIC_' | Select-Object -First 1
if ($envUse -and -not (Test-Path .env.example) -and -not (Test-Path .env.sample)) {
  Say "WARN env vars used but no .env.example"
}
# monorepo: no duplicated shared layer inside an app
if ($mode -eq "monorepo") {
  foreach ($t in $targets) {
    $td = DirFor $t
    foreach ($s in "data", "store", "strings") {
      if (Test-Path "$td/src/$s") { Say "WARN $td/src/$s duplicates the shared layer -- contract lives at root src/ (rule 14)" }
    }
    $deep = Get-SrcFiles @("$td/src", "$td/app") '\.(ts|tsx)$' | Select-String "from ['`"](\.\./)+src/(data|strings|config|pages|playground)/" | Select-Object -First 1
    if ($deep) { Say "WARN deep ../../ imports into shared src/ in $td -- use the @shared alias (rule 14)" }
  }
}

$files = Get-SrcFiles $scanRoots '\.(ts|tsx|js|jsx)$'

# -- repo-wide greps (shared contract + every target) --

# 1) hex colors outside tokens/theme files
$hits = $files | Where-Object { $_.Name -notmatch 'tokens\.css|tailwind\.config|\.d\.ts$|presets\.ts$' -and $_.FullName -notmatch '\\theme\\|\\themes\\' } |
  Select-String -Pattern '#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?([0-9a-fA-F]{2})?\b' -ErrorAction SilentlyContinue
if ($hits) { Say "FAIL hex outside tokens:"; $hits | Select-Object -First 15 | ForEach-Object { Say ("  " + $_.Filename + ":" + $_.LineNumber) }; $fail = 1 } else { Say "PASS hex only in tokens" }

# 2) seams respected -- raw platform APIs outside lib/
$hits = $files | Where-Object { $_.FullName -notmatch '\\lib\\' -and $_.Extension -match 'jsx|tsx' } |
  Select-String -Pattern 'localStorage|sessionStorage|fetch\(|document\.|window\.|AsyncStorage' -ErrorAction SilentlyContinue
if ($hits) { Say "FAIL DOM/storage/fetch outside lib/ seams:"; $hits | Select-Object -First 15 | ForEach-Object { Say ("  " + $_.Filename + ":" + $_.LineNumber) }; $fail = 1 } else { Say "PASS seams respected" }

# 2b) electron APIs confined to the electron/ shell — never in UI code
$hits = $files | Where-Object { $_.FullName -notmatch '\\electron\\|\\lib\\' -and $_.Extension -match 'tsx|ts' } |
  Select-String -Pattern 'from [''"]electron|require\([''"]electron' -ErrorAction SilentlyContinue
if ($hits) { Say "FAIL electron imported outside the electron/ shell -- use lib/desktop.ts seam:"; $hits | Select-Object -First 15 | ForEach-Object { Say ("  " + $_.Filename + ":" + $_.LineNumber) }; $fail = 1 } else { Say "PASS electron confined to shell" }

# 3) invented-data smell -- fake placeholders OUTSIDE the data layer
$hits = $files | Where-Object { $_.FullName -notmatch '\\data\\|\\store\\|mock\.tsx?$' } |
  Select-String -Pattern 'lorem|\+91 ?9[0-9]{4} ?[0-9]{5}|example\.com|dummy' -ErrorAction SilentlyContinue
if ($hits) { Say "WARN possible invented data outside data layer (review):"; $hits | Select-Object -First 10 | ForEach-Object { Say ("  " + $_.Filename + ":" + $_.LineNumber) } }

# 3b) inline copy -- natural-language JSX text outside strings/i18n
$hits = $files | Where-Object { $_.FullName -notmatch '\\strings\\|\\i18n\\|\\data\\|\\store\\' -and $_.Extension -match 'jsx|tsx' } |
  Select-String -Pattern '>[A-Za-z][A-Za-z0-9''&.,\-]+ [A-Za-z0-9''&.,\-]+<' -ErrorAction SilentlyContinue |
  Where-Object { $_.Line -notmatch 'import |export |className' }
if ($hits) { Say "WARN possible inline copy outside strings layer (rule 9):"; $hits | Select-Object -First 10 | ForEach-Object { Say ("  " + $_.Filename + ":" + $_.LineNumber) } }

# -- per-target profile checks + build/lint --
foreach ($t in $run) {
  $dir = DirFor $t
  Say ("-- target: " + $t + " (dir: " + $dir + ")")
  $tpkg = ""; if (Test-Path "$dir/package.json") { $tpkg = Get-Content "$dir/package.json" -Raw }

  switch ($t) {
    "mobile" {
      if (-not (Test-Path "$dir/app")) { Say "FAIL mobile target has no $dir/app -- expo-router route map missing (rule 1)"; $fail = 1 }
      if ($tpkg -notmatch '"expo"') { Say "WARN mobile target but expo not in $dir/package.json" }
      $hits = Get-SrcFiles @("$dir/src", "$dir/app") '\.(ts|tsx)$' | Where-Object { $_.FullName -notmatch '\\lib\\' } |
        Select-String -Pattern 'from [''"]expo-' -ErrorAction SilentlyContinue |
        Where-Object { $_.Line -notmatch 'expo-router|expo-status-bar' }
      if ($hits) { Say "FAIL expo-* imports outside lib/platform.ts:"; $hits | Select-Object -First 15 | ForEach-Object { Say ("  " + $_.Filename + ":" + $_.LineNumber) }; $fail = 1 } else { Say "PASS native modules behind seam" }
      $hits = Get-SrcFiles @("$dir/src", "$dir/app") '\.tsx$' | Where-Object { $_.FullName -notmatch '\\lib\\' } |
        Select-String -Pattern 'style=\{\{' -ErrorAction SilentlyContinue
      if ($hits) { Say "WARN style={{}} props -- prefer NativeWind classes (rule 2):"; $hits | Select-Object -First 10 | ForEach-Object { Say ("  " + $_.Filename + ":" + $_.LineNumber) } }
      $stranded = Get-SrcFiles @("$dir/src") '\.tsx$' | Where-Object { $_.FullName -match '\\pages\\' }
      if ($stranded) {
        $names = ($stranded | Select-Object -First 10 | ForEach-Object { $_.Name }) -join ", "
        Say ("WARN mobile target has src/pages -- screens belong in app/ (rule 1): " + $names)
      }
      if (Test-Path "$dir/app") { Say "PASS route map = app/ dir (expo-router)" }
      $buildOk = $false
      if ($tpkg -match '"build"') {
        Push-Location $dir; npm run build 2>&1 | Out-Null; if ($LASTEXITCODE -eq 0) { $buildOk = $true }; Pop-Location
      } elseif (Test-Path "$dir/node_modules/.bin/tsc.cmd") {
        Push-Location $dir; & node_modules/.bin/tsc.cmd --noEmit 2>&1 | Out-Null; if ($LASTEXITCODE -eq 0) { $buildOk = $true }; Pop-Location
      }
      if ($buildOk) { Say "PASS build/typecheck" } else { Say "FAIL build/typecheck ($dir)"; $fail = 1 }
    }
    "desktop" {
      if (-not (Test-Path "$dir/electron")) { Say "FAIL desktop target has no $dir/electron dir (rule 14)"; $fail = 1 }
      if (-not (Get-ChildItem "$dir/electron/main.*" -ErrorAction SilentlyContinue)) { Say "FAIL desktop target missing electron main (rule 14)"; $fail = 1 }
      if (-not (Get-ChildItem -Recurse "$dir/electron" -Filter preload.* -ErrorAction SilentlyContinue)) { Say "FAIL desktop target missing preload (rule 14)"; $fail = 1 }
      if (Test-Path "$dir/src") {
        Say "PASS desktop owns web-profile renderer (repo-wide electron check covers it)"
      } else {
        Say "PASS desktop renderer = apps/web build (no local src/)"
      }
      $hits = Get-ChildItem -Recurse "$dir/electron" -ErrorAction SilentlyContinue |
        Select-String -Pattern 'nodeIntegration: *true|contextIsolation: *false' -ErrorAction SilentlyContinue
      if ($hits) { Say "FAIL insecure electron webPreferences:"; $hits | Select-Object -First 10 | ForEach-Object { Say ("  " + $_.Filename + ":" + $_.LineNumber) }; $fail = 1 } else { Say "PASS electron shell hardened" }
      Push-Location $dir; npm run build 2>&1 | Out-Null; $ok = ($LASTEXITCODE -eq 0); Pop-Location
      if ($ok) { Say "PASS build" } else { Say "FAIL build ($dir)"; $fail = 1 }
    }
    "web" {
      if (Test-Path "$dir/src/pages") {
        $orphans = @()
        $pfiles = Get-SrcFiles @("$dir/src") '\.(ts|tsx)$'
        Get-ChildItem -Recurse "$dir/src/pages" -Include *.tsx,*.jsx -ErrorAction SilentlyContinue | ForEach-Object {
          $base = $_.BaseName
          $inRouter = Get-ChildItem "$dir/src/App.*","$dir/src/main.*" -ErrorAction SilentlyContinue | Select-String -Pattern "\b$base\b" | Select-Object -First 1
          $imported = $pfiles | Select-String -Pattern "from ['`"].*$base" | Select-Object -First 1
          if (-not $inRouter -and -not $imported) { $orphans += $_.FullName }
        }
        if ($orphans) { Say ("WARN possible orphan pages (check routes): " + ($orphans -join ", ")) }
      }
      Say "PASS route scan done"
      Push-Location $dir; npm run build 2>&1 | Out-Null; $ok = ($LASTEXITCODE -eq 0); Pop-Location
      if ($ok) { Say "PASS build" } else { Say "FAIL build ($dir)"; $fail = 1 }
    }
  }

  if ($tpkg -match '"lint"') {
    Push-Location $dir; npm run lint 2>&1 | Out-Null; $ok = ($LASTEXITCODE -eq 0); Pop-Location
    if ($ok) { Say ("PASS lint (" + $t + ")") } else { Say ("FAIL lint (" + $t + ")"); $fail = 1 }
  }
  # P1 regression floor -- a missing suite is PENDING, never PASS
  if ($tpkg -match '"test" *:') {
    Push-Location $dir; npm test 2>&1 | Out-Null; $ok = ($LASTEXITCODE -eq 0); Pop-Location
    if ($ok) { Say ("PASS tests (" + $t + ")") } else { Say ("FAIL tests (" + $t + ")"); $fail = 1 }
  } else {
    Say ("FAIL no test suite in " + $dir + " -- missing suite = PENDING (P1)"); $fail = 1
  }
}

# -- platform isolation -- in-flight task scope (mandatory guardrail) --
# If a tasks/ ledger exists, every active/review task's changes must be
# inside its claimed scope; protected dirs are a hard FAIL.
if ((Test-Path tasks) -and (Get-Command node -ErrorAction SilentlyContinue)) {
  $teng = ""
  foreach ($c in @((Join-Path $PSScriptRoot "engines\tasks.mjs"),
                   (Join-Path $HOME ".codex\skills\static-site-creation\engines\tasks.mjs"),
                   (Join-Path $HOME ".claude\skills\static-site-creation\engines\tasks.mjs"))) {
    if (Test-Path $c) { $teng = $c; break }
  }
  if ($teng) {
    node $teng gate --cwd $PWD 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) {
      Say "PASS platform isolation (tasks gate)"
    } else {
      Say "FAIL platform isolation -- out-of-scope/protected-dir changes:"
      node $teng gate --cwd $PWD 2>&1 | Select-String -Pattern '^  |FAIL' | Select-Object -First 15 | ForEach-Object { Say $_.Line }
      $fail = 1
    }
  } else {
    Say "WARN tasks/ ledger exists but tasks.mjs engine not found -- isolation UNCHECKED"
  }
}

# -- the plan and the code match -- pages, components, entities, layouts --
# GATE_STAGE=commit (set by the pre-commit hook) accepts unfinished work,
# never wrong work. Without it every page must exist and be seen working.
$ceng = ""
foreach ($c in @((Join-Path $PSScriptRoot "engines\contract.mjs"),
                 (Join-Path $HOME ".codex\skills\static-site-creation\engines\contract.mjs"),
                 (Join-Path $HOME ".claude\skills\static-site-creation\engines\contract.mjs"))) {
  if (Test-Path $c) { $ceng = $c; break }
}
$step = "done"; if ($env:GATE_STAGE -eq "commit") { $step = "check" }
if (-not $ceng) { Say "FAIL plan cannot be checked -- contract.mjs engine not found"; $fail = 1 }
else {
  $only = @(); if ($env:GATE_ONLY) { $only = @("--target", $env:GATE_ONLY) }
  $cout = @(node $ceng $step --cwd $PWD @only)
  if ($LASTEXITCODE -eq 0) { Say ("PASS plan and code match -- " + $cout[-1]) }
  else { Say "FAIL plan and code do not match:"; $cout | Select-Object -First 40 | ForEach-Object { Say $_ }; Say $cout[-1]; $fail = 1 }
}

# -- the version record: which version of each app is how far, on which commits --
# GATE_RECORD=skip is set by version.mjs itself, which runs this gate before it writes "done".
if ($ceng -and $env:GATE_RECORD -ne "skip") {
  $final = @("--final"); if ($env:GATE_STAGE -eq "commit") { $final = @() }
  $vout = @(node (Join-Path (Split-Path $ceng) "version.mjs") check --cwd $PWD @final)
  if ($LASTEXITCODE -eq 0) { Say ("PASS version record -- " + $vout[-1]) }
  else { Say "FAIL version record:"; $vout | Select-Object -First 20 | ForEach-Object { Say $_ }; $fail = 1 }
}

# -- rules status -- enforcement visibility (every run) --
Say "-- rules status --"
Say "ENFORCED (gate-checked): hex-in-tokens(r4) seams(r11) electron-confined(r11/14) expo-seam(r11) electron-hardened(r14) structure(r1/14) build+lint(r12) tests(P1) platform-isolation(P2/P4) plan+approval+pages+components+playground+layouts+entities+responsive+app-folders(contract.mjs) version-record+one-app-at-a-time(version.mjs)"
Say "WARN (flagged, not blocking): brand-config(r6) platform-declared(r14) typed-entities(r8) env-docs invented-data(r7) inline-copy(r9) orphans(r1) style-props(r2) dup-shared(r14) deep-imports(r14)"
Say "UNCHECKED (contract only -- agent honesty): documents-really-read visual-quality dark-mode(r5) loading-states(r13) strings-depth(r9) persist-injection(r11) docs/branches(handoff)"

if ($fail -eq 0) { Say ("== ALL CHECKS PASS (" + $mode + ": " + ($targets -join ", ") + ") ==") } else { Say "== PENDING -- violations open (ALL OR NONE) ==" }
exit $fail
