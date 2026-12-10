# WP-11 — Release & Compliance — 2026-12-11

Owner approved implementation and total acceptance audit. Status: INTERNAL REVIEW CANDIDATE / PUBLIC BETA NO-GO. No deployment, commit, push, production database access, linked migrations, new dependencies or destructive operations. Scope: release verification and targeted risk remediation, not a complete penetration test, legal opinion or release authorization.

## Release gate plan
1. Re-establish local-only Supabase, separate worktree with explicit loopback URL and local keys (never print keys); verify build and DB tests.
2. Audit privacy claims, audio boundary, content provenance and index catalog; apply surgical changes where verified.
3. Run all existing E2E and offline suites. Repair stale selectors while retaining behavioral assertions. Extend WP09/WP10 real-server coverage.
4. Record measured results and remaining release blockers; remove temporary worktree; leave user data and unrelated containers intact.

## Implemented
- Docker Desktop restarted via docker desktop start; Docker 29.8.2, existing local Supabase and HSK container verified. No production credentials read.
- Audio proxy: private/no-store successful audio responses (previous public shared caching), upstream fetch no-store, 2.5s dictionary request and 8s audio request timeout, redirect rejection, audio content-type check, 5 MiB declared/streamed body cap, nosniff and generic error logging. New bounded reader and four tests. This trades shared-cache hits for privacy. Existing stored media unchanged. Prior cached copies not purged; actual upstream/audio compatibility, provider terms, distributed rate limiting and total request load remain unverified.
- Privacy/terms/profile copy: do not claim complete export, HTTP-only cookie guarantees, immediate purging of all backups or official ETS scoring. Describe third-party lookup/TTS and potential browser speech-recognition processing, local-only Listening/Guide reflection, browser preference storage. Export currently limited (attempts 500, card_reviews requested 2000 but API cap applies, other datasets may be capped; no full exam history/events/feedback export). No export or deletion implementation changes; full data lifecycle, retention, deletion cascade/backup policy and applicable legal review remain open.
- E2E: update stale grammar role selectors to pressed buttons; explicitly open full-list mode where old tests assumed all questions rendered, return to solved question after reload. Existing learning content, translation toggles, localStorage, fill-in and deep-link checks retained. Extended existing authenticated Golden Paths to verify /listening from /exam, dictation missing-word result and invariant attempts count, and actual RPC gated tutor comparison. No assertions removed for security.

## Evidence (local only)
| Gate | Result |
|---|---|
| Typecheck, lint, git diff --check | PASS; line-ending warnings only |
| Offline Vitest | 51/51 suites, 407 passed, 16 deliberately skipped, exit 0 |
| Live integration (remediation-integration.test.ts, RUN_LIVE_DB_TESTS=1) | 24/24 pass (includes 8 cases also present in offline suite; don't sum as unique tests) |
| Supabase pgTAP | 2 files, 47/47 pass |
| RLS catalog | All 20 public base tables relrowsecurity=true; not proof every policy is correct |
| Isolated production build | 31/31 prerender tasks, exit 0, explicit local Supabase env |
| Playwright | Initial full invocation 64 passed/2 failed across 66 cases; tool hit its time limit but emitted final Playwright summary. Failures were stale selectors in learn-ui-ux. After test-only corrections: Learn 4/4 pass. Extended authenticated Golden Paths 22/22 pass. All 66 existing distinct cases have a passing result across these runs, NOT one clean monolithic rerun. Actual voice playback and full Listening exam not covered. |
| npm audit --omit=dev --audit-level=high --json | 0 reported vulnerabilities in production dependency audit at time of run; not a proof of no vulnerabilities |
| UI | Existing 360/1280 Chromium and scoped axe checks passed in relevant suites incl public legal pages, Dashboard and populated Stats. No complete manual WCAG/device/visual audit or WP08/09/10 screenshot acceptance. |

## Performance catalog and limitations
Actual local pg_indexes: attempts (user_id, answered_at DESC), (user_id, tag_id), unique session/question; review_cards (user_id,due), unique user/vocab; card_reviews (card_id, reviewed_at DESC); exam_attempts (user_id, created_at DESC). Candidate missing access path for card_reviews by user/reviewed_at, per-tag ARM ordering and completed exam by submitted_at. WP07 still uses 32 requests for 16 tags; daily and year activity reads overlap; separate queries aren't atomic snapshots. Local dataset is small: 50 published questions, 2 passages, 0 persistent published exam sets (synthetic exam tests clean up). No representative EXPLAIN ANALYZE or production concurrency benchmark. Do not create indexes/RPC or assert production speed without profiling/approval.

## Release blockers
- B1 CONTENT RIGHTS (blocking): 4 mock JSON sets lack top-level source/license fields; 4 decks total 3,233 rows. MIT code license does not establish third-party rights. See CONTENT_RIGHTS_REGISTER.md. No evidence of a complete asset-level license manifest; no assertion that every asset infringes. Need rights approval or exclude/replace from public distribution.
- B2 PRIVACY (blocking for public release): export limited, account-deletion backup/retention/provider lifecycle not validated; legal/privacy owner review, data controller/contact, provider disclosure, retention and export completeness required. Draft disclosure is not a legal compliance determination.
- B3 QA: no single uninterrupted full suite after test-only fixes; actual Listening exam/OS voice/audio, real device and manual WCAG checks missing. Complete R1 logout, R4 saving duplicate vocab, account export/delete, provider reliability where not directly exercised; gate acceptance requires full checklist review.
- B4 PERFORMANCE/OPS: measure realistic workloads; verify staging config, deployment rollback, monitoring, backups and rate limiting. Do not deploy on placeholder build. Production data inventory not inspected. Future migration only with explicit approval.
- B5 SECURITY/RELEASE: verify current deployed schema separately, CI full live gates currently not automated, production audit is dependency advisory snapshot only. Do not claim penetration-test completion.

## Decision and handoff
WP00–WP11 scoped implementation/audit covered; WP09/WP10 pilots only. Public beta NO-GO. Owner can review local candidate; private use still requires appropriate rights for the material used. Recommended next stage: RC-01 rights/provenance and approved content catalog; RC-02 full data export/deletion/privacy lifecycle; RC-03 staging performance, full regression, real device/audio and operational launch gates. Stop before public release. Work remains uncommitted for owner review.
