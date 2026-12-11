# Tenses — Golden Reference rollout audit
Date: 2026-12-12
Approved baseline: f0cb3bf (Word Form G0–G4). This document is an audit and implementation plan, not owner acceptance of Tenses or release approval.

## Measured current state
Source: getGrammarLessonByCode("tenses"), buildLessonMicroModules, buildStudyScreens and getTenseDemo, inspected at the approved baseline. Script executed through tsx; no database used.

| Part | Current group | Screens | Local exercises | Tutor screens |
|---|---|---:|---:|---:|
| 1 | Present | 45 | 3 | 2 |
| 2 | Past | 44 | 3 | 0 |
| 3 | Future and going to | 39 | 3 | 0 |
| 4 | Sequence and used to | 12 | 5 | 0 |
| 5 | Recap and traps | 17 | 3 | 0 |
| Total | | 157 | 17 | 2 |

13 teaching entries = 12 conventional tense/aspect patterns plus be going to; 30 usage examples, 6 comparison topics, 6 sequence rules. 36/39 form demos available; near_future-form, near_future-negative and near_future-question have formula but no sentence because getTenseDemo returns undefined. Keep conventional 12-pattern playground separate from the extra future expression.

## Findings and priorities
- P0: Current present/past/future groups are long (128 screens across three groups), with each affirmative/negative/question on separate screens and usage taught after forms. Audit whether learners can understand meaning before memorizing conjugation. Preserve existing stable deep links and exercise IDs when introducing meaningful grouped form tabs. Do not simply combine all rules onto one scrolling page.
- P0: Two tutor steps are attached to the present group; recognition repeats the worked demo "The clerk checks invoices every morning." Replace with an independent example and attach questions to exact tense/usage prerequisites. No tutor in other four modules. Exercise tenses-ex-x6 also depends on past passive; decide whether to add a prerequisite explanation or move to a later appropriate learning point, without changing IDs or answer keys without separate review.
- P0: Source contains absolute wording ("LUÔN chia Hiện tại hoàn thành", "100% là Quá khứ đơn", "chọn ngay" future perfect with by). Audit these claims, examples, distractors and feedback against source before revising; time cues should not substitute for interpreting context. Also review stative verb absolutes, continuous described as necessarily uninterrupted, while/when shortcuts, time-clause will restrictions and used to meanings. Review future exercise stems with ambiguous acceptable forms; don't silently alter scored exercise answers.
- P1: GrammarFormula has limited known tokens and explicit rows for Word Form; Tenses needs reviewed semantic formula rows for each sentence form, including complete alternatives for lexical verbs and be in simple tenses. Explicitly review auxiliary/verb/participle/modal/time role consistency and avoid automatic POS guesses.
- P1: Add missing three going-to demo examples in guided/reference contexts without changing the existing 12-pattern timeline model. Ensure negative/question examples and animations do not assert that an event happened.
- P1: Timeline at the relevant usage screen, not just at end-of-topic overview. Distinguish repeated habits, an event in progress, completed-before-reference relationships and duration. Use a legend, accessible text and reduced motion; do not imply precise durations where source doesn't specify.
- P2: Comparison screens should use shared contexts where feasible, show meaning contrast and provide a new transfer question. Use focused marks, not color everywhere. Distinguish embedded English from Vietnamese and avoid unnecessary technical terminology.

## Staged rollout / verification
T0: baseline checkpoint + code audit (complete). T1: present simple representative screen; source grounding, plain-language meaning first, visible form tabs, lexical verb/be coverage, focused examples, independent tutor. Owner visual approval required before expanding.
T2: remaining present patterns + comparisons, exact prerequisites and local practice alignment.
T3: past patterns and comparisons. T4: future patterns and going-to forms. T5: sequence and used to. T6: recap, traps, mixed practice, regression and owner acceptance.

Per batch: inspect actual source and examples; preserve approved Word Form behavior; apply Golden Reference and project Taste Gate; retain local progress, existing URLs/IDs, no new scoring/DB/auth changes. Verify form examples, exact roles and semantic contrast, no answer leakage, interaction feedback, keyboard, reduced motion, scoped axe, responsive 360/768/1280, typecheck/lint/full offline regression. Owner approval for first screen before expansion. Authenticated E2E/live DB only in verified isolated staging/local environment.

## Blockers and limits
Project requires NotebookLM source query (Raymond Murphy / "Ngữ pháp tiếng Anh cơ bản") before changing curriculum. No notebook_query/source_get_content capability is exposed in the current tool session. This code audit is not a source-verified ESL review. Do not label the identified claims as repaired or author new curriculum as source-verified until the required source is accessible. Production Supabase config is blocked by safety guard; do not execute mutating DB tests against it. No Tenses runtime modifications made in T0.
