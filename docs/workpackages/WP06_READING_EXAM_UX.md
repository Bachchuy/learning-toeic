# WP-06 — Reading & Exam Experience

Owner approved continuation 2026-12-10. Scope: Part 6/7 standalone reading workspace, reading exam simulator/navigation, result wording/filter, focused regression. Part 5 existing adaptive explanation retained unless specific defects found.

## Taste Gate R2
- DESIGN_READ: EdTech focused learning/exam workspace; users read, select, navigate and submit. One primary submission action. Hierarchy: document, question, options, progress, explanation after submission.
- TASTE_DIRECTION: existing Precision Swiss, custom Tailwind, docs workspace preset; variance 5, motion 1, density 5; blue accent, warm white/neutral, existing fonts. No decorative gradients, fake timers, or invented evidence.
- UI_PLAN: independent keyboard-scrollable document pane at desktop 1280; stacked or toggle panes at mobile 360; question navigator and answered/incorrect counts, 44px targets, visible status beyond color, explicit loading/error/empty/success. Preserve source passage text; no guessing structured multi-document boundaries. No changes to DB, scoring or answer masking.
- PRE_FLIGHT_LITE: 1–9 YES (brief, page, action, direction, anti-slop, responsive, a11y, states, copy). PASS_TO_CODE.

## Implementation and verification
- Consolidated Part 6/7 into ReadingWorkspace. One question at a time, two-pane desktop with independently scrollable document, mobile document/question switch, dynamic counts, answer selection/status, explicit error and empty states, duplicate-submit guard. Part 6 resolves markers by explicit order or conventional four-question group; unknown markers stay verbatim. After successful server grading, review first wrong question and show corrected blanks and structured explanation. Existing passage text/context preserved; content_blocks schema still unknown and not interpreted.
- Reading exam: document and question side-by-side when viewport permits, palette dynamic part counts, 44px targets and labelled flags/current question, no grammar-tag hint in timed workspace, guarded submission and answer edits, confirm leaving with answers, result filters separate answered-wrong from unanswered. Server scoring and masking unchanged.
- Shared timer: monotonic elapsed-time countdown, pause/resume, generation-based reset, single expiry callback outside state updater. No server-authoritative deadline or reload recovery. Reading client submission guard is not server idempotency. Listening uses same tested hook; no full listening E2E.
- Typecheck, lint, diff check PASS. Vitest 46/46 suites, 370 passed, 16 deliberate live-test skips, exit 0. Six added tests: five blank mapping cases, one real Chromium React StrictMode timer case. Existing reading source regression updated to check shared component's fail-closed handling and wrapper delegation; SQL/RPC checks retained.
- Isolated production build PASS (30/30 static pages), 4/4 targeted E2E PASS at 360/1280, repeated with screenshots. Part 6/7 migration fixtures graded by real local RPC; synthetic full reading exam checks navigation, flag, single stored attempt, 99 unanswered masked, results filter. Synthetic exam E2E local-only with fixture cleanup. No production access. Six QA screenshots saved locally in docs/qa/wp06-reading/ (ignored). Inspected Part 7 desktop and Part 6 mobile: readable, no horizontal overflow; long content still requires vertical scrolling.
- Not a complete WP06 release acceptance: no redesign of standalone Part 5 runner, no parsed multi-document blocks, no root-cause diagnosis beyond existing evidence/explanation and result filters. Full expanded E2E suite, manual WCAG, real listening workflow and persisted exam sessions remain unverified. No new dependencies, migrations, commits, push or deploy.

Status: READY FOR OWNER REVIEW (scoped).
