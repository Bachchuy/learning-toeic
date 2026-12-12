# P03 — Academic quality audit, pass 1 (2026-12-12)

Scope: core grammar explanations, formulas, traps and targeted self-practice items for the 16 grammar topics. This is a risk-based editorial pass, not independent certification of every sentence or every TOEIC question. ETS does not prescribe the 16-topic taxonomy.

## Reference register
- S1 Cambridge: subject–verb agreement https://dictionary.cambridge.org/us/grammar/british-grammar/subject-verb-agreement ; each https://dictionary.cambridge.org/grammar/british-grammar/each- ; none https://dictionary.cambridge.org/grammar/british-grammar/no-none-
- S2 Cambridge: passive forms https://dictionary.cambridge.org/us/grammar/british-grammar/passive-forms ; causative https://dictionary.cambridge.org/us/grammar/british-grammar/have-something-done
- S3 Cambridge: although/though https://dictionary.cambridge.org/grammar/british-grammar/although-and-though ; conditionals https://dictionary.cambridge.org/grammar/british-grammar/conditionals-if ; other conditions https://dictionary.cambridge.org/grammar/british-grammar/conditionals-other
- S4 Cambridge: verb patterns https://dictionary.cambridge.org/grammar/british-grammar/verb-ing
- S5 Cambridge: relative pronouns https://dictionary.cambridge.org/us/grammar/british-grammar/relative-pronouns/
- S6 Cambridge: must/have to https://dictionary.cambridge.org/grammar/british-grammar/have-to-and-must ; must and deduction https://dictionary.cambridge.org/us/grammar/british-grammar/must
- S7 Cambridge: quantifiers https://dictionary.cambridge.org/grammar/british-grammar/little ; adjective positions https://dictionary.cambridge.org/us/grammar/british-grammar/adjectives-before-nouns ; adverb forms https://dictionary.cambridge.org/us/grammar/british-grammar/adverbs-forms ; comparisons https://dictionary.cambridge.org/us/grammar/british-grammar/comparison-adjectives-bigger
- S8 British Council: present perfect https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/present-perfect ; stative verbs https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/stative-verbs ; inversion https://learnenglish.britishcouncil.org/free-resources/grammar/c1/emphasis-cleft-sentences-inversion-auxiliaries
- S9 ETS: test format https://www.ets.org/toeic/about/listening-reading.html ; preparation https://www.ets.org/toeic/test-takers/prepare.html

## Review disposition
| Topic | Pass 1 finding |
|---|---|
| Tenses | Reviewed usage and sequence notes; removed an ambiguous simple-past distractor. S8. |
| Word form | Existing structure/meaning distinction retained. Further example-level review pending. S7. |
| Subject–verb | Collective-noun dialect distinction and proximity rule clarified; targeted questions revised. S1. |
| Passive | Retained objects, causative experiences, passive infinitives, perfect/continuous limits. S2. |
| Conjunctions/prepositions | Subordinate-clause formula, unless, although/despite item. S3. |
| Gerund/infinitive | Relative time of remembering, stopping, complements, prepositional to. S4. |
| Participles | Meaning rather than object-count heuristic, reduction limits, shared subject. Editorial corrections; detailed reference verification pending. |
| Relative clauses | Who/whom, omission limits and in that distinction. S5. |
| Conditionals | Were/was, should inversion, unless. S3. |
| Comparisons | Reviewed core rules and selected items; detailed alternative-answer audit pending. S7. |
| Nouns/pronouns | Reflexive functions, few/a few nuance, routine luggage question. S7 plus editorial review. |
| Adjectives/adverbs | Experiencer vs stimulus and object complement distinction. S7 plus editorial review. |
| Modals | Obligation overlap, should have, deduction, remove unsupported probability; revised ambiguous options. S6. |
| Inversion | Auxiliary-dependent verb form and time context for rarely question. S8. |
| Collocations | Core contextual approach retained; corpus and distractor verification pending. |
| Parallel structure | Corresponding grammatical function rather than identical word class in every sentence; editorial review. |

## Change and verification
- 60 targeted text replacements in grammarLessons.ts, lessonExercises.ts, lessonExtraExercises.ts; two dependent title-key updates in lessonExtraExamples.ts and lesson-tutor.ts.
- Existing exercise IDs and correct indexes retained; one accepted-answer list narrowed after adding explicit routine context. Previously saved attempts are not regraded by this pass.
- Seven targeted test files: 38/38 passing; semantic highlight coverage 287/287. TypeScript passed in the preceding targeted run; full regression after this editorial pass not yet complete.
- P01 historical isolated release run: E2E 52 passed, 4 failed, 18 did not run. Remaining tests concern grammar flow/reference UI; investigation pending. P02 server sync remains open.
- No production database change, deployment or commit.
- Next: independent item-by-item bilingual proofreading, single-best-answer audit (including regional usage), and a source-linked review of every example and transfer item before final release. Automated tests verify implementation and structure, not linguistic truth.
