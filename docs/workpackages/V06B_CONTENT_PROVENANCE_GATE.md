# V06B — Corpus integrity and provenance
Date: 2026-12-13 (Vietnam). Read-only checks against local Git HEAD c448bb2, no production or learner data. Reproduce: python -X utf8 scripts/audit-v06b-corpus.py; node scripts/audit-vocab-content.cjs.
## Measured semantic changes
| Deck | Rows | Changed rows vs HEAD | Missing IPA | Missing meaning |
|---|---:|---:|---:|---:|
| Essential | 615 | 548 | 0 | 0 |
| ETS-labelled vocabulary | 1725 | 0 | 0 | 0 |
| Idioms | 115 | 0 | 0 | 0 |
| IT | 778 | 212 | 0 | 0 |
| Total | 3233 | 760 | 0 | 0 |
All row counts and exact ordered (word, topic) pairs preserved. Essential: changed 548 collocation/synonym/usage-note/word-family fields, 376 examples, 387 translations, 545 explanations, 502 meanings, 2 POS. IT: only 212 phonetic fields changed. Both scripts exit 0. Known-template detector: 0 flagged, not proof of semantic correctness. No corpus changes in this audit. Existing legacy imported user entries not reconciled.
## Evidence and disposition
- V02B final recovery ledger, dictionary/WordNet evidence and retained V02B_WORDNET_LICENSE.txt: source-grounded editorial changes to known cohort, not independent verification of every item and not a license for the whole deck.
- V02C IPA ledger, V02C_CMU_SOURCE.json and retained V02C_CMU_LICENSE.txt: 212 recovered broad lexical IPA entries, approximated sentence composition, not pronunciation scoring gold. Existing IPA not independently certified.
- V05A/B reuse curated text and phrases, inherit the content-rights HOLD. V05C/D original pilot examples and passages with references, pending independent language review. Mock exam question origin previously owner-attested (2026-12-11), not media clearance.
- CONTENT_RIGHTS_REGISTER.md remains controlling; do not distribute unverified corpus, including bundle/seed/static copies. A private local build is not a public-release authorization. Need owner documents/source/license per asset or approved original replacement plus separate review. No deletion or rights grant inferred. No independent expert or NotebookLM review available this pass.
## Gate
Structural integrity PASS; full linguistic review and content rights HOLD. No production query, push, merge, deploy. V06B audited, not release-cleared.
