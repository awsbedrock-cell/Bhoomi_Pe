#!/usr/bin/env bash
# static-site-creation/validate.sh — hard gate for the skill rules.
# Single- and multi-target repos: resolves targets (PLATFORM_CONFIG
# → apps/ dirs → expo/electron markers → web), checks the shared
# contract once, then runs EVERY target's profile checks.
# Run from the APP ROOT (the folder containing package.json).
# Prints PASS/FAIL per check; exit 1 if anything fails.
fail=0
GATE_VERSION="2.5.0"
say() { printf '%s\n' "$*"; }
EXCL="--exclude-dir=node_modules --exclude-dir=dist --exclude-dir=build --exclude-dir=.expo --exclude-dir=.next --exclude-dir=.git --exclude-dir=coverage"

say "== static-site-creation validate =="
if [ ! -f package.json ]; then say "FAIL no package.json — run from app root"; exit 1; fi
pn=$(grep -oE '"name" *: *"[^"]+"' package.json | head -1 | grep -oE '"[^"]+"$' | tr -d '"')
pv=$(grep -oE '"version" *: *"[^"]+"' package.json | head -1 | grep -oE '"[^"]+"$' | tr -d '"')
say "gate v$GATE_VERSION | project: ${pn:-?}@${pv:-?}"

# ── target detection (same order as SKILL.md → Platform targets) ──
targets=""
pfile=""
for c in src/config/platform.ts config/platform.ts; do [ -f "$c" ] && pfile="$c" && break; done
# declared custom dirs: dirs: { mobile: 'fe/native', ... } (rule 14)
declare -A DIRS
if [ -n "$pfile" ]; then
  dblock=$(grep -oE 'dirs *: *\{[^}]*\}' "$pfile" | head -1)
  if [ -n "$dblock" ]; then
    while read -r kv; do
      k=$(echo "$kv" | grep -oE '^(web|mobile|desktop)')
      v=$(echo "$kv" | grep -oE "'[^']+'" | tr -d "'")
      [ -n "$k" ] && [ -n "$v" ] && DIRS[$k]="$v"
    done < <(echo "$dblock" | grep -oE "(web|mobile|desktop) *: *'[^']+'")
  fi
  tline=$(grep -oE 'targets *: *\[[^]]*\]' "$pfile" | head -1)
  [ -n "$tline" ] && targets=$(echo "$tline" | grep -oE '(web|mobile|desktop)' | tr '\n' ' ')
  if [ -z "$targets" ]; then
    pv=$(grep -oE "PLATFORM *= *['\"](web|mobile|desktop)['\"]" "$pfile" | grep -oE '(web|mobile|desktop)' | head -1)
    [ -n "$pv" ] && targets="$pv "
  fi
  [ -z "$targets" ] && [ ${#DIRS[@]} -gt 0 ] && targets="${!DIRS[@]}"
fi
if [ -z "$targets" ] && [ -d apps ]; then
  for d in web mobile desktop; do
    [ -d "apps/$d" ] && targets="$targets$d "
    [ -n "${DIRS[$d]}" ] && [ -d "${DIRS[$d]}" ] && targets="$targets$d "
  done
  targets=$(echo $targets | tr ' ' '\n' | sort -u | tr '\n' ' ')
fi
if [ -z "$targets" ]; then
  if { [ -f app.json ] || ls app.config.* >/dev/null 2>&1; } && grep -q '"expo"' package.json; then
    targets=mobile
  elif [ -d electron ] || ls electron-builder.* >/dev/null 2>&1 || grep -q '"electron":' package.json; then
    targets=desktop
  else
    targets=web
  fi
fi
targets=$(echo $targets)
n=$(set -- $targets; echo $#)
# one app lives in apps/<target> too; single = an old repo that is the app itself
mode=single; { [ "$n" -gt 1 ] || [ -d "apps/$targets" ]; } && mode=monorepo
# GATE_ONLY=web|mobile|desktop: build and test this app alone (version.mjs uses it)
run="${GATE_ONLY:-$targets}"

# target's app dir — declared dirs override, else apps/<t>
dirfor() {
  if [ "$mode" = monorepo ]; then
    [ -n "${DIRS[$1]}" ] && echo "${DIRS[$1]}" || echo "apps/$1"
  else echo "."; fi
}
dirlist=""
for t in $targets; do dirlist="$dirlist $t=$(dirfor $t)"; done
say "mode: $mode | targets: $targets | dirs:$dirlist"

# dirs the repo-wide greps scan (only what exists)
scan=""
for d in src app apps electron packages; do [ -d "$d" ] && scan="$scan $d"; done

# ── structural floor — shared contract, once ──
[ -f tokens.css ] || [ -f src/tokens.css ] || [ -f src/styles/tokens.css ] || \
  find src apps -maxdepth 4 -name 'tokens.css' -not -path '*/node_modules/*' 2>/dev/null | grep -q . || \
  { say "FAIL no tokens.css — design truth missing (rule 4)"; fail=1; }
if [ "$mode" = single ]; then
  ls tailwind.config.* >/dev/null 2>&1 || { say "FAIL no tailwind.config — rule 2/4"; fail=1; }
else
  for t in $targets; do
    td=$(dirfor "$t")
    [ -f "$td/package.json" ] || { say "FAIL $td has no package.json — targets must run standalone (rule 14)"; fail=1; }
    # tailwind config required where UI lives: web/mobile always; desktop only with its own renderer
    if [ "$t" != desktop ] || [ -d "$td/src" ]; then
      ls "$td"/tailwind.config.* >/dev/null 2>&1 || { say "FAIL no tailwind.config in $td — rule 2/4"; fail=1; }
    fi
  done
fi
find src -type d \( -name data -o -name store -o -name mock -o -name context \) -not -path '*/node_modules/*' 2>/dev/null | grep -q . || \
  find src -name 'mock.ts' 2>/dev/null | grep -q . || \
  { [ "$mode" = monorepo ] && find apps -type d \( -name data -o -name store -o -name mock \) -not -path '*/node_modules/*' 2>/dev/null | grep -q .; } || \
  { say "FAIL no data layer (data/|store/|mock.ts) — rule 7"; fail=1; }
find src -type f \( -iname '*brand*' -o -path '*config*' \) -not -path '*/node_modules/*' 2>/dev/null | grep -q . || say "WARN no brand config found (rule 6)"
[ -z "$pfile" ] && say "WARN no config/platform.ts — targets detected, not declared (rule 14)"
# entity mockups must be typed — every data file should export a type
for d in $(find src apps -type d \( -name data -o -name store -o -name mock \) -not -path '*/node_modules/*' 2>/dev/null); do
  for f in "$d"/*.ts "$d"/*.tsx; do
    [ -f "$f" ] || continue
    grep -qE 'export (interface|type|class) ' "$f" || say "WARN $f has no exported type (rule 8)"
  done
done
# env usage must be documented
if grep -rqE 'import\.meta\.env\.|process\.env\.EXPO_PUBLIC_' $scan $EXCL 2>/dev/null && [ ! -f .env.example ] && [ ! -f .env.sample ]; then
  say "WARN env vars used but no .env.example"
fi
# monorepo: no duplicated shared layer inside an app
if [ "$mode" = monorepo ]; then
  for t in $targets; do
    td=$(dirfor "$t")
    for s in data store strings; do
      [ -d "$td/src/$s" ] && say "WARN $td/src/$s duplicates the shared layer — contract lives at root src/ (rule 14)"
    done
    grep -rqE "from ['\"](\.\./)+src/(data|strings|config|pages|playground)/" "$td/src" "$td/app" $EXCL 2>/dev/null && \
      say "WARN deep ../../ imports into shared src/ in $td — use the @shared alias (rule 14)"
  done
fi

# ── repo-wide greps (shared contract + every target) ──

# 1) hex colors outside tokens/theme files
hits=$(grep -rEn '#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?([0-9a-fA-F]{2})?\b' $scan $EXCL \
  --include='*.ts' --include='*.tsx' --include='*.jsx' --include='*.js' \
  2>/dev/null | grep -vE 'tokens\.css|tailwind\.config|\.d\.ts|presets\.ts|/theme/|themes/' || true)
if [ -n "$hits" ]; then say "FAIL hex outside tokens:"; echo "$hits" | head -15; fail=1; else say "PASS hex only in tokens"; fi

# 2) seams respected — raw platform APIs outside lib/
hits=$(grep -rEn 'localStorage|sessionStorage|fetch\(|document\.|window\.|AsyncStorage' $scan $EXCL \
  --include='*.tsx' --include='*.jsx' 2>/dev/null \
  | grep -vE '/lib/|\(\*|\*\)' || true)
if [ -n "$hits" ]; then say "FAIL DOM/storage/fetch outside lib/ seams:"; echo "$hits" | head -15; fail=1; else say "PASS seams respected"; fi

# 2b) electron APIs confined to the electron/ shell — never in UI code
hits=$(grep -rEn "from ['\"]electron|require\(['\"]electron" $scan $EXCL \
  --include='*.ts' --include='*.tsx' 2>/dev/null \
  | grep -vE '/electron/|/lib/' || true)
if [ -n "$hits" ]; then say "FAIL electron imported outside the electron/ shell — use lib/desktop.ts seam:"; echo "$hits" | head -15; fail=1; else say "PASS electron confined to shell"; fi

# 3) invented-data smell — fake placeholders OUTSIDE the data layer
hits=$(grep -rEn 'lorem|\+91 ?9[0-9]{4} ?[0-9]{5}|example\.com|dummy' $scan $EXCL \
  --include='*.ts' --include='*.tsx' 2>/dev/null \
  | grep -vE '/data/|/store/|mock\.ts|mock\.tsx' || true)
if [ -n "$hits" ]; then say "WARN possible invented data outside data layer (review):"; echo "$hits" | head -10; fi

# 3b) inline copy — natural-language JSX text outside strings/i18n
hits=$(grep -rEn '>[A-Za-z][A-Za-z0-9'"'"'&\x27.\x2c-]+ [A-Za-z0-9'"'"'&\x27.\x2c-]+<' $scan $EXCL \
  --include='*.tsx' --include='*.jsx' 2>/dev/null \
  | grep -vE '/strings/|/i18n/|/data/|/store/' \
  | grep -vE 'import |export |className|//' || true)
if [ -n "$hits" ]; then say "WARN possible inline copy outside strings layer (rule 9):"; echo "$hits" | head -10; fi

# ── per-target profile checks + build/lint ──
for t in $run; do
  dir=$(dirfor "$t")
  say "-- target: $t (dir: $dir)"

  case "$t" in
    mobile)
      [ -d "$dir/app" ] || { say "FAIL mobile target has no $dir/app — expo-router route map missing (rule 1)"; fail=1; }
      grep -q '"expo"' "$dir/package.json" 2>/dev/null || say "WARN mobile target but expo not in $dir/package.json"
      hits=$(grep -rEn "from ['\"]expo-" "$dir/src" "$dir/app" $EXCL --include='*.ts' --include='*.tsx' 2>/dev/null \
        | grep -vE '/lib/|expo-router|expo-status-bar' || true)
      if [ -n "$hits" ]; then say "FAIL expo-* imports outside lib/platform.ts:"; echo "$hits" | head -15; fail=1; else say "PASS native modules behind seam"; fi
      hits=$(grep -rEn 'style=\{\{' "$dir/src" "$dir/app" $EXCL --include='*.tsx' 2>/dev/null | grep -v '/lib/' || true)
      if [ -n "$hits" ]; then say "WARN style={{}} props — prefer NativeWind classes (rule 2):"; echo "$hits" | head -10; fi
      stranded=$(find "$dir/src" -name '*.tsx' -path '*pages*' -not -path '*/node_modules/*' 2>/dev/null | head -10)
      if [ -n "$stranded" ]; then say "WARN mobile target has src/pages — screens belong in app/ (rule 1): $stranded"; fi
      [ -d "$dir/app" ] && say "PASS route map = app/ dir (expo-router)"
      if grep -q '"build"' "$dir/package.json" 2>/dev/null; then
        (cd "$dir" && npm run build >/dev/null 2>&1) && say "PASS build" || { say "FAIL build ($dir)"; fail=1; }
      elif [ -x "$dir/node_modules/.bin/tsc" ]; then
        (cd "$dir" && node_modules/.bin/tsc --noEmit >/dev/null 2>&1) && say "PASS typecheck" || { say "FAIL typecheck ($dir)"; fail=1; }
      else
        say "FAIL no build script and no local tsc in $dir"; fail=1
      fi
      ;;
    desktop)
      [ -d "$dir/electron" ] || { say "FAIL desktop target has no $dir/electron dir (rule 14)"; fail=1; }
      ls "$dir"/electron/main.* >/dev/null 2>&1 || { say "FAIL desktop target missing electron main (rule 14)"; fail=1; }
      find "$dir/electron" -name 'preload.*' -not -path '*/node_modules/*' 2>/dev/null | grep -q . || { say "FAIL desktop target missing preload (rule 14)"; fail=1; }
      if [ -d "$dir/src" ]; then
        say "PASS desktop owns web-profile renderer (repo-wide electron check covers it)"
      else
        say "PASS desktop renderer = apps/web build (no local src/)"
      fi
      hits=$(grep -rEn 'nodeIntegration: *true|contextIsolation: *false' "$dir/electron" $EXCL 2>/dev/null || true)
      if [ -n "$hits" ]; then say "FAIL insecure electron webPreferences:"; echo "$hits" | head -10; fail=1; else say "PASS electron shell hardened"; fi
      (cd "$dir" && npm run build >/dev/null 2>&1) && say "PASS build" || { say "FAIL build ($dir)"; fail=1; }
      ;;
    web)
      if [ -d "$dir/src/pages" ]; then
        orphans=""
        for f in $(find "$dir/src/pages" -name '*.tsx' -o -name '*.jsx' 2>/dev/null); do
          base=$(basename "$f" | sed 's/\.[jt]sx$//')
          grep -rEq "\b$base\b" "$dir"/src/App.* "$dir"/src/main.* 2>/dev/null || \
            grep -rEq "from ['\"].*$base" "$dir/src" $EXCL --include='*.tsx' --include='*.ts' 2>/dev/null \
            || orphans="$orphans $f"
        done
        if [ -n "$orphans" ]; then say "WARN possible orphan pages (check routes):$orphans"; fi
      fi
      say "PASS route scan done"
      (cd "$dir" && npm run build >/dev/null 2>&1) && say "PASS build" || { say "FAIL build ($dir)"; fail=1; }
      ;;
  esac

  if grep -q '"lint"' "$dir/package.json" 2>/dev/null; then
    (cd "$dir" && npm run lint >/dev/null 2>&1) && say "PASS lint ($t)" || { say "FAIL lint ($t)"; fail=1; }
  fi
  # P1 regression floor — a missing suite is PENDING, never PASS
  if grep -q '"test" *:' "$dir/package.json" 2>/dev/null; then
    (cd "$dir" && npm test >/dev/null 2>&1) && say "PASS tests ($t)" || { say "FAIL tests ($t)"; fail=1; }
  else
    say "FAIL no test suite in $dir — missing suite = PENDING (P1)"; fail=1
  fi
done

# ── platform isolation — in-flight task scope (mandatory guardrail) ──
# If a tasks/ ledger exists, every active/review task's changes must be
# inside its claimed scope; protected dirs are a hard FAIL.
if [ -d tasks ] && command -v node >/dev/null 2>&1; then
  TENG=""
  for c in "$(dirname "$0")/engines/tasks.mjs" \
           "$HOME/.codex/skills/static-site-creation/engines/tasks.mjs" \
           "$HOME/.claude/skills/static-site-creation/engines/tasks.mjs"; do
    [ -f "$c" ] && TENG="$c" && break
  done
  if [ -n "$TENG" ]; then
    if node "$TENG" gate --cwd "$PWD" >/dev/null 2>&1; then
      say "PASS platform isolation (tasks gate)"
    else
      say "FAIL platform isolation — out-of-scope/protected-dir changes:"
      node "$TENG" gate --cwd "$PWD" 2>&1 | grep -E '^  |FAIL' | head -15
      fail=1
    fi
  else
    say "WARN tasks/ ledger exists but tasks.mjs engine not found — isolation UNCHECKED"
  fi
fi

# ── the plan and the code match — pages, components, entities, layouts ──
# GATE_STAGE=commit (set by the pre-commit hook) accepts unfinished work,
# never wrong work. Without it every page must exist and be seen working.
CENG=""
for c in "$(dirname "$0")/engines/contract.mjs" \
         "$HOME/.codex/skills/static-site-creation/engines/contract.mjs" \
         "$HOME/.claude/skills/static-site-creation/engines/contract.mjs"; do
  [ -f "$c" ] && CENG="$c" && break
done
step=done; [ "$GATE_STAGE" = commit ] && step=check
if [ -z "$CENG" ]; then
  say "FAIL plan cannot be checked — contract.mjs engine not found"; fail=1
elif cout=$(node "$CENG" $step --cwd "$PWD" ${GATE_ONLY:+--target "$GATE_ONLY"} 2>&1); then
  say "PASS plan and code match — $(echo "$cout" | tail -1)"
else
  say "FAIL plan and code do not match:"; echo "$cout" | head -40; echo "$cout" | tail -1; fail=1
fi

# ── the version record: which version of each app is how far, on which commits ──
# GATE_RECORD=skip is set by version.mjs itself, which runs this gate before it writes "done".
if [ -n "$CENG" ] && [ "$GATE_RECORD" != skip ]; then
  final=--final; [ "$GATE_STAGE" = commit ] && final=
  if vout=$(node "$(dirname "$CENG")/version.mjs" check --cwd "$PWD" $final 2>&1); then
    say "PASS version record — $(echo "$vout" | tail -1)"
  else
    say "FAIL version record:"; echo "$vout" | head -20; fail=1
  fi
fi

# ── rules status — enforcement visibility (every run) ──
say "-- rules status --"
say "ENFORCED (gate-checked): hex-in-tokens(r4) seams(r11) electron-confined(r11/14) expo-seam(r11) electron-hardened(r14) structure(r1/14) build+lint(r12) tests(P1) platform-isolation(P2/P4) plan+approval+pages+components+playground+layouts+entities+responsive+app-folders(contract.mjs) version-record+one-app-at-a-time(version.mjs)"
say "WARN (flagged, not blocking): brand-config(r6) platform-declared(r14) typed-entities(r8) env-docs invented-data(r7) inline-copy(r9) orphans(r1) style-props(r2) dup-shared(r14) deep-imports(r14)"
say "UNCHECKED (contract only — agent honesty): documents-really-read visual-quality dark-mode(r5) loading-states(r13) strings-depth(r9) persist-injection(r11) docs/branches(handoff)"

[ $fail -eq 0 ] && say "== ALL CHECKS PASS ($mode: $targets) ==" || say "== PENDING — violations open (ALL OR NONE) =="
exit $fail
