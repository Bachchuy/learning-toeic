# V02 — Vocabulary content integrity, first pass (2026-12-12)

## Inventory
Automated scan of repository JSON, not production. 3,233 rows, 8 core fields all populated except 212 missing IPA (all IT). No U+FFFD in serialized rows. Six evenly spaced indices per deck manually inspected, total 24 samples (not a statistical error estimate). Cross-deck duplicates not measured. Within-deck duplicate headword candidates: basis, constantly, express, register, productive in Essential 600; preserve because senses and topics may differ. Three repeated example rows. Four source datasets retain their existing HOLD rights status.
| Deck | Rows | Missing IPA | Missing structured family/collocations/synonyms/usage |
|---|---:|---:|---:|
| Essential | 615 | 0 | 0 before corrections |
| TOEIC | 1725 | 0 | 1725 each |
| Idioms | 115 | 0 | 115 each |
| IT | 778 | 212 | 778 each |

Three exact generic synonym bundles in Essential: factor/element/aspect/component 237, handle/manage/perform/execute 235, suitable/standard/proper/effective 76, total 548/615 (89.1%). Matching bundles are indicators of unsafe generated enrichment, not proof every individual field is incorrect. E.g. hotelal, approachment, constantly/constantlily, busy condition. Do not validate based on field completeness. Optional information legitimately absent elsewhere.

## Fixes
- Correct three Essential rows busy, ascertain, hotel (original word/topic/order/core meaning/example intact); 545 remaining exact template matches in revised source. Existing imported records retain their database values and are projected safely at render time; no bulk DB update. Do not claim three corrections propagated into existing user entries.
- Shared learningMetadata projection suppresses optional family/synonyms/collocations/usage for exact three generic bundles, removes known boilerplate explanation. Used by notebook list, detail and flashcard. Conservative omission may temporarily hide some valid material; remaining metadata not independently certified. Raw source preserved except three targeted corrections.
- Detail moves contextual example ahead of expanded lexical fields; avoid borrowing translation of a different context, remove unsubstantiated test-origin and standard claims; do not truncate family meanings. Flashcard removes duplicated POS and generic explanation.
- IPA fallback no longer returns a mixture of spelling and IPA for phrases with an unresolved token. Existing source IPA, inflection fallback and contextual dual pronunciation still need independent review; omission does not imply audio unavailable.
- Deck copy avoids unsupported real-exam/score claims without renaming identity titles. Fix idiom count 114 -> 115. Rights register not resolved.
- Figma same file https://www.figma.com/design/GucwiqWNsnDkof2laDInaV ; V02 frames 4:18 and 4:32, version 2432114018017230075. Editable text and auto-layout; Be Vietnam Pro verified. Illustrative examples, not a claim of UI parity or verified full dataset. No paid generated imagery.

## Sources for corrections
Cambridge Dictionary: https://dictionary.cambridge.org/dictionary/english/busy ; https://dictionary.cambridge.org/dictionary/english/ascertain ; https://dictionary.cambridge.org/dictionary/english/hotelier ; https://dictionary.cambridge.org/dictionary/english/approach . Original examples and Vietnamese usage explanations authored for this pass, not copied dictionary entries. Remaining sense/POS/IPA/translation/collocation/family and source rights review unresolved.

## Acceptance
Job-102 exit 0: strict typecheck/lint, 33/33 tests on initial implementation. Subsequent refinements include context pairing/order and deck wording; job-103 reruns gates and injects known invalid metadata in browser fixture. Do not certify final snapshot until job-103 result recorded. Full authenticated E2E and full regression still pending. No production mutation, no commit/push/deploy.
## Next
V02B: evidence-backed corrections prioritized by frequency, not auto-generated completion; separate sense/POS and source/verification status. Review existing legacy data without overwriting personal edits or FSRS. V03 guided new learning can use conservative content projection but must not treat the corpus as certified.
