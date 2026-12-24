# V02B — Lexical content recovery, batch 01 (2026-12-12)

## Scope
V02A final job-103 exit 0: 33/33 including Chromium 360/768/1280, strict typecheck and ESLint. This pass repairs source JSON only, not production or already imported user entries. Select 17 known-template rows by practical relevance to recruitment, scheduling, commerce, accommodation and contracts; no quantitative frequency ranking asserted.

## Batch 01
17 exact row/word/POS/topic identities matched before modification. Source row count 615 unchanged, all four decks 3233. Headwords, order, topics, POS labels, IPA and media URLs unchanged. Original core meaning/explanation corrected when necessary; four sentence/translation pairs replaced with original authored examples (deadline, budget, approach, value). Optional fields are selectively authored, not padded to a uniform count. Synonym lists are approximate within stated sense, not automatic substitutes. Cambridge Dictionary entries and searchable excerpts consulted per headword; original Vietnamese explanations and examples, not copied definitions. Some direct page opens failed but search results were available; no claim of exhaustive corpus or independent reviewer validation.
- Batch ledger: V02B_BATCH01.json (row, identity, source URL and patch).
- Read-only inventory: node scripts/audit-vocab-content.cjs (summary); append --queue to emit each unresolved record.
- Original known-template cohort 548; V02A repaired 3; V02B batch 01 repaired 17; 528 remain (20/548 repaired, 3.65%). 212 missing IPA still outstanding. Other linguistic errors can exist outside the known signature cohort.
- Examples: schedule noun now defined as a timetable rather than an action; value distinguishes monetary appraisal from appreciation; apply for a position vs apply to an organization; delay + noun/V-ing; budget example has correct determiner; deadline example fixes original possessive typo.
- Data rights remain HOLD, including preexisting media and examples. No distribution clearance.

## Tests and reproducibility
Four unit suites 33/33 pass on batch01, including 3 new ledger tests verifying exact identity, content, no known template recurrence and pairing of replaced examples/translations. git diff --check passed. Final typecheck/strict lint requested separately. No additional Figma design changes: V02A content states are sufficient for this pass. No DB writes, commit, push or deploy. Existing imported rows still rely on conservative display filtering until a separate reviewed sense-matched projection or correction strategy is implemented; preserve user edits and FSRS history.
