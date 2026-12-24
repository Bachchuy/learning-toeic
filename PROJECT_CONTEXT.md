# PROJECT_CONTEXT.md — Durable Entry-Point Context

> **Layer 1 Entry Point** for future AI and developer sessions. Keep concise (500–800 words); reference authoritative sources instead of copying implementation details.  
> **Consolidated:** 2026-12-11 (working tree based on `d5c18f1`; not committed or deployed).

---

## 1. Context Loading Strategy (Read in Order)

1. **First:** Read `PROJECT_CONTEXT.md` (goals, invariants, verified state, safety guardrails).
2. **Second:** Read **only the active batch** in [docs/RECOVERY_PLAN.md](docs/RECOVERY_PLAN.md) (scope, dependencies, acceptance criteria, audit pointers).
3. **Third:** Open **only relevant specs** via [docs/INDEX.md](docs/INDEX.md) and the target `src/` or `supabase/migrations/` files.
4. **Fourth:** Load historical or auxiliary docs (`docs/05-design/*`, `docs/FEATURE_INVENTORY.md`, `docs/qa/*`) only when needed.

Do **not** preload all documents in `docs/` for routine tasks.

---

## 2. Product Goal & Verified Stack

**Goal:** Adaptive TOEIC learning platform built around *"understand why an answer is wrong"*, server-side answer shielding, FSRS spaced repetition, and Adaptive Rolling Mastery.

**Actual Stack (`package.json`, `src/`):**
- **Frontend:** Next.js `16.4.6` (App Router, Turbopack), React 19, TypeScript strict, Tailwind CSS v4, Lucide React.
- **Backend:** Supabase Postgres (26 SQL migrations including `20261119000001` & `20261119000002`), `@supabase/ssr` cookie auth, `src/proxy.ts` guard, RLS on all 20 public base tables verified locally, `SECURITY DEFINER` RPCs (`SET search_path = public`).
- **Pure Core (`src/core/`):** `ts-fsrs` `5.4.2` (server-side), Adaptive Rolling Mastery (`wilson.ts`), practice reducer, drill, ETS Reading & Listening exam scoring/timer, dictionary helpers.
- **Testing:** Vitest (`51` suites in release audit), Playwright + `@axe-core/playwright` (WCAG 2.1 AA), and `pgTAP` SQL test suite (`supabase/tests/*.sql`).

**Implemented Modules (beyond MVP spec):** Auth (`/login`, `/reset-password`, `/auth/callback`, Google OAuth), Dashboard (`/`), Part 5 Practice & Drill (`/practice/*`), Reading Part 6/7 (`/reading/[id]`), Reading & Listening Exam Simulators (`/exam/*`, `/exam/[slug]/listening`, `/exam#history`), Vocab & Curated Decks (`/vocab`), FSRS Review (`/review`), Stats (`/stats`), Learning Hub (`/learn/*`), Profile (`/profile`), Legal (`/terms`, `/privacy`), Admin (`/admin/*`), Audio TTS Proxy (`/api/audio/tts`).

---

## 3. Approved Invariants & Safety Guardrails

1. Answer keys (`question_answers`, `exam_set_answers`) never leave the server before valid submission.
2. Drill is 100% client-side — never writes DB or changes mastery.
3. Mastery uses **Adaptive Rolling Mastery (D-25)**: `z = 1.0`, sliding window of 20 most recent attempts, fast-track `n >= 8` & `>= 90%`, thresholds `5 / 50 / 75`. **Never query obsolete SQL view `v_skill_mastery`** (still uses D-03 `z = 1.96` all-time).
4. No timer in daily Part 5 practice (Exam Simulator `/exam` uses 75 min per D-27).
5. One Primary button per screen; WCAG 2.1 AA; preserve 100% of curated CDN `audio_url` assets (`audio.tflat.vn`, etc.).
6. RLS enabled on all tables; clients cannot self-escalate `profiles.role`; `src/core/` stays pure (no DB/React/DOM); `createAdminClient()` is server-only; schema/RLS edits go through timestamped `supabase/migrations/`.

**CRITICAL TEST GUARDRAIL:**

Treat the primary `.env.local` as production. Default to offline `RUN_LIVE_DB_TESTS=0`; `tests/db-safety-guard.ts` blocks known production refs. Live integration/E2E only in a separate environment with explicit local/staging URL and matching test keys; never bypass guards, link/push migrations or seed production. See WP11 for local-only evidence.

---

## 4. State Separation — 2026-12-11 release audit

- **Current local candidate:** WP00–WP11 implemented in working tree based on `d5c18f1`. Review [WP11_RELEASE_COMPLIANCE.md](docs/workpackages/WP11_RELEASE_COMPLIANCE.md) first for current evidence and blockers; prior November audit is historical, not an assertion that all original vulnerabilities still exist.
- **Verified local:** typecheck/lint/build; Vitest 407 passed / 16 intentionally skipped, live integration 24/24, pgTAP 47/47, all 20 public base tables RLS enabled, 66 distinct E2E cases pass across runs after test-only selector corrections. Production state not reverified.
- **New modules:** daily learning recommendations, per-tag ARM window, vocabulary/FSRS scope, focused grammar/reading workspace, analytics, local Listening Studio and deterministic Guided Tutor (pilots). No new migrations or dependencies in this campaign.
- **Release status:** INTERNAL REVIEW CANDIDATE; PUBLIC BETA NO-GO. Content rights, full privacy/export lifecycle, actual audio/device and full final regression, representative performance/staging verification remain open. See [CONTENT_RIGHTS_REGISTER.md](docs/CONTENT_RIGHTS_REGISTER.md).
- **Latest local gate (RC-03):** 412 offline tests passed / 16 deliberate live skips, 24/24 live integration, 47/47 pgTAP, 68/68 Playwright in one invocation, build/typecheck/lint pass. See RC reports for scope and remaining blockers.
- **RC follow-up (2026-12-11):** Owner confirms mock exam text is independently authored, not real ETS questions. [RC02_PRIVACY_LIFECYCLE.md](docs/workpackages/RC02_PRIVACY_LIFECYCLE.md) records personal export v2, local deletion/logout verification; [RC03_LOCAL_RELEASE_GATE.md](docs/workpackages/RC03_LOCAL_RELEASE_GATE.md) records repeatable isolated test runner and synthetic benchmark. Media/other content rights, browser-local account isolation, retention policy, remote staging, representative load and actual-device/audio sign-off remain open. No commit, push, deploy or production mutation authorized.

---

## 5. Layer 2 & Layer 3 References

| Layer | Path | Use When |
| :--- | :--- | :--- |
| **Layer 2** | [docs/RECOVERY_PLAN.md](docs/RECOVERY_PLAN.md) | Checking active recovery batch, status, dependencies, and compact audit index (`RC-01..15`, `MD-01..07`). |
| **Layer 3** | [docs/INDEX.md](docs/INDEX.md) | Navigating detailed specs, design tokens, and agent skills. |
| **Layer 3** | [docs/03-decisions/D-log.md](docs/03-decisions/D-log.md), [PD-log.md](docs/03-decisions/PD-log.md) | Verifying approved architectural/product decisions. |
| **Layer 3** | [docs/04-business-rules.md](docs/04-business-rules.md), [docs/06-architecture.md](docs/06-architecture.md) | Checking domain rules, DB schema, RLS, and RPC contracts. |
| **Layer 3** | [tests/REGRESSION_CHECKLIST.md](tests/REGRESSION_CHECKLIST.md) | Running mandatory pre-completion regression checks. |
| **Historical** | [docs/qa/m12-audit-report.md](docs/qa/m12-audit-report.md), [docs/FEATURE_INVENTORY.md](docs/FEATURE_INVENTORY.md) | Preserved pre-audit snapshots (explicitly superseded). |
