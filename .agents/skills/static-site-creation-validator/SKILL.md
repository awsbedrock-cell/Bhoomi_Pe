---
name: static-site-creation-validator
description: Validate that an app repo — web site, mobile app, desktop app, or a multi-target monorepo — complies with static-site-creation standards — run BEFORE onboarding/importing it into the platform. Invoke whenever a repo must be checked for compliance.
---

# Static Site Creation Validator — input check before anything

> **Canonical home:** `https://bitbucket.org/nsaxena/nishified-skills`
> → `static-site-creation-validator/` (this file). The gate scripts
> it runs live in the sibling `static-site-creation/` package.

## What this does

Given an app repo (any repo that should follow the
`static-site-creation` rules — web, mobile, or desktop profile,
single target or multi-target monorepo), verify it actually
complies — **before** the repo is trusted for onboarding, import,
or review. One verdict: **PASS or PENDING** — ALL OR NONE, no
partial.

## The procedure — deterministic, no judgment

1. Locate the gate: `<repo>/validate.sh` (or `validate.ps1` on
   Windows) at the repo root. If missing, fetch the canonical
   scripts from
   `https://bitbucket.org/nsaxena/nishified-skills →
   static-site-creation/validate.sh|.ps1` and run those — a repo
   without its own gate is already a flag in the report.
2. Run the gate from the repo root. It resolves targets
   (`config/platform.ts` PLATFORM_CONFIG → `apps/` dirs →
   expo/electron markers → web), checks the shared contract once,
   then runs EVERY target's profile checks: hex outside tokens,
   storage/fetch/DOM/electron/expo calls outside `lib/` seams,
   invented data outside the data layer, per-target structure,
   build/typecheck, lint. One FAIL on ANY target = PENDING.
3. Structural floor — beyond the script, confirm existence:
   `tokens.css`, tailwind config per target, `config/platform.ts`
   (or a clean detected platform), data layer (`data/`/`store/`),
   typed entity mockups (interfaces + rows), strings/i18n layer,
   env docs (`.env.example` or README env section). Multi-target:
   shared contract at root `src/`, each `apps/<target>/`
   independently runnable. Profile-specific: mobile → `app/`
   route map + NativeWind; desktop → `electron/` shell with
   hardened webPreferences.
4. Report honestly — the verdict is the gate's, not yours:

```
VALIDATION REPORT — <repo> @ <sha>
  Skill/gate version: <vX.Y.Z>
  Project: <name@version>
  Mode: <single | monorepo>
  Targets: <web | mobile | desktop | list>
  Directories: <target -> dir map>
  Gate: <ALL CHECKS PASS | FAIL — list>
  Rules checked (ENFORCED): <list>
  Rules flagged (WARN): <list>
  Rules not checked (contract only): <list>
  Build/test results: <per target>
  Structure: <each item ✓/✗>
  Gate file present in repo: yes/no
  Verdict: PASS | PENDING
```

**PENDING** = repo is rejected as input — report the violations,
do not proceed. Never soften a FAIL into "mostly compliant".

## What this does NOT do

It does not fix the repo — it judges. Fixing is the
`static-site-creation` skill's job. If a repo fails, hand the
report back; the app owner reruns that skill.
