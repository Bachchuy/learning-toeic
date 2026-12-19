# V01 — Vocabulary Hub, first implementation pass

Date: 2026-12-12. Approved VOCAB LEARNING LAB campaign. Research basis: VOCAB_RESEARCH_UX_AUDIT.md.

## Figma design
https://www.figma.com/design/GucwiqWNsnDkof2laDInaV
Seven editable frames: desktop today (2:6), desktop search (2:83), mobile today (2:133), mobile explore (2:179), mobile search (2:219), mobile new-word lesson (2:263), mobile independent recall (2:283). Two shared button components. Version 2432116217057935630. Existing product palette and Be Vietnam Pro; font family verified for all seven frames; inspected desktop and mobile today renders. Values 24/5/8/20 are illustrative, not user data. Future guided learning and recall screens are concepts, not functionality shipped. No new Figma AI generated imagery.

## Implementation on dev
- Default Today view, Explore and My Words tabs. Global saved-word search remains mounted across view changes, switches directly to word results, resets notebook/topic scope and initial filters; allows subsequent list filtering. Search only covers saved words, not an external dictionary.
- Daily due-review action lives only on Today. Free review link is labeled accurately and respects IT exclusion. Quick entry into Explore, My Words and visual learning; old Visual Studio jargon removed from these entry links.
- Existing notebooks, topic drilldown, import, detailed word modal, FSRS and visual learning routes preserved. Management controls placed in My Words and hidden during active search; available after clearing search.
- Existing shelf still offers curated books, including unimported books, and IT configuration. Further separation of catalog and personal collection, true topic-first browse, guided new-word plan and resume are not yet implemented.
- Updated authenticated E2E selectors for navigation, preserving actual notebook/topic isolation, IT scope, and visual-learning assertions.

## Acceptance evidence
job-101 exit 0: typecheck, strict ESLint, 12/12 tests (three Chromium viewport cases at 360/768/1280 and nine accessibility audit tests). Focused harness asserts Today default, Explore navigation, hidden daily CTA in search, focus retention, first search result within 900px fixture viewport, existing flashcard recall/requeue/empty/error behavior and automated axe checks. Test screenshots in docs/qa/focused-vocabulary. No real-device or authenticated production QA yet; updated authenticated E2E has not been executed in this pass. Full regression still required. No change to FSRS, database, or vocab data. No commit/push/deploy. Separate prior practice-navigation patch remains in working tree (job-100 12/12).

## Next
V02: stratified review of source decks and sense-level content contract (form, meaning, use), distinguish source-backed data from generated fallback. V03: guided new-word flow. V04: review semantics and FSRS evidence policy. V05: contextual prompts, media and distractors. V06: release gate and learner pilot.
