# P05 — Visual & UX polish (pass 1)

## Method
Chromium component harness, real Learn components, 360x740 and 1280x900. Sample first, formula, tutor, exercise and finish screens in each micro-module when present; duplicate selections removed. 276 samples per viewport, 552 total. Post-change assertions wait for exact topic/part/screen ID before measuring. Captured 7 representative JPEGs per viewport before and after; manually inspected mobile roadmap and exercise before/after plus initial tense screenshot. This is not a human review of all 552 screen samples or full authenticated E2E.

## Findings and changes
- Mobile roadmap: primary learning action was below the introductory illustration. Move action ahead of optional explanation and sketch; keep illustration accessible via disclosure. Reduce heading size, duplicate goal metrics and excessive card padding.
- Guided exercise: double card padding, repeated question number and cue; mobile check button below visible pane. Remove inner card frame in guided mode only, keep reference/list cards framed, simplify metadata, reduce spacing and keep >=44px answer controls.
- Make skipping unanswered questions secondary; keep normal next action primary. Top-align learning content; remove focus outline from programmatically focused non-interactive heading only, keep visible focus on controls. Keep progress and answer logic.
- Improve label readability: natural case instead of small uppercase monospaced text; no duplicate status glyph in status badge; no duplicate cue label; no unsupported ETS claim in catalogue filter/sort. Inactive answer text no longer uses reduced opacity.
- Resume CTA reflects completion, saved position or prior attempts.

## Evidence
- Before/after images and metrics: Windows %TEMP%/toeic-p05-before and %TEMP%/toeic-p05. No screenshots added to tracked source.
- Post-change 276/276 sampled screens at each viewport; no horizontal overflow in pane or document; footer within viewport. Minimum pane 468px mobile vs 456px before; desktop 654px unchanged.
- First Word Form MCQ check button fully inside visible region, primary learning CTA inside viewport on both sizes.
- Vitest visual audit: 2/2 PASS (job-77); compact roadmap/formula interaction: 3/3 PASS at 360/768/1280 (job-78); TypeScript and ESLint zero warnings passed after main edit (job-76). Tests verify geometry and selected interactions, not every visual or accessibility property.
- No new scored requirements, database updates, deployment or commit.

## Outstanding
Full authenticated E2E (historical P01 failures), full regression, accessibility sweep across expanded states, manual tablet and real device/keyboard verification, independent learner testing, P02 server sync and P03 detailed item-level audit remain outstanding. P06 adaptive learning is next.
