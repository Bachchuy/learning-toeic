# Phase 4 — Public Release Gate (Owner-Accepted Risk Option B)

Date: 2026-12-25. Target: candidate public release after a separately approved production deployment. Status in this report is based on repository evidence and owner decisions; it is not legal advice, a penetration test, a full compliance assessment, or deployment authorization.

## Decision

The owner elected to proceed with all 3,233 curated deck rows and existing `audio_url` links intact. See [CONTENT_RIGHTS_REGISTER.md](../CONTENT_RIGHTS_REGISTER.md) for the explicit Owner-Accepted Risk Waiver.

**The waiver does not clear rights.** The curated deck families, examples, translations, media, and third-party audio remain unverified/held in the inventory. The project accepts the associated copyright/DMCA/takedown, trademark-confusion, provider-terms, and hotlink risks as an owner decision and commits to promptly review credible complaints and remove or replace disputed items. No assets were modified by this gate.

## WP-11 blocker status

| WP-11 blocker | Current evidence / decision | Remaining limitation |
|---|---|---|
| **B1 — Content rights** | Owner explicitly accepted the unresolved risk of distributing all 3,233 rows and existing audio links. Terms and exam catalogue identify an independent/non-ETS project and reference-only practice scores. | No blanket license clearance or legal approval. Per-asset provenance, terms, source evidence, and response workflow remain incomplete. A waiver is not permission from rights holders. |
| **B2 — Privacy lifecycle** | Existing Privacy page documents current data categories and relevant external/local processing. | Export/deletion completeness, controller/contact, retention/backups, provider lifecycle, and jurisdictional legal review remain open. This release gate does not certify legal compliance. |
| **B3 — QA** | Local full Vitest: 115/115 files pass, 658 passed and 16 live-DB skips; typecheck, lint, build, and Phase 2 browser accessibility/responsive suites passed. CI DB rehearsal is added for migration replay and pgTAP. | No full authenticated staging E2E or full manual real-device/screen-reader/voice/audio acceptance. Live DB tests are deliberately skipped in the local full suite. |
| **B4 — Performance/operations** | CI migration rehearsal verifies clean replay on an ephemeral Supabase stack. | No representative production workload benchmark, Production backup/restore rehearsal, monitoring/alerting review, incident drill, or rollback rehearsal. |
| **B5 — Security/release** | Automated RLS/pgTAP suites and existing CI checks cover a defined set of database contracts. This change adds conservative browser-facing security headers. | Not a penetration test or complete security assessment; no verification of the current Production schema, current deployed settings, all dependencies/assets, or live role/configuration state. |

## Security headers

`next.config.ts` configures:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), geolocation=(), payment=()`

Headers are defense-in-depth, not a replacement for application authorization, CSP review, RLS, or provider configuration.

## Dependency audit

Command: `npm audit --omit=dev --audit-level=high` (2026-12-25).

Result: exit 0 at threshold `high`; npm reported **1 moderate** advisory, nested dependency `sharp/node_modules/semver`, semver `7.0.0–7.8.5`, ReDoS in range parsing (GHSA-rfgr-cjwv-66j6). Audit output said `npm audit fix` is available. The dependency was not changed in this release-gate task. This audit is a point-in-time report and not proof of zero vulnerabilities.

## Three-step Production release checklist

Production remains untouched until the owner explicitly authorizes each step.

1. **Preflight and database** — confirm exact Production project, verify/take restorable backup, inspect migration history, review the green CI DB rehearsal, then follow [PHASE3_MIGRATION_RUNBOOK.md](PHASE3_MIGRATION_RUNBOOK.md) in its compatibility-preserving order. Keep secrets out of chat and logs.
2. **Deploy and smoke-test** — after explicit go-live approval, merge `dev` → `main`, wait for Vercel Production success, and check authenticated `/review`, `/vocab`, `/learn` plus logs/health. Do not apply the final legacy RPC revoke before the new app is live.
3. **Post-deploy lock and monitor** — apply the final `record_card_review_atomic` revoke only after compatibility is verified, smoke-test again, monitor errors and content complaints, and promptly take down/replace disputed material under the owner-accepted risk decision.

## Scope boundaries

This gate does not merge `dev` to `main`, apply any remote migration, access Production, configure secrets, or claim content rights clearance. Those actions require explicit owner authorization. The next release decision should include the owner's acknowledgement that B1 and parts of B2/B4/B5 remain unresolved.
