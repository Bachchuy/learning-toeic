# P04 — Pedagogy audit (pass 1)

## Scope and evidence

- Guided discovery: British Council, https://www.teachingenglish.org.uk/professional-development/teachers/teaching-knowledge-database/d-h/guided-discovery
- Explicit instruction and worked examples: AERO, https://www.edresearch.edu.au/guides-resources/practice-guides/explicit-instruction-practice-guide-full-publication
- Alternating worked examples with practice, retrieval, explanatory questioning: IES, https://ies.ed.gov/ncee/WWC/PracticeGuide/1

These motivate the design, not proof of learning gains in Learning TOEIC itself. No learner trial has been conducted.

## Changes

1. Added a bilingual introductory worked example and two explanatory steps for each of the 16 topics. The existing first study screen contains the primer, so there are no new screen IDs or scored requirements. The four advanced introductions (conditionals, modals, comparisons, inversion) are initially open; other primers are optional. Word form, tenses, passive, participles and inversion include prerequisite terminology as appropriate.
2. Reviewed the existing tutor prerequisite map. In non-tense section modules, tutors with a resolvable rule anchor now follow that rule immediately, rather than appearing as an end-of-theory batch. Unanchored summary and tense activities retain their previous ordering. Existing IDs and question texts are unchanged.
3. Preserved the prior exercise prerequisite bridges, summary practice, adaptive review, and completion criteria. The changes do not require the learner to complete supplementary questions to mark a module finished.

## Acceptance

- TypeScript PASS.
- Five focused unit test files: 27/27 PASS. The curriculum assertions now verify actual adjacency of anchored tutors and prerequisite rules rather than assuming all theory must precede every tutor. Existing prerequisite and completion tests pass.
- Chromium component harness: 2/2 PASS (360px and 1280px), opening all 16 primers, verifying two explanation steps and absence of document-level horizontal overflow, and answering a tutor immediately after its subject–verb rule.
- git diff --check PASS.

## Remaining limits

The first pass does not reorder existing module IDs, re-author every detailed rule or prove learning outcomes. Primers currently apply to guided study, not the full reference page. P05 visual audit, independent learner usability sessions, time-on-task measurement and a complete release regression are pending. P01 has four unresolved historical E2E failures; P02 server synchronization and detailed P03 item-level review remain open. No commit or production changes.
