# P06 — Adaptive Learning V2 (pass 1)

## Scope
20 existing review skills in 16 grammar topics. Add 40 authored questions to the 40 V1 questions, for four stable variants per skill: 0/1 foundation, 2 consolidation, 3 application. Each item has four options and four authored explanations. Difficulty labels are editorial, not psychometrically calibrated. No generative AI or external API.

## Scheduling and feedback
- Extend validated persisted variant IDs from 0..1 to 0..3, retaining old records, account-local scope, original interval policy (1/3/7/14/30 days).
- Select a different question at each review, progressing to higher editorial levels with successful scheduled retrieval. Six skills have explicit contrast groups (conjunction, time, gerund, modal, collocation, voice-aspect). If possible, select a different question on the same contrast after an error. Otherwise choose foundational review. No inference about the learner's mental state; explain the chosen distractor.
- Prior wrong answer and its authored explanation available in a collapsed disclosure. Separate per-skill reasoning hint, counted as assistance. Hints reset with each question.
- A repeat of the same previously missed item is not independent retrieval; an identical item cannot advance interval level, even when due. Same-session completed-item reattempts do not update schedule unless a new error has occurred. Similar-question action prefers unvisited variants.
- Prioritize unresolved errors among due skills. No changes to required self-practice results, completion gates, or TOEIC scores.
- Data remains stored in browser per account; no new migration or server sync.

## Verification
- 12/12 unit tests (adaptive review + study completion), including 80 unique stems, four explanations per item, V1 compatibility, roundtrip variant IDs, contrast selection and repeated-item guards (job-80).
- 4/4 targeted Chromium tests on 360px and 1280px (job-81): missed-answer review, new variants, assisted result, repeated-answer invariance, four distinct questions in session, no horizontal overflow.
- Further targeted regression and strict lint/type check conducted separately; consult final run results.

## Remaining
Bank covers 20 selected skills, not all grammar rules or main practice/test items. No calibrated difficulty, individualized error model, independent item-level validation, learning outcome trial, full E2E, commit or production deployment. P01 E2E and P02 server synchronization still open. P07 must reconcile remaining release gates rather than declaring the entire operation done.
