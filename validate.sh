#!/usr/bin/env bash
# static-site-creation/validate.sh — hard gate for the skill rules.
# Run from the SITE ROOT (the folder containing src/ + package.json).
# Prints PASS/FAIL per check; exit 1 if anything fails.
fail=0
say() { printf '%s\n' "$*"; }

say "== static-site-creation validate =="

# 0) structural floor — pieces without which nothing is compliant
if [ ! -f package.json ]; then say "FAIL no package.json — run from site root"; exit 1; fi
ls src/tokens.css tokens.css src/styles/tokens.css >/dev/null 2>&1 || \
  find src -name 'tokens.css' | grep -q . || { say "FAIL no tokens.css — design truth missing (rule 4)"; fail=1; }
ls tailwind.config.* >/dev/null 2>&1 || { say "FAIL no tailwind.config — rule 2/4"; fail=1; }
find src -type d \( -name data -o -name store -o -name mock -o -name context \) | grep -q . || \
  find src -name 'mock.ts' | grep -q . || { say "FAIL no data layer (data/|store/|mock.ts) — rule 7"; fail=1; }
find src -type f \( -iname '*brand*' -o -path '*config*' \) | grep -q . || say "WARN no brand config found (rule 6)"
# entity mockups must be typed — every data file should export a type
for d in $(find src -type d \( -name data -o -name store -o -name mock \) 2>/dev/null); do
  for f in "$d"/*.ts "$d"/*.tsx; do
    [ -f "$f" ] || continue
    grep -qE 'export (interface|type|class) ' "$f" || say "WARN $f has no exported type (rule 8)"
  done
done
# env usage must be documented
if grep -rqE 'import\.meta\.env\.' src 2>/dev/null && [ ! -f .env.example ] && [ ! -f .env.sample ]; then
  say "WARN import.meta.env used but no .env.example"
fi

# 1) hex colors outside tokens/theme files
hits=$(grep -rEn '#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?([0-9a-fA-F]{2})?\b' src \
  --include='*.ts' --include='*.tsx' --include='*.jsx' --include='*.js' \
  2>/dev/null | grep -vE 'tokens\.css|tailwind\.config|\.d\.ts|presets\.ts|/theme/|themes/' || true)
if [ -n "$hits" ]; then say "FAIL hex outside tokens:"; echo "$hits" | head -15; fail=1; else say "PASS hex only in tokens"; fi

# 2) DOM/storage/fetch inside components or pages (seams live in lib/)
hits=$(grep -rEn 'localStorage|sessionStorage|fetch\(|document\.|window\.' src \
  --include='*.tsx' --include='*.jsx' 2>/dev/null \
  | grep -vE '/lib/|\(\*|\*\)' || true)
if [ -n "$hits" ]; then say "FAIL DOM/storage/fetch outside lib/ seams:"; echo "$hits" | head -15; fail=1; else say "PASS seams respected"; fi

# 3) orphan screens — every file in pages/ referenced somewhere (route or import)
if [ -d src/pages ]; then
  orphans=""
  for f in $(find src/pages -name '*.tsx' -o -name '*.jsx' 2>/dev/null); do
    base=$(basename "$f" | sed 's/\.[jt]sx$//')
    grep -rEq "$base" src --include='*.tsx' --include='*.ts' --exclude-dir=pages \
      || grep -rq "$base" src/pages 2>/dev/null || true
    grep -rEq "\b$base\b" src/App.* src/main.* 2>/dev/null || \
      grep -rEq "from ['\"].*$base" src --include='*.tsx' --include='*.ts' | grep -q . \
      || orphans="$orphans $f"
  done
  if [ -n "$orphans" ]; then say "WARN possible orphan pages (check routes):$orphans"; fi
  say "PASS route scan done"
fi

# 4) invented-data smell — fake placeholders OUTSIDE the data layer
#    (data/ store/ mock.ts are allowed to carry demo rows by design)
hits=$(grep -rEn 'lorem|\+91 ?9[0-9]{4} ?[0-9]{5}|example\.com|dummy' src \
  --include='*.ts' --include='*.tsx' 2>/dev/null \
  | grep -vE '/data/|/store/|mock\.ts|mock\.tsx' || true)
if [ -n "$hits" ]; then say "WARN possible invented data outside data layer (review):"; echo "$hits" | head -10; fi

# 4b) inline copy — natural-language JSX text outside strings/i18n
#    layer (only literals that look like real copy: start with a
#    letter, contain a space — skips selectors/syntax)
hits=$(grep -rEn '>[A-Za-z][A-Za-z0-9'"'"'&\x27.\x2c-]+ [A-Za-z0-9'"'"'&\x27.\x2c-]+<' src \
  --include='*.tsx' --include='*.jsx' 2>/dev/null \
  | grep -vE '/strings/|/i18n/|/data/|/store/' \
  | grep -vE 'import |export |className|//' || true)
if [ -n "$hits" ]; then say "WARN possible inline copy outside strings layer (rule 9):"; echo "$hits" | head -10; fi

# 5) build + lint
if [ -f package.json ]; then
  npm run build >/dev/null 2>&1 && say "PASS npm run build" || { say "FAIL npm run build"; fail=1; }
  if grep -q '"lint"' package.json; then
    npm run lint >/dev/null 2>&1 && say "PASS lint" || { say "FAIL lint"; fail=1; }
  fi
else
  say "WARN no package.json at cwd — run from site root"; fail=1
fi

[ $fail -eq 0 ] && say "== ALL CHECKS PASS ==" || say "== PENDING — violations open (ALL OR NONE) =="
exit $fail
