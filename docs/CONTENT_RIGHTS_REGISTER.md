# Content rights register — 2026-12-11

Release gate: partial owner evidence received 2026-12-11. Owner confirms mock questions are independently made, not copied real ETS questions. This resolves the question-origin concern on owner attestation, not independently verified media or other assets. Remaining unverified assets retain their own HOLD status. This is a technical inventory, not legal advice. The repository MIT LICENSE covers software/documentation as granted by its owner, not automatically third-party question banks, media, dictionary records or book-derived content. Names alone do not establish origin or infringement; no license evidence was established during this audit. Preserve original files; no publication, deletion, history rewrite or remote database changes authorized by this register.

| Asset / family | Measured scope | Status | Evidence required before public distribution |
|---|---:|---|---|
| src/data/mock-tests/ets-test-{1,2,3,4}.json | 4 JSON sets; owner confirms original mock questions, not real ETS questions (2026-12-11) | OWNER-ATTESTED TEXT | Record authoring provenance; separately verify any embedded third-party audio/images and avoid branding that implies official ETS authorship |
| curated-decks/ets-part5-vocab.json | 1,725 rows | HOLD | Provenance of example sentences, translations, definitions, recordings; independent authoring or license |
| curated-decks/essential-600-words.json | 615 rows | HOLD | Verify origin of list, examples, translations, audio; book purchase is not proof of redistribution rights |
| curated-decks/common-toeic-idioms.json | 115 rows | HOLD | Source/license of examples, translations, audio |
| curated-decks/it-vocab.json | 778 rows | HOLD | Source/license of definitions, examples, audio |
| Grammar lessons, extra examples/exercises | 16 topics | HOLD pending editorial and provenance review | Original authoring evidence or license; verify citations, factual correctness and allowed reuse |
| Database question/passage bank | Local fixture: 50 published questions, 2 published passages; production inventory NOT queried | HOLD | Production inventory and item-level rights verified in a separate authorized read-only review |
| Listening Studio starter corpus | 6 fictional scenarios, 14 utterances, 10 questions | Editorial review pending | Record project-generated origin, review accuracy; local voice availability and use conditions |
| Remote dictionary / audio / TTS | Free Dictionary API and Google Translate TTS, curated external URLs | HOLD | Provider terms, attribution, license per media, privacy/data-flow assessment; avoid using undocumented endpoints as production dependency without review |
| Code | MIT license present | Review dependencies separately | Keep notices, check third-party bundled assets and dependency licenses |

Total four curated deck rows: 3,233 (not necessarily unique words). Source count measured directly from repo JSON; no production DB inspection.

## Official ETS policy references (reviewed 2026-12-11)
- Permission request: https://www.ets.org/legal/permissions/how-to-request.html
- Licensing policies: https://www.ets.org/legal/permissions/licensing.html
- Trademark guidance: https://www.ets.org/content/ets-org/ca/en/legal/trademarks.html

ETS states permission is required to reproduce its copyrighted material including test questions. An independence notice and noncommercial intent are not proof of a content license. Verify applicability with qualified counsel/rights owner before public release.

## Required register fields per asset
asset ID/path; content type; source URL/reference; author/rightsholder; creation/import date; license or permission document; permitted distribution/commercial use, territory, duration; attribution requirements; media derivative rights; approval reviewer/date; disposition (approved / replace / restricted / hold).

## V06B follow-up (2026-12-13)
See `docs/workpackages/V06B_CONTENT_PROVENANCE_GATE.md`: structural audit confirms 3,233 rows with preserved ordered headwords/topics, 548 Essential editorial changes and 212 IT IPA-only changes. WordNet and CMUdict evidence/licenses retained for their respective source contributions; no blanket clearance of curated decks. V05A/B inherit deck HOLD; V05C/D original pilot content pending independent review. No change to the prior rights decision.

## Release decision

### Owner-Accepted Risk Waiver — 2026-12-25 (Option B)

The owner elected to proceed with a public release that retains all **3,233 curated deck rows** and their existing `audio_url` links. This is an owner-accepted risk decision, **not** a finding that the decks, example sentences, translations, definitions, recordings, external audio URLs, or other third-party assets are licensed, cleared, or legally safe to redistribute. The asset-family statuses above remain **HOLD / UNVERIFIED**; no blanket rights clearance is claimed.

The owner acknowledges potential copyright, DMCA/takedown, trademark, third-party terms, and audio hotlink/dependency risks, and commits to promptly review a credible rightsholder complaint and take down or replace the affected material as appropriate. Preserve this waiver as a product-owner risk acceptance, not legal advice or permission from any rightsholder. Obtain qualified legal advice where needed.

The application identifies itself as an independent TOEIC study project, disclaims official ETS affiliation, and describes practice scores as reference-only. These notices reduce confusion but do not establish rights to third-party content.

No curated rows or `audio_url` values were changed or removed as part of recording this decision. Public distribution under this waiver is an explicit owner choice despite unresolved rights evidence; maintain an operational path to review reports and remove or replace disputed assets promptly.
