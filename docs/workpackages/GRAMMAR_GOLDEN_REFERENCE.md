# Grammar Golden Reference — Danh từ (Word Form)

Owner acceptance: 2026-12-12. Scope: guided grammar learning, using Word Form / part 1 as the approved reference. This is a rollout standard, not a production release approval.

## Instructional contract

1. Theory: one meaningful rule per screen; keep explanation and worked examples together. Switch examples in place. Use the shared semantic palette and underlines with textual role labels; do not guess annotations from suffixes. Optional notes remain secondary.
2. Recognition: use a different sentence from the worked example. If the question names a target phrase, underline and color the whole phrase before answering. Never identify the correct constituent separately at this stage. Independent recognition without a named target need not have a visual cue.
3. Fill-in: show the unfilled sentence and concrete candidate words/forms, not a list of explanations in place of candidate words. No answer-bearing semantic marks or solution legend until correct or explicit reveal.
4. Feedback: wrong answers receive a useful hint and allow retry without showing the solution. Correct answers retain the visible green check, complete the sentence if needed, and reveal authored semantic roles with a textual legend. Explicit reveal is not an independent correct answer. Respect reduced motion. No auto-advance.
5. Sequence: explicitly map each tutor/practice item to taught prerequisites. Teach foundations before advanced combinations. A topic tag or module number alone is not proof that a question is in scope.
6. Layout: one meaningful learning unit at a time, responsive at 360/768/1280px, readable keyboard focus, Next and Back remain available in the viewport. Permit internal scrolling for long content or accessibility; do not clip content or force a minimum empty card height. Preserve reference mode and local exercise progress.

## Approved exemplar

Route: /learn/word_form?part=1&step=tutor-noun
- Prompt: The firm approved a new budget.
- Before answering: one semantic mark covering exactly a new budget, role noun (phrase); no solution legend.
- Question: Từ nào là danh từ trung tâm trong cụm a new budget?
- Options: new / budget / approved.
- Wrong selection: retain the single phrase mark, no solution legend; hint and retry.
- Correct selection: separate marks a (determiner), new (adjective), budget (noun), with distinct colors and a legend. Explain that budget is the head noun and new modifies it.
- Neighboring adjective/adverb questions remain in their respective modules, not the noun module. Their fill-in prompts remain unfilled and unmarked.

## Implementation and release boundaries

Shared UI: tutor-sentence.tsx, lesson-highlights-context.tsx, lesson-guided-flow.tsx. Authored data and prerequisites: lesson-tutor.ts. Screen ordering: lesson-flow.ts. Semantic roles: src/core/lessonSemanticRoles.ts. No new palette or runtime POS inference needed.
These public tutorial examples are low-stakes client-side practice, not protected exam answer keys. Do not extend client-side solution rendering to protected exam data or change ARM, FSRS, scoring or database behavior.

## Acceptance gates for subsequent batches

- Curriculum audit: verify the actual preceding theory and every target phrase/answer against the rule. Review each distractor and feedback for correctness and ambiguity.
- Test exact prompt text, highlight spans, solution text, offsets, wrong-answer behavior, correct-answer behavior, explicit reveal, navigation and reduced motion.
- Run tests/tutor-curriculum.test.ts, tests/focused-study.test.ts, tests/lesson-tutor.test.ts and tests/semantic-highlights.test.ts. For logic/UI modifications also run full typecheck, lint and regression suite; follow tests/REGRESSION_CHECKLIST.md.
- Inspect actual desktop/mobile renders. Report which items are covered versus not audited. Get owner approval for the first representative screen before expanding each batch. Do not treat an automated pass as proof of learning efficacy.

## Proposed rollout (not yet executed)

Batch 1: remaining Word Form modules, one module at a time. Batch 2: nouns/pronouns and adjectives/adverbs. Batch 3: remaining grammar topics in curriculum order, with prerequisites audited before adding interaction. Full production release remains separately gated. Preserve the approved noun screen; changes require explicit rationale and regression checks.

## G1–G2 implementation checkpoint — 2026-12-12

Word Form parts 2 and 3 now each have three tutor screens after the corresponding module theory. Existing tutor-0 and tutor-1 remain stable. Added tutor-adj-link (linking verb recognition), tutor-adj-object (object complement fill-in), tutor-adv-aux (adverb between auxiliary and main verb recognition), tutor-adv-degree (degree adverb fill-in). Each new entry matches an exact prerequisite rule title. Recognition highlights the whole named phrase before response; fill-in stays blank and unmarked. Correct/reveal uses authored semantic roles; wrong selection retains the prompt. Five overgeneralized theory statements/tips corrected within these two modules only. No new questions in other modules, no scoring or database changes. Existing noun reference preserved.

Typecheck and full lint passed. Four targeted suites 16/16 passed (including Chromium 360/768/1280 and scoped axe for representative new screens); image artifacts in docs/qa/rc07-focused-study. Full offline regression and authenticated E2E not yet confirmed in this checkpoint. Owner visual acceptance pending.

Follow-up: preview built successfully (HTTP 200 on /login at port 3003). Full offline run: 479 passed, 16 skipped, three legacy Visual Learning V2 tests timed out due to obsolete concept-button selectors. Updated those tests to select the current rule/tense comboboxes while preserving recall, atlas, roadmap, accessibility and overflow assertions; separate rerun 3/3 passed. Aggregate 482 passed across two runs, not one clean full run. Inspected actual desktop linking-verb and mobile degree-adverb screenshots; footer visible and semantic labels legible. No authenticated E2E, DB test, owner acceptance or production release in this checkpoint.

## G3–G4 implementation checkpoint

Owner accepted G1/G2 presentation and authorized G3/G4. Added three tutor questions for the three verb/word-family rules, and three tutor questions for the three recap traps. Each question follows its taught rule/trap. Seven new worked examples and eight annotated recap/correct examples bring the semantic annotation corpus to 348 entries; Word Form detailed examples 50/50 annotated. Corrected finite verb vs bare infinitive explanations, suffix overgeneralizations, non-linear word-family wording, person vs thing, -ly and dual-function traps. Extended inline English only for parts 4/5; preserved the earlier G1/G2 dictionary and approved prompts. New explicit formulas for G3; no scoring, exam answer, or database changes. Reviewed desktop and mobile tutor captures.

Typecheck and full lint pass; targeted six suites 22/22 passed across two runs. Full offline regression: 481 passed, 4 failed, 16 skipped (68/70 suites). Restored legacy highlight fallback to curated semantic spans for examples without old entries, and restored explicit Quá khứ phân từ formula label. Both affected suites reran 17/17 passing; aggregate 485 unique tests passed across initial full run and repair rerun, not a single clean post-fix full run. Final compatibility preview rebuilt, HTTP 200 /login at localhost:3003, synthetic local DB only. Owner acceptance for G3/G4, authenticated E2E, live DB, commit, merge and production deployment remain pending. No claim of independent item-level audit of the entire exam bank or measured learning effectiveness.

## G4 final recap — pending owner review (2026-12-12)

Owner accepted G3. G4 now uses 24 authored ending examples (9 noun, 8 adjective, 2 adverb, 5 verb) with Vietnamese meanings and only the reviewed ending highlighted. Shared G4 recap/trap components are used in guided and reference modes. The three traps focus on the changed word, with an additional valid construction for the -ly and dual-function traps. Added four ungraded transfer questions using the previously taught succeed family, one for each word class, after the recap. Existing 15 scored exercises and IDs unchanged. G0–G3 authored rules and questions unchanged.

Typecheck and full lint passed. G4 data, tutor curriculum, and general tutor suites 13/13 passed. Initial focused-study test failed on all three viewports because selecting the already-active first recap item left the menu open, and the next test click closed it. Fixed the test's menu-state handling; focused-study rerun passed 3/3 across 360/768/1280px in two invocations, including scoped axe checks. Inspected desktop noun-ending and mobile -ly trap renders. Preview rebuilt, /login returned HTTP 200 at localhost:3003. No full post-change regression, authenticated E2E, live DB, commit, merge, or production deployment. G4 remains pending owner acceptance.

## Word Form — owner acceptance and local baseline (2026-12-12)

The owner has accepted G0–G4, including the final trap explanations. This supersedes earlier pending-owner-review statements. Word Form is the approved instructional exemplar for the next grammar topics; it is not a production release approval.

Additional acceptance criteria distilled from the owner's reviews:
- Start with plain Vietnamese and a short concrete example before technical terminology.
- Mark only the current teaching focus. For endings, mark the authored suffix only; for word families, separate meanings and use each form in a real sentence.
- Visually distinguish English embedded in Vietnamese; make formula colors agree with example roles.
- Cover every taught alternative, including sentence-final adverbs with and without objects.
- Explain traps through why they are tempting, the relevant structure, the wrong and correct choices, and a transferable decision rule.
- Keep a learner-paced Next/Back flow. No automatic advancement or disclosure of fill-in answers before a correct response or explicit reveal.

Final offline verification on the approved working tree: npm run typecheck PASS; npm run lint PASS; npm run test -- --maxWorkers=4 PASS in one invocation (72/72 suites, 490 passed, 16 live DB skipped, 0 failed; 217.60 seconds). Focused Study passed at 360/768/1280px. Git diff --check passed. The existing production build preview had passed in the final G4 refinement. Authenticated E2E/live DB were not run: current .env.local resolves to a blocked production Supabase project, not an isolated test DB. No production data accessed by this checkpoint. No independent NotebookLM source audit or measured learning efficacy claimed. Local checkpoint only; no push, merge, or deployment authorized by this approval.
