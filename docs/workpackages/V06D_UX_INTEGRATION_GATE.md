# V06D — UX Polish & Integration Gate

Date: 2026-12-25. Branch: `feat/phase2-ux-polish-integration` → `dev`.

## Scope
Phase 2 UX polish and integration audit across core learner surfaces:
- **V06C Vocabulary practice rooms**:
  - `src/features/vocab/components/contextual-reading-practice.tsx`
  - `src/features/vocab/components/contextual-practice.tsx`
  - `src/features/vocab/components/collocation-practice.tsx`
  - `src/features/vocab/components/confusable-practice.tsx`
- **Exam Catalogue**: `src/features/exam/components/exam-list-view.tsx`
- **Baseline verification audit (unchanged)**: Dashboard (`src/features/dashboard/components/dashboard-view.tsx`), Study Hub (`src/features/study/components/study-hub.tsx`), Exam Simulators (`src/features/exam/components/reading-exam-simulator.tsx`, `src/features/exam/components/listening-exam-simulator.tsx`).

Not modified in Phase 2: `src/core/`, database schema/migrations/RLS, APIs, curated decks (3,233 rows), and `audio_url` data.

## Exact Changes

1. **Mobile 360px density & above-the-fold visibility (V06C rooms)**
   - Tightened mobile vertical padding/header scale (`p-3 sm:p-4`, `space-y-3 sm:space-y-4`, `text-xl sm:text-2xl`, `text-base sm:text-lg`) in `contextual-reading-practice.tsx`, `contextual-practice.tsx`, `collocation-practice.tsx`, and `confusable-practice.tsx` so the practice question heading stays visible inside the 360×900 viewport (`Câu 1/` `y < 900`).
   - Preserved passage text readability, 44px+ touch targets, sticky/post-answer feedback gating, and single Primary CTA per step.

2. **Programmatic focus visibility (`focus-visible`)**
   - Added `focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2` on programmatically focused `<h2 tabIndex={-1}>` question headings in all four V06C practice rooms so keyboard users get an unmistakable token-based focus ring (`color.primary.default` `#2563EB`) when focus moves between questions.

3. **Exam catalogue copy honesty (non-ETS / independent attribution)**
   - `src/features/exam/components/exam-list-view.tsx`:
     - Renamed card badge `ETS TEST #N` → `Đề {index + 1}`.
     - Renamed status pill `Đã thẩm định` → `Tự biên soạn` (concise single-line pill).
     - Updated empty-state and default description copy to clarify exams are independently authored practice simulations, not official ETS tests, and scores are not ETS-certified.
   - Updated browser assertions in `tests/focused-exam-stats.test.ts` to guard against regression to `"Đã thẩm định"` and assert `"Tự biên soạn"`.

## Design QA Audit (100-Point Rubric)

Audited surfaces: V06C vocab practice rooms, Exam Catalogue, Dashboard, Study Hub, Exam Simulators (Reading & Listening).

| Surface | Hierarchy & DS `/20` | Typography & Spacing `/20` | Anti-Slop `/20` | Mobile & Responsive `/20` | A11y & States `/20` | Total `/100` | Verdict |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| V06C Vocab Rooms (Reading, Contextual, Collocation, Confusable) | 19 | 18 | 19 | 19 | 18 | **93** | **READY** |
| Exam Catalogue (`exam-list-view.tsx`) | 19 | 18 | 19 | 18 | 18 | **92** | **READY** |
| Dashboard (`dashboard-view.tsx`) | 19 | 18 | 19 | 18 | 19 | **93** | **READY** |
| Study Hub (`study-hub.tsx`) | 19 | 18 | 19 | 19 | 19 | **94** | **READY** |
| Exam Simulators (Reading & Listening) | 19 | 19 | 19 | 19 | 18 | **94** | **READY** |

Automated checks across 360px, 768px, and 1280px viewports:
- **0** axe-core WCAG 2.1 AA violations (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`).
- **0** horizontal overflow (`scrollWidth <= clientWidth`).
- **0** page errors in browser harness runs.
- `contextual-reading-ui.test.ts`: 360px question `y < 900` verified.
- Every audited surface maintains one Primary CTA and consistent project tokens (`Be Vietnam Pro`, `JetBrains Mono` with `tabular-nums`, `#2563EB` / `#0F172A` / `#475569` palette).

## Automated Verification Evidence

Run sequentially (no parallel build + test execution):
1. Targeted UI suites (`--maxWorkers=2`): **7/7 files passed, 23/23 tests passed**
   - `tests/contextual-reading-ui.test.ts` (3/3)
   - `tests/collocation-practice-ui.test.ts` (3/3)
   - `tests/confusable-practice-ui.test.ts` (3/3)
   - `tests/contextual-practice-ui.test.ts` (3/3)
   - `tests/focused-dashboard.test.ts` (3/3)
   - `tests/study-hub-ui.test.ts` (4/4)
   - `tests/focused-exam-stats.test.ts` (4/4)
2. `npm run typecheck`: exit 0.
3. `npm run lint -- --max-warnings 0`: exit 0.
4. `npm run build`: exit 0.
5. Full Vitest suite (`RUN_LIVE_DB_TESTS=0 npm run test -- --maxWorkers=2`): exit 0, **115/115 test files passed**.

## Scope Boundaries & Deferred Work

- Browser checks above run against isolated offline Chromium harnesses and synthetic fixtures (representative of the real React components and compiled Tailwind CSS), not a full authenticated production/staging E2E session.
- Live Postgres/PostgREST verification of unapplied migrations (`20261212000001_learn_progress_snapshots.sql`, `20261213000001_fsrs_learning_steps_and_cas.sql`, `20261213000002_normalized_review_topic.sql`), staging cloud rehearsal, and public-release compliance gates remain deferred to Phase 3 and Phase 4 respectively.
