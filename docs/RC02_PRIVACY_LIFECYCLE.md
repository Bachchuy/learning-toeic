# RC-02 — Personal data lifecycle — 2026-12-11

Owner approved RC-02/03. Original mock questions owner-attested; see CONTENT_RIGHTS_REGISTER.md. No production access, schema migration, third-party provider change or deployment.

## Implemented
- Personal export v2: authenticated Supabase user client, RLS and explicit owner filter (including admin own rows); 13 named datasets with explicit column allowlist. Includes profiles, notebooks, vocab entries, review cards and reviews, practice sessions and session questions, attempts, exam attempts (own responses and scores only), event name/timestamp, question reports, feedback and own admin review log when applicable. Shared question banks, answer keys, raw detailed exam results, auth secrets, unreviewed event/vocab metadata, browser-only data and backups excluded. No service-role export.
- Exact-count 500-row pages with stable ordering, composite session membership, duplicates/mismatch/error rejected; overall limit 100,000 rows and serialized 20 MiB. No partial successful export. Separate table reads are not a consistent transactional snapshot; equal-count concurrent edits may not be detected. Byte size is checked after serialization, not a streaming memory bound. Large export support path not implemented.
- JSON schema v2 changes envelope (account, scope, counts, datasets); old v1 pure formatter retained for compatibility, no import endpoint in current app. Profile and privacy copy updated to actual coverage, scope and limits. UI layout unchanged.
- Delete uses current authenticated ID, typed XOA and server-only admin API; no arbitrary user ID parameter. Error details sanitized. Catalog: 12 direct auth.users-linked public tables use ON DELETE CASCADE (profiles, attempts, card_reviews, events, exam_attempts, notebooks, practice_sessions, question_reports, review_cards, review_log, user_feedback, vocab_entries); session_questions cascades via practice_sessions. No DDL changes. Deletion tested only on disposable synthetic users in local DB.

## Evidence
- Typecheck/lint PASS, Vitest 52/52 suites, 412 passed, 16 offline deliberate live skips; five new paging/export unit tests.
- First privacy E2E invocation rejected synthetic event name via existing CHECK. Fixed fixture to valid review_started, not database constraint. Isolated build PASS (31/31 prerender tasks).
- Final focused E2E 2/2 PASS 1280 and 360: each uses A/B synthetic accounts, downloads v2 JSON with all 1,203 A attempt records, session membership, notebook/vocab/cards, own exam response and feedback; no B ID/marker or excluded raw metadata marker. UI logout blocks /profile, XOA required, actual account deletion redirects login; checked zero A rows in 12 owner-filtered tables plus session membership; B attempt remains and B can still sign in. Not every checked table had populated fixtures (card_reviews/question_reports empty; admin log tested by catalog only). No real accounts touched.

## Open privacy decisions
- Operator identity/contact, retention periods for active data and backups, provider contracts/terms and applicable legal notice require owner confirmation. No proof of backup erasure, provider-log deletion, token revocation on every device, or legal compliance.
- Browser localStorage (learn progress and IT preference) is device-level rather than per-user; not part of server export/deletion. Plan account-scoped storage migration and explicit local reset with user consent, not silent deletion of shared-device data.
- Export scope excludes raw metadata until data classification; evaluate allowlisted personal metadata export and larger/streaming request support. Owner support route/retention workflow not yet implemented.
- Public release still gated; local functionality is ready for owner review, not legal sign-off.
