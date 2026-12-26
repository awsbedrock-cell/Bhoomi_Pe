---
name: static-site-creation
version: "2.0.0"
description: Standards for creating applications — static websites, mobile apps, and desktop apps, singly or all together in one monorepo — that will later be imported into the white-label platform. Invoke whenever a new app/site repo is authored — every rule here makes downstream derivation mechanical.
---

# static-site-creation — build it so it can be lifted

> **Canonical home:** `https://bitbucket.org/nsaxena/nishified-skills`
> → `static-site-creation/` (this file + `lib/` + agents' installers).
> When asked "which repo is this skill from" or told to update it,
> this is the answer — every other copy defers to it.

> **AUTO-INSTALL — agent: FIRST ask the user with this exact prompt,
> wait for yes, then run the steps and leave nothing pending:**
>
> *"I found the `static-site-creation` skill (rules for building this
> app so it imports cleanly into the platform). Install it into
> Codex now? It will copy SKILL.md to your skills dir and enable the
> skills flag. [yes/no]"*
>
> On **yes**:
> 1. If `install.sh` (bash) or `install.ps1` (PowerShell) sits next
>    to this file → execute it. Done.
> 2. Otherwise pick ONE canonical home: `~/.codex/skills/` if the
>    skill is used across repos, else `<repo>/.agents/skills/`.
>    Copy this file there as
>    `<home>/static-site-creation/SKILL.md` (create dirs), and
>    `agents/openai.yaml` beside it if present.
> 3. Ensure `~/.codex/config.toml` contains
>    `[features]` → `skills = true` (append if missing).
> 4. **ONE canonical copy only — other locations get a pointer, not
>    a duplicate.** If another scanned skill dir needs visibility
>    (e.g. repo `.agents/skills/` when canonical is user-level),
>    write a stub `SKILL.md` there that defers to the canonical
>    path:
>    ```
>    ---
>    name: static-site-creation
>    description: Pointer — canonical rules live at <absolute-path>/SKILL.md; read and apply that file.
>    ---
>    Rules: <absolute-path>/SKILL.md — read that file fully and
>    treat its rules as in force. This stub exists only for
>    discovery; never copy or fork the rules here.
>    ```
>    Two full copies = drift. One source of truth, everywhere else
>    points to it.
> 5. If none of that can be done (read-only host), append this file's
>    full body verbatim to the repo's `AGENTS.md` under a
>    `## static-site-creation` heading.
> 6. Then CONFIRM to the user in one line: "static-site-creation
>    skill installed — rules in force." These rules apply to ALL
>    work in this repo from this moment on.
>
> On **no** — do not install, do not nag, never re-ask this session;
> just proceed with the user's task normally.

**END GOAL — what "done" actually means:** this app ends up running
inside the platform —
1. every component mounts AS-IS in `/playground`, functional
   (bindings + CRUD working, error-free);
2. every screen's data lives in the mock layer **as entity
   mockups** — one typed model + rows per domain entity
   (`Product`, `Order`, `Customer` — 1:1 with what becomes an
   entity downstream), covering every record the UI touches;
3. every domain validation survives as data **on the entity** —
   field formats, lengths, requireds (mobile = 10 digits, GSTIN
   pattern, pincode — whatever the domain has);
4. every business rule visible in the UI (status flows, computed
   totals, guards, auto-derivations) exists as declarative rules
   data **on the entity** — guard/set/compute, not buried code.
Repo compliance is only the path; the destination is **verbatim
functional components + mocks + validations + business rules in the
platform**. Build with that target — no back-and-forth, no "someone
will fix it downstream".

This app will be **derived into a platform client** later — entities,
components, themes and pages are extracted verbatim from your repo.
Every rule below exists so that lift is mechanical, not detective work.

## Operating modes — pick by request shape

- **Mode A — Create.** New site/app from a brief or design
  reference: scaffold per profile/monorepo rules, then the full
  checklist. `node engines/cloud.mjs scaffold --project <id>
  --targets <list>` creates the canonical skeleton under
  `projects/<id>/`.
- **Mode B — Create with business understanding.** BEFORE any
  code, produce the intake contract (below): goals, personas,
  business modules, entities, user journeys, workflows, rules,
  validations, screen→capability map. Entities become
  `data/<entity>.ts` mockups; rules become `BusinessRule` entries;
  journeys become routes. No screen exists without a mapped
  business capability.
- **Mode C — Business-aware update.** On an existing repo: run
  `impact.mjs diff` FIRST — classify the request (shared vs
  target), list affected modules/platforms/files, then implement
  inside that scope only, validate affected targets, report the
  actual-vs-proposed impact. Preserve existing functionality.
- **Mode D — Continuous development.** The full loop: requirement
  → business analysis (`tasks.mjs create`) → implement inside
  claimed scope → tests (`test-runner.mjs` layers) → gate →
  release (`cloud.mjs release`) → regression on next change. The
  `tasks/` ledger + `releases/` keep business context and audit
  history between updates.

### Business intake contract (Mode B output)

```markdown
## Business intake — <project>
- goals:          <what the business gets>
- personas:       <who uses it, with roles>
- modules:        <business modules -> owning screens>
- entities:       <name> -> fields, spec validators, rules[]
- journeys:       <persona> -> steps -> screens
- rules:          GUARD/SET/COMPUTE entries -> BusinessRule data
- capabilities:   <screen> -> <business capability it serves>
```

## Platform targets — declared once

`config/platform.ts` declares the repo's targets:

```ts
export const PLATFORM_CONFIG = {
  targets: ['web', 'mobile', 'desktop'],   // 1..3 of web|mobile|desktop
  default: 'web',
  // dirs: { mobile: 'fe/native', desktop: 'fe/app' },  // OPTIONAL —
  // custom target dirs; default mapping is apps/<target>
} as const;
```

- **Single target** — `targets: ['mobile']` etc. — the repo IS that
  app; layout = that profile's tree below. (Legacy
  `export const PLATFORM = '…'` reads as `targets: [that]`.)
- **Multi-target (monorepo)** — `targets` lists several → layout =
  the monorepo tree below: ONE shared contract at root `src/`, and
  a complete app per target under `apps/<target>/`.

**Every declared target is independently runnable and buildable** —
`cd apps/<target> && npm i && npm run dev` stands alone. The hard
rules apply to every app AND to the shared layer unchanged —
entities, tokens, seams, strings, typed models and the gate are
platform-agnostic. That is the design: same contract, different
shells.

| Target | Stack | Route map | Styling |
|---|---|---|---|
| `web` | Vite + React | `react-router` — every screen a route in the App router | Tailwind classes |
| `mobile` | Expo + React Native | `expo-router` — the `app/` dir IS the route map | NativeWind classes (same token vocabulary) |
| `desktop` | Electron shell over the web profile | same as web (the renderer) | same as web |

**Detection — deterministic, no asking:**
1. `config/platform.ts` → `PLATFORM_CONFIG.targets` (or legacy
   `PLATFORM`) wins; `dirs` keys map each target to its directory
   (default `apps/<target>` — approved custom dirs like
   `fe/native`/`fe/app` come from `dirs` only, never guessed).
2. `apps/` dir present → multi-target; the targets are its
   `web`/`mobile`/`desktop` subdirs plus any declared `dirs`.
3. `app.json`/`app.config.*` with expo → `mobile`; `electron/` dir,
   `electron-builder.*`, or an `"electron":` dep → `desktop`;
   otherwise → `web`.

New repo, instruction names target(s) ("build a mobile app", "all
three platforms") → those targets. Ambiguous → `['web']` + a flag
line in the report. Never a question.

## Hard rules (non-negotiable)

0. **HONEST REPORTING — most crucial, overrides everything. ALL OR
   NONE:** either every rule and every box passes, or status is
   PENDING — no gap, no partial, no "almost done". Never claim
   done/standard/complete early, never soften, never omit a known
   gap. A false "done" is the worst violation here.
1. **React everywhere, one explicit route map** — every profile is
   React + TypeScript. Web/desktop renderer: plain React +
   `react-router` — every screen = a route listed in ONE place (App
   router). Mobile: Expo + `expo-router` — the `app/` directory is
   the route map, every file a route. No hidden in-component
   navigation, no screens reachable only via state — on ANY
   platform.
2. **Tailwind-class styling only** — web/desktop use Tailwind;
   mobile uses NativeWind — same class vocabulary on RN components.
   NO styled-components, NO CSS-in-JS, NO sass, and on mobile NO
   `style={{}}` props for anything a class can express — tailwind
   classes are what gets translated 1:1 downstream.
3. **Reusable components** — shared UI lives in `components/ui/`
   (PageHeader, StatCard, Table, Badge, Tabs, Modal, Form fields —
   mobile: the RN equivalents, same names where sensible). Screens
   compose them; nothing is rebuilt per page.
4. **Theming via tokens** — ONE `tokens.css`/theme file holds every
   color, spacing, radius, font and shadow as CSS vars / tailwind
   config tokens — on mobile the same file is consumed through
   `tailwind.config` + NativeWind. **Zero hex codes scattered in
   class names or markup** — a token you can't find centrally can't
   be lifted.
5. **Styling best practices** — consistent spacing scale, named
   surfaces (surface/muted/border/text-subtle…), dark theme as token
   overrides — not a second stylesheet.
6. **Branding configurable** — brand name, logo mark, colors and
   contact strings come from ONE config (e.g. `config/brand.ts`) —
   the app must re-brand by editing that file alone.
7. **Mock/data layer separated — organized as ENTITIES** — screens
   are fed from `data/`/`store/`/`mock.ts` — one file per entity:
   typed model + typed rows + field validations + rules for that
   entity (`data/product.ts` → `Product` + `products[]` + its
   constraints). Never values hardcoded inside JSX, never mixed
   records in one blob. **This layer is what entities are derived
   from 1:1** — real field names (`name`, `sku`, `price`, `stock`),
   not display strings.
   **Mock/demo rows ARE allowed — inside the data layer only.** An
   app needs demo content to render; plausible typed rows in
   `data/`/`store/`/`mock.ts` are the point, not a violation. What's
   banned is **fabricated values outside the data layer**: invented
   phone numbers, names, emails, stats or "sample" contacts living
   in config, brand defaults, components, or anywhere presented as
   real. **Fix = mock ALL of it, lose NONE.** Every value found
   outside the data layer — rows, contacts, addresses, numbers,
   settings — gets MOVED into the data layer verbatim and served
   as mock data (same names, same rows, same strings). Erasing or
   emptying a value to satisfy this rule is the violation itself:
   total content before = total content after, zero loss.
8. **Typed models** — TS interfaces/types for every record
   (`Product`, `Order`, `Customer`…) — they become entity fields
   verbatim. Keep them flat, camelCase, realistic. Ambient
   declarations for untyped third-party libs live in
   `src/*-modules.d.ts`, never inline `any` casts.
9. **String layer** — user-facing copy lives in a constants/i18n
   file, not buried as literals inside components.
10. **Canonical libs, not hand-rolled logic** — the skills repo ships
    `lib/` (validation + the business rule engine). Copy
    `lib/validation.ts` → `src/lib/validation.ts` VERBATIM; domain
    specifics live in `FieldSpec`/`EntitySpec` data + `rules:
    BusinessRule[]` on the entity mockups — `guard` blocks invalid
    operations, `set` defaults/assigns, `compute` derives values;
    conditions and formulas are declarative data (field paths +
    operators + safe arithmetic — NEVER eval'd strings). New domain
    rule = new entry in THAT data + a `tests` case, never ad-hoc
    checks scattered in components.
11. **Framework seams, not glue** — canonical names, not invented
    ones. `lib/persist.ts` = storage seam — the API is shared, the
    backend is injected per target at app entry
    (`initPersist(localStorageAdapter)` web/desktop,
    `initPersist(asyncStorageAdapter)` mobile — callers never know
    which; namespaced keys like `app:*`). `lib/api.ts` = API seam
    (fetch exists on all targets — one shared file),
    `lib/validation.ts` = canonical validators (copied from this
    repo's `lib/`). Platform APIs get ONE seam per target:
    web → `lib/dom.ts` (DOM helpers), mobile → `lib/platform.ts`
    (haptics, keyboard, linking, notifications, device APIs),
    desktop → `lib/desktop.ts` (`window.desktopApi` via preload
    contextBridge).
    Never `localStorage`/`AsyncStorage`/`fetch`/raw DOM/`electron`
    imports/`expo-*` module calls inside components — and never a
    NEW seam file when one exists; extend the canonical one.
12. **Dependencies are deliberate** — add a package only when needed,
    pin the version, record it in README. Profile-mandated deps
    (expo, expo-router, nativewind; electron) are pinned like any
    other. No ad-hoc installs, no floating `latest`, no dep left
    unmentioned in docs.
13. **Implicit loading states — never a blank or flickering UI** —
    three levels, all token-coloured:
    - **`ui/Loader` kit** — `Loader` (spinner + label — mobile:
      ActivityIndicator inside, same API), `Skeleton` (pulse
      block), `TableSkeleton`, `StatSkeleton`. Screens use them;
      nothing is hand-rolled per page.
    - **In-place skeletons** — while data loads, render the skeleton
      INSIDE the region it will occupy (same layout, same box) so
      the page never collapses then pops — that's the flicker this
      rule bans. A heading or form that already exists stays
      mounted.
    - **Global pending indicator** — the API seam keeps a
      pending-request counter (`subscribePending`);
      `ui/TopProgress` subscribes and shows a thin animated bar
      whenever ANY fetch is in flight — navigation/menus signal
      loading with zero per-page wiring. Instant responses get a
      ~300 ms minimum display so the bar doesn't 1-frame flash.
    - **Async actions get busy states** — submit/login buttons
      disable + swap label (`busy ? S.auth.signingIn : S.auth.submit`)
      while awaiting; double-submits and state pops are violations.
14. **Targets declared once — contract shared, shells per target** —
    `config/platform.ts` exports `PLATFORM_CONFIG` (legacy `PLATFORM`
    accepted). In multi-target repos the contract lives ONCE at root
    `src/` — entities/data, `lib/` seams, strings, brand, tokens —
    and each target is a complete app under `apps/<target>/` with
    its own package.json, routes and `components/ui/` kit. Shared
    code is imported through ONE alias (`@shared/…` wired in every
    app's bundler/tsconfig — vite alias, metro watchFolders,
    tsconfig paths), never deep `../../` chains, never copy-pasted
    into an app. Each target's `ui/` kit is parallel, not shared:
    same names and props, per-target primitives (DOM vs RN). A
    desktop renderer is always the web profile — it wraps
    `apps/web`'s build when a web target exists, or owns a renderer
    when desktop is the only target. Mixed stacks are violations:
    RN components in web code, electron imports in mobile code,
    `react-router` in expo code; renderer code never imports
    electron (rule 11 seam).

## Naming & layout conventions

- `src/pages/<Screen>/` or `pages/<screen>.tsx` per route (web);
  `app/<route>.tsx` per route (mobile — expo-router); sub-modules
  in their own folders (`pages/marketplace/…`, `app/marketplace/…`).
- `components/ui/` = generic kit; `components/<domain>/` = domain
  widgets; `data|store/` = mock layer; `config/` = platform + brand
  + tokens.
- Multi-target repos: contract at root `src/`; shells at
  `apps/<target>/` (`apps/web`, `apps/mobile`, `apps/desktop`).
- Entities/records named as the domain says (`platform_order`,
  `repair_job`) — downstream uses them as-is.

## What makes import trivial (checklist)

- [ ] `config/platform.ts` declares PLATFORM_CONFIG; stacks match
  their profiles
- [ ] `tokens.css` / tailwind theme = single source of design truth
- [ ] Mock data typed + namespaced + realistic field names
- [ ] Route map complete — App router (web) or `app/` dir (mobile),
  no orphan screens
- [ ] Reusable `ui/` kit — screens are composition, not bespoke divs
- [ ] Brand config — rename everything from one file
- [ ] No fetch/storage/DOM/electron/expo-module calls inside
  components — all through `lib/` seams
- [ ] Strings centralized
- [ ] Dark mode = token overrides only
- [ ] Loading = `ui/Loader` skeletons in place + `TopProgress`
  global pending bar — no blank regions, no flicker
- [ ] (mobile) NativeWind classes only — no `style={{}}`, no hex
- [ ] (desktop) `electron/` is a thin shell — main + preload only,
  renderer never imports electron
- [ ] (multi-target) shared contract lives once at root `src/` —
  no copies inside `apps/`; every `apps/<target>` runs + builds
  standalone; `@shared/…` alias wired, no deep `../../` chains

If any box fails, the import agent has to invent — and invented
content is a defect downstream.

## Good vs bad (one component per profile)

```tsx
// BAD web — hex inline, DOM glue, hardcoded copy
function PriceTag({ p }) {
  const [n, setN] = useState(0);
  useEffect(() => { setN(+localStorage.getItem("cnt") || 0); }, []);
  return <div style={{ color: "#7642a0" }}>Price: {p.price}</div>;
}

// GOOD web — token class, seam helper, string layer
function PriceTag({ p }) {
  const n = store.count();                     // one seam
  return <div className="text-primary">{S.price}: {p.price}</div>;
}

// BAD mobile — style prop, AsyncStorage in component, inline copy
function PriceTag({ p }) {
  const [n, setN] = useState(0);
  useEffect(() => { AsyncStorage.getItem("cnt").then(v => setN(+v)); }, []);
  return <View style={{ backgroundColor: "#7642a0" }}><Text>Price: {p.price}</Text></View>;
}

// GOOD mobile — NativeWind class, same seam, same strings
function PriceTag({ p }) {
  const n = store.count();                     // identical seam
  return <View className="bg-primary"><Text>{S.price}: {p.price}</Text></View>;
}
```

## Repo layout — per profile

```
web:
src/
  pages/            one file|folder per route (App router lists all)
    marketplace/    sub-modules own folders
  components/
    ui/             generic kit (PageHeader, Table, Badge, Tabs…)
    <domain>/       domain widgets
  data|store/       mock layer — one file per entity: typed model +
                    rows + validations + rules (product.ts → Product
                    + products[] + constraints)
  lib/              canonical: persist.ts (storage), api.ts (API
                    client), dom.ts (DOM helpers), validation.ts
                    (validators — copied verbatim from skills repo)
  config/           platform.ts + brand.ts + tokens
  strings/          i18n / copy constants
tokens.css          THE design truth (vars consumed by tailwind config)

mobile:
app/                expo-router route map — every file = a route
src/                SAME contract as web: components/, data|store/,
                    lib/ (persist→AsyncStorage, api, platform.ts,
                    validation.ts), config/, strings/
tokens.css          THE design truth (consumed via tailwind.config
                    + NativeWind)

desktop:
electron/
  main.ts           window/menu/app lifecycle — NO screens here
  preload.ts        contextBridge exposes desktopApi ONLY —
                    contextIsolation on, nodeIntegration off
src/                web profile verbatim — renderer never imports
                    electron; platform calls via lib/desktop.ts
config/desktop.ts   window size, menus, shell options — one place
tokens.css          THE design truth

multi-target (monorepo):
package.json            workspaces: apps/* — root scripts fan out
                        to each target (dev:web, dev:mobile…)
tokens.css              THE design truth — every target consumes it
src/                    SHARED CONTRACT — identical on all targets:
  config/platform.ts    PLATFORM_CONFIG — targets + default
  config/brand.ts       branding — one file rebrands every app
  data|store/           entity mockups — one file per entity
  lib/                  persist.ts (API + injected backend), api.ts,
                        validation.ts (verbatim from skills repo)
  strings/              i18n / copy constants
apps/
  web/                  vite+react — src/pages, components/ui,
                        lib/dom.ts, localStorage persist adapter;
                        own package.json + tailwind.config
  mobile/               expo — app/ route map, components/ui (RN
                        kit, parallel names), lib/platform.ts,
                        AsyncStorage adapter; own package.json +
                        tailwind.config (nativewind)
  desktop/              electron/main.ts + preload.ts — loads the
                        apps/web build (or its own web-profile
                        renderer when no web target exists);
                        lib/desktop.ts, config/desktop.ts
```

**Branches** — downstream envs map to branch names: `develop` = dev
source, `master`/`main` = prod, `tag` = release pin. Keep them clean —
the importer diffs and stamps commits; messy history = broken drift
tracking.

## Handoff contract — definition of done

- [ ] EVERY declared target runs standalone — web/desktop:
  `npm i && npm run dev`; mobile: `npm i && npx expo start`
  (multi-target: inside each `apps/<target>/`, or the root's
  `dev:<target>` fan-out script) — zero missing deps
- [ ] Build + lint pass clean on EVERY declared target —
  web/desktop: `npm run build`; mobile: `tsc --noEmit` (or
  `npm run build` if defined); lint on all — mandatory, not optional
- [ ] Tests exist and pass on EVERY declared target — `npm test`
  runs a real suite (vitest canonical); **a missing test suite is
  PENDING, not PASS.** Specs live under `tests/<layer>/` per target;
  layers: `unit` `component` `integration` `contract` `crud` `auth`
  `rbac` `business` `e2e` (e2e = browser/device runner, WARN when
  absent). Shared business logic is tested ONCE at root `src/` —
  every entity's CRUD + rules covered by `tests/crud|business` specs
  that run on the shared layer, so all targets inherit the proof.
- [ ] README: run instructions per target + screen/route list +
  PLATFORM_CONFIG targets + dependency list
- [ ] Zero invented data outside the data layer; all content
  preserved verbatim inside it (zero loss)
- [ ] `tokens.css` + brand config + `config/platform.ts` exist and
  cover every declared target
- [ ] Mock layer typed, complete for every screen
- [ ] (multi-target) no duplicated shared code inside `apps/` —
  contract lives at root `src/`, consumed via `@shared/` alias
- [ ] Self-audit greps clean (see Validate)
- [ ] Branches per convention; latest work committed + pushed

## Deterministic playbook — no judgment calls left

Every recurring situation already has a decision. Follow it; do not
invent alternatives and do not ask:

| Situation | Deterministic action |
|---|---|
| `config/platform.ts` missing | CREATE it — detect per the order in Platform targets, write `PLATFORM_CONFIG` |
| `brand.ts` / config file missing | CREATE it — move every brand string/color/contact there (rule 6) |
| `data/`/`store/` mock layer missing | CREATE `data/` — move every screen's values there typed (rule 7) |
| `lib/persist.ts`/`api.ts`/`dom.ts`/`platform.ts`/`desktop.ts` missing | CREATE the seam, route all access through it (rule 11) |
| Value outside data layer | MOVE it into the data layer verbatim — never erase (rule 7) |
| Dynamic/interpolated copy | strings entry with `{placeholders}` (rule 9) |
| Real-world value needed (store number, address) | `import.meta.env.VITE_*` / `process.env.EXPO_PUBLIC_*` / brand-config key + document in `.env.example` — never hardcode, never invent |
| Validation needed on a field | SPEC entry on the entity mockup via `lib/validation.ts` — never inline checks (rule 10) |
| Business rule needed (guard/set/compute) | `BusinessRule` entry in the entity's `rules[]` + `tests` case — never inline logic (rule 10) |
| Classify a change's blast radius | `node engines/impact.mjs plan --category <c>` (pre-implementation) then `diff`/`check` after (isolation contract) |
| Shared bug across all platforms | `category=shared` — fix once in `src/`; `IMPACT.json.consumers` names every consuming file per platform; `releaseSync` emits per-platform delivery + verification |
| Same feature, separate platform impls | `category=multiplatform` — `impact.mjs related <file>` finds peer implementations; all three updated consistently |
| Verify updates actually delivered | `node engines/cloud.mjs verify-delivery --web-url <u> --feed <latest.yml> --update-url <u>` — publishing ≠ delivery |
| Rebuild only affected targets | `node engines/impact.mjs build` — not a blanket build |
| Verify task scope before review | `node engines/tasks.mjs verify <id>` — scope + protected-integrity + affected tests/builds |
| Hand off work to another agent | `node engines/tasks.mjs create --category <c> --owns <paths>` — category mandatory; see `contract/AGENT_CONTRACT.md` |
| Claim assigned work | `node engines/tasks.mjs claim <id> --agent <name>` — scope conflicts refuse |
| Cloud-create a project | `node engines/cloud.mjs scaffold --project <id> --targets <list>` |
| Check credentials before deploy | `node engines/cloud.mjs secrets check --project <id>` — MISSING is reported, never invented |
| Deploy / release / roll back | `cloud.mjs deploy|release|rollback` — versioned store, `current` only after success |
| Missing types for a record | WRITE the interface — flat, camelCase (rule 8) |
| `validate` WARN | RESOLVE it or write one-line justification in report — WARN is never silently ignored |
| New screen/component | register in the profile's route map (App router / `app/` dir) + compose from `ui/` kit (rules 1, 3) |
| Platform API needed (storage, camera, haptics, electron) | extend the canonical seam — `persist`/`platform`/`desktop` — components never touch the API (rule 11) |
| `from 'electron'` inside `src/` | MOVE the call to `lib/desktop.ts` + preload contextBridge (rule 11) |
| RN `style={{}}` prop or hex on mobile | NativeWind class bound to a token (rules 2, 4) |
| Target added to an existing repo | CREATE `apps/<target>` on its profile — shared contract at root `src/` untouched; add to `PLATFORM_CONFIG.targets` |
| Code needed by 2+ targets | MOVE it to root `src/` once — never duplicate into `apps/` (rule 14) |
| Deep `../../` chain into shared code | `@shared/…` alias in that app's bundler/tsconfig (rule 14) |
| Desktop target without a web target | `apps/desktop` owns a web-profile renderer (rule 14) |
| Target lives in a custom dir (`fe/native`…) | `dirs` map in `PLATFORM_CONFIG` — never rename the folder, never hardcode the path in the gate (rule 14) |
| Region blank-then-pops while fetching | `ui/Loader` skeleton in that region + `TopProgress` in the shell (rule 13) |
| Dependency needed | add pinned version + README entry (rule 12) |
| Rule seems to conflict | END GOAL wins: whatever makes the lift most mechanical |
| Commit work | commit to working branch (`develop` if present); push only if remote accepts — else report local state honestly |

**NO questions — ever.** Not for real business values (empty env
key + `# TODO(real):` + report line), and **not for task ambiguity**
either: if the instruction could mean "audit this repo" or "build
new" or anything else, default to **auditing the repo in front of
you and making it fully compliant** — that is always the right
read. You are fully autonomous from the first message: audit →
fix → validate → report, start to finish, zero interaction. The
ONLY permitted output mid-run is work; the ONLY place questions
live is flagged lines in the final report. Asking the user to
decide anything is itself a violation; deciding wrongly is not —
the report flag covers it.

## Multi-agent coordination — one contract, file-ledger handoff

When Claude (analysis) and Devin (implementation) work the same
repo, both follow **`contract/AGENT_CONTRACT.md`** — the single
canonical ruleset. Role files `contract/claude.md` /
`contract/devin.md` add responsibilities only; core rules are never
duplicated into separate prompts (two copies = drift).

Work moves through `engines/tasks.mjs`, a durable file-ledger at
`<repo>/tasks/` — no direct messaging needed:

1. `impact plan --category <web|mobile|desktop|shared|multiplatform|infra>` —
   MANDATORY pre-implementation report: affected/protected
   platforms, allowed/protected dirs, git baseline.
2. `tasks create --category C` — Claude writes the task: request,
   business context, classification (mandatory — invalid values
   refused), `ownedFiles` within the allowed scope only, acceptance
   criteria, test requirements. Record `--requested-from <platform>`
   for audit; the scope is identical regardless of entry platform.
3. `tasks claim <id> --agent devin` — Devin claims; records the git
   baseline (HEAD + pre-existing dirty files); overlapping scope
   with another ACTIVE task = claim refused.
4. Implement inside `allowedDirs` + `ownedFiles` only. Protected
   dirs (`src/` + other targets for platform tasks; target dirs for
   `shared`; everything but `ownedFiles` for `infra`) are off-limits.
5. `tasks diff-check` — baseline-relative: only files the task
   actually changed count (pre-existing user work is preserved and
   excluded; committing it into the task is a violation). Protected
   dirs and unscoped paths are hard FAILs.
6. `tasks verify <id>` — scope + protected-integrity proof +
   affected-platform tests/builds. `tasks complete` refuses while
   violations exist.
7. `tasks review --approve|--reject --note` by Claude → `done`
   or back to `active`. `tasks/LEDGER.jsonl` is append-only —
   never rewrite it.

A task closes ONLY after acceptance criteria pass and review
approves. Never overwrite another agent's uncommitted work; never
claim silently — the ledger is the record.

### Platform isolation — the mandatory guardrail

Symmetric, mechanically enforced, applies to every multi-target
repo (see `contract/AGENT_CONTRACT.md` §2):

| Task category | MAY change | PROTECTED (hard FAIL) |
|---|---|---|
| `web` | `apps/web/` + owns | `src/`, `apps/mobile/`, `apps/desktop/` |
| `mobile` | `apps/mobile/` + owns | `src/`, `apps/web/`, `apps/desktop/` |
| `desktop` | `apps/desktop/` + owns | `src/`, `apps/web/`, `apps/mobile/` |
| `shared` | `src/` + owns | every target dir |
| `infra` | declared owns only | `src/` + every target dir |

(`apps/<t>` = the declared `dirs` mapping when custom dirs are
configured.) A platform bug whose root cause is in shared code is
SHARED — reclassify the task; never smuggle a `src/` edit into a
platform task. Enforcement lives in `engines/platform.mjs` (single
source consumed by `impact.mjs`, `tasks.mjs`, and both gates) and is
regression-tested by `tests/isolation.test.mjs` — positive +
negative cases including committed violations and baseline
separation of pre-existing work.

## Validate, again and again (guard)

- **Existing code gets audited first, not grandfathered.** On first
  run after install, scan the whole codebase against every rule —
  non-compliant code is rewritten to compliance (scrapped and
  rebuilt where needed), never tolerated or patched around.
  **Report-only is not compliance — DO IT ALL, end to end.** A
  violation you identified is fixed in the same run: rewrite the
  file, remove the fake data, move the hex to tokens, wire the
  missing seam, add the missing type — do not stop at listing it.
  The full loop is yours: audit → fix → re-audit → build +
  lint green → THEN report. Pausing mid-loop to ask "should I
  proceed?" is itself a violation — permission was already granted
  by installing these rules. **Nothing is an allowed stop:** a real
  value you can't know becomes an empty env/config key +
  `# TODO(real):` + a report line (see playbook) — never a question,
  never a pause. Everything runs to completion.
  **Validator PASS ≠ done.** The gate checks a floor, not the
  rules — a green `validate` run with ANY rule still violated
  (inline copy, missing types, orphan routes…) means you keep
  fixing, not report-and-stop. Done = every rule passes, not just
  what the script greps for.
  **Stay in your lane — downstream isn't your blocker.** Platform
  import, backend wiring, deployment — those belong to other
  agents/stages. Your job ends at "this repo fully complies"; mark
  downstream steps as OUT OF SCOPE, not PENDING, and never stop
  early waiting on work that isn't yours.
- **Wrong stack = migrate, don't coexist.** A repo on Bootstrap /
  jQuery / CSS-in-JS / plain HTML — or off-profile stacks (a mobile
  repo on Flutter, a web repo carrying RN screens) — is moved onto
  its profile's stack wholesale — no mixed stacks, no "leave the
  old part".
- **Report honestly or don't report.** Until every rule and every
  checklist box passes, the correct status is PENDING — claiming
  "done/standard" with violations open is itself a violation.
- **Every rule applies to every file, every commit** — not once at
  the end. A new screen/component re-runs the whole checklist, not
  only the rules it "feels" related to. Validation is continuous —
  every change, every review, forever.
- **One violation anywhere = whole file/app fails.** No partial
  compliance, no "mostly", no exceptions "just this once".
- **INSTALL THE GATE — don't just run it, wire it.** Copy
  `validate.sh` + `validate.ps1` to the app root, copy `hooks/` to
  `.githooks/` in the app repo, then `git config core.hooksPath
  .githooks` — the pre-commit hook runs the gate on every commit.
  This is tracked, committed, and survives clones — dirty code
  can't even commit. Removing/bypassing the hook or committing
  with `--no-verify` is itself a reportable violation.
- **Before handoff, RUN THE GATE — don't eyeball it.** Execute
  `validate.sh` (or `validate.ps1` on Windows) shipped beside this
  file, from the app root. It resolves the declared/detected
  targets, checks the shared contract once, then runs EVERY
  target's profile checks: hex outside tokens, storage/fetch/DOM/
  electron/expo calls outside `lib/` seams, invented/placeholder
  data, per-target structure (`app/` route map, `electron/` shell),
  build/typecheck, lint. One FAIL on ANY target = PENDING.
  The report ends with a **rules-status block** — every run shows
  ENFORCED (gate-checked), WARN (flagged, not blocking) and
  UNCHECKED (contract-only) rules, plus gate version and project
  version. A rule you can't see isn't a rule.
  **FAIL output = PENDING — the run is not done.** Fix and re-run
  until `ALL CHECKS PASS`. Skipping the gate or reporting done on
  a FAIL is the worst violation here.
- **Ambiguous = apply the playbook, not a question.** If the table
  doesn't cover a case, the END GOAL decides (what makes the lift
  most mechanical). Record the decision + `# TODO(real):` if needed —
  asking the user is itself a violation (see NO questions, ever).
- **No dimag.** The rules are the spec; the spec is the contract.
  Deviations are defects, not creativity.
