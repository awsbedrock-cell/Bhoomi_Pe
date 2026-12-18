# static-site-creation/validate.ps1 — hard gate for the skill rules.
# Run from the SITE ROOT (folder containing src/ + package.json).
# Prints PASS/FAIL per check; exit 1 if anything fails.
$fail = 0
function Say($m) { Write-Host $m }

Say "== static-site-creation validate =="

# 0) structural floor — pieces without which nothing is compliant
if (-not (Test-Path package.json)) { Say "FAIL no package.json — run from site root"; exit 1 }
if (-not (Get-ChildItem -Recurse src -Filter tokens.css -ErrorAction SilentlyContinue)) { Say "FAIL no tokens.css — design truth missing (rule 4)"; $fail = 1 }
if (-not (Get-ChildItem tailwind.config.* -ErrorAction SilentlyContinue)) { Say "FAIL no tailwind.config — rule 2/4"; $fail = 1 }
$hasData = (Get-ChildItem -Recurse src -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -match '^(data|store|mock|context)$' }) -or (Get-ChildItem -Recurse src -Filter mock.ts -ErrorAction SilentlyContinue)
if (-not $hasData) { Say "FAIL no data layer (data/|store/|mock.ts) — rule 7"; $fail = 1 }
if (-not (Get-ChildItem -Recurse src -Include *brand* -ErrorAction SilentlyContinue)) { Say "WARN no brand config found (rule 6)" }
# entity mockups must be typed — every data file should export a type
$dirs = Get-ChildItem -Recurse src -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -match '^(data|store|mock)$' }
foreach ($d in $dirs) {
  Get-ChildItem "$($d.FullName)\*.ts* " -ErrorAction SilentlyContinue | ForEach-Object {
    if (-not (Select-String -Path $_.FullName -Pattern 'export (interface|type|class) ' -Quiet)) { Say ("WARN " + $_.Name + " has no exported type (rule 8)") }
  }
}
# env usage must be documented
if ((Get-ChildItem -Recurse src -Include *.ts,*.tsx | Select-String 'import\.meta\.env\.' -Quiet) -and -not (Test-Path .env.example) -and -not (Test-Path .env.sample)) {
  Say "WARN import.meta.env used but no .env.example"
}

$files = Get-ChildItem -Recurse src -Include *.ts,*.tsx,*.js,*.jsx -ErrorAction SilentlyContinue

# 1) hex colors outside tokens/theme files
$hits = $files | Where-Object { $_.Name -notmatch 'tokens\.css|tailwind\.config|\.d\.ts$|presets\.ts$' -and $_.FullName -notmatch '\\theme\\|\\themes\\' } |
  Select-String -Pattern '#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?([0-9a-fA-F]{2})?\b' -ErrorAction SilentlyContinue
if ($hits) { Say "FAIL hex outside tokens:"; $hits | Select-Object -First 15 | ForEach-Object { Say ("  " + $_.Filename + ":" + $_.LineNumber) }; $fail = 1 } else { Say "PASS hex only in tokens" }

# 2) DOM/storage/fetch inside components or pages (seams live in lib/)
$hits = $files | Where-Object { $_.FullName -notmatch '\\lib\\' } |
  Select-String -Pattern 'localStorage|sessionStorage|fetch\(|document\.|window\.' -ErrorAction SilentlyContinue
if ($hits) { Say "FAIL DOM/storage/fetch outside lib/ seams:"; $hits | Select-Object -First 15 | ForEach-Object { Say ("  " + $_.Filename + ":" + $_.LineNumber) }; $fail = 1 } else { Say "PASS seams respected" }

# 3) invented-data smell — fake placeholders OUTSIDE the data layer
#    (data/ store/ mock.ts are allowed to carry demo rows by design)
$hits = $files | Where-Object { $_.FullName -notmatch '\\data\\|\\store\\|mock\.tsx?$' } |
  Select-String -Pattern 'lorem|\+91 ?9[0-9]{4} ?[0-9]{5}|example\.com|dummy' -ErrorAction SilentlyContinue
if ($hits) { Say "WARN possible invented data outside data layer (review):"; $hits | Select-Object -First 10 | ForEach-Object { Say ("  " + $_.Filename + ":" + $_.LineNumber) } }

# 3b) inline copy — natural-language JSX text outside strings/i18n
#    layer (only literals that look like real copy: start with a
#    letter, contain a space — skips selectors/syntax)
$hits = $files | Where-Object { $_.FullName -notmatch '\\strings\\|\\i18n\\|\\data\\|\\store\\' -and $_.Extension -match 'jsx|tsx' } |
  Select-String -Pattern '>[A-Za-z][A-Za-z0-9''&.,\-]+ [A-Za-z0-9''&.,\-]+<' -ErrorAction SilentlyContinue |
  Where-Object { $_.Line -notmatch 'import |export |className' }
if ($hits) { Say "WARN possible inline copy outside strings layer (rule 9):"; $hits | Select-Object -First 10 | ForEach-Object { Say ("  " + $_.Filename + ":" + $_.LineNumber) } }

# 4) build + lint
if (Test-Path package.json) {
  npm run build 2>&1 | Out-Null
  if ($LASTEXITCODE -eq 0) { Say "PASS npm run build" } else { Say "FAIL npm run build"; $fail = 1 }
  $pkg = Get-Content package.json -Raw
  if ($pkg -match '"lint"') {
    npm run lint 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) { Say "PASS lint" } else { Say "FAIL lint"; $fail = 1 }
  }
} else { Say "WARN no package.json at cwd — run from site root"; $fail = 1 }

if ($fail -eq 0) { Say "== ALL CHECKS PASS ==" } else { Say "== PENDING — violations open (ALL OR NONE) ==" }
exit $fail
