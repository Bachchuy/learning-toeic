# Vocabulary learning — research and UX audit (2026-12-12)

## Scope and evidence
Read current dev source of /vocab, /review, vocabulary details, curated decks, Visual Studio, review modes and server actions. Inspected existing Chromium QA images (notebook 360/1280, front/back 360) from docs/qa/focused-vocabulary; fixture uses a single hotel card, not authenticated production or a representative full library. No user observation, actual device/audio validation, or full item-level corpus review. Recommendations only; no vocabulary application edits or DB writes in this pass.

## Findings (priority and evidence)
- P0 — Rating validity: typing-mode-card.tsx exposes all four FSRS ratings even after incorrect or hinted recall; quiz-mode-card.tsx maps every correct selection to Good; speaking-mode-card.tsx exposes the target, auto-plays it and lets a user choose Good even if speech recognition is unavailable or misses. These are different memory tasks, not equivalent evidence of unaided recall. Keep current FSRS engine; distinguish recognition, assisted recall, unaided recall and imitation before changing schedule semantics. Existing speaking feedback correctly states ASR is not phoneme/stress assessment; preserve that warning. Do not retroactively rewrite historical ratings.
- P0 — Schedule semantics: review/actions.ts silently falls back from an empty scoped due queue to free study, and review-view.tsx writes ratings to the same FSRS card; make due vs deliberate learning vs free practice explicit. Do not advance scheduling from optional games or immediate repetitions of a displayed answer without validated policy. Preserve atomic server rating RPC.
- P1 — Information hierarchy: vocab-list-view.tsx 635–820, 1390–1488. Search results on 360px fixture start below fold because global review hero, visual link, tabs, toolbar, breadcrumbs and filters remain above. Separate Today, Explore, My words; search leads directly to results. Keep review CTA first on landing, but not duplicated above search results. Move management to contextual actions, preserve access.
- P1 — Teach before test: import deck + review and default typing in review-view.tsx may expose unfamiliar vocabulary to production testing first. Distinguish unreviewed vs due, a small guided learning batch with form, meaning, pronunciation, example then recognition and independent recall. User-controlled batch size and due workload, do not bulk-import by default without clarity.
- P1 — Card content: flashcard back QA shows duplicate POS and generic generated explanation (hotel as subject/object in commercial contracts). Detail already has word family, collocations, synonyms, antonyms and notes. Use concise verified core sense, contextual example + translation, useful collocation; expand richer details on demand. Treat a sense/POS/context as the unit of learning. No forced image for abstract words. Missing data must be omitted or identified, not invented.
- P1 — Quiz quality: core/reviewQuiz.ts draws random distractors from session, fills with hard-coded unrelated words when pool is small. Use compatible POS/sense, contextual disambiguation, reject plausible multiple correct choices; fallback to recall rather than fake options. Avoid answer leakage in cloze including inflections; test before rollout.
- P1 — Progress: currently reviewed at least once (reps/state) rather than retained mastery; keep labels honest. Separate new, due, reviewed, independent recall evidence. Use FSRS forecast as estimate, not proven retention or TOEIC score.
- P2 — Visual learning already has four modes and correctly does not write FSRS. Integrate discovery by relevant topic, simplify labels (no "Visual Studio" jargon), support meaningful scenes for suitable words, retain optional games. Do not imply full image coverage; no image-only study path.
- P2 — Session controls: four rating buttons with previews in flashcard are good; explain Again/Hard/Good/Easy in Vietnamese, consistent across modes where appropriate. Settings/keyboard/mobile controls remain accessible. Review audio fallback and permissions in real devices, including unsupported speech recognition.

## External product references (official documentation)
- Anki studying and FSRS: https://github.com/ankitects/anki-manual/blob/main/src/studying.md ; https://faqs.ankiweb.net/what-spaced-repetition-algorithm ; https://github.com/ankitects/anki/blob/main/docs-site/manual/deck-options.mdx
- Quizlet question modes: https://quizlet.com/features/study-modes ; https://help.quizlet.com/hc/en-us/articles/360030986971-Studying-with-Learn
- Duolingo mini-units and recall: https://blog.duolingo.com/intermediate-mini-units/ ; https://blog.duolingo.com/review-exercises-help-measure-learner-recall/
- Memrise contextual audio/video: https://www.memrise.com/ ; https://explore.memrise.com/help
- Cambridge learner dictionary: https://dictionary.cambridge.org/us/dictionary/learner-english/
- SuperMemo practical authoring heuristics (not controlled trial): https://www.supermemo.com/en/blog/twenty-rules-of-formulating-knowledge

## Research
- Nation form/meaning/use and receptive/productive knowledge: word-card research synthesis https://pmc.ncbi.nlm.nih.gov/articles/PMC9485613/ ; Nation's principles https://www.tesolanz.org.nz/resources/paul-nation-the-principles-of-vocabulary-learning/
- Kim & Webb spacing meta-analysis https://doi.org/10.1111/lang.12479 : spacing benefit, no universal best interval; activity and retention duration matter.
- Retrieval and spacing in L2 learning https://doi.org/10.1177/13621688211053525
- Nakata & Elgort contextual vocabulary https://eric.ed.gov/?id=EJ1291262 : explicit learning benefit does not imply tacit fluency.
- Different activities and spacing https://doi.org/10.1111/modl.12879
These sources motivate design hypotheses, not proof our product improves TOEIC scores.

## Proposed campaign: VOCAB LEARNING LAB
V01 information architecture + desktop/mobile prototype; V02 sense-level content standards, sample stratified audit of four decks, provenance/rights; V03 guided learn-new flow; V04 separate due review, recall evidence, explicit free practice and FSRS audit; V05 high-quality contextual prompts/audio/visual practice; V06 usability, accessibility, delayed recall pilot, full regression and release. Prioritize V01, V02, V04 before adding games. Keep existing notebook IDs, saved entries and FSRS history; no production mutation or dependency change without separate acceptance. Metrics: time/clicks to begin review and find word, viewport 360/768/1280, accessible controls, unassisted delayed recall at 7/30 days, review workload, error/ambiguity rate and scope correctness. No arbitrary retention percentage or measured product score claimed.

Separate pre-existing navigation change: job-100 exit 0, 12/12 PASS, typecheck/lint; not part of vocabulary audit and not pushed.
