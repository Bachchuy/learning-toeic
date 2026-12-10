# WP-05 — Grammar learning UX

Owner approved 2026-12-10. Scope: /learn and /learn/[tagCode], local self-practice only.

## Taste Gate R2
- DESIGN_READ: EdTech study workspace; TOEIC learner; understand a rule, retrieve it, apply it. Main action: learn the selected module or check one exercise. Hierarchy: objective / formula / worked example / self-practice / official practice bridge. Existing Next.js, Precision Swiss, no new dependencies or routes.
- TASTE_DIRECTION: docs portal / custom Tailwind; variance 5, motion 1, density 5. Existing blue #2563EB, neutral/warm surfaces, existing typography. No gradients, gratuitous decorations, or inflated mastery.
- UI_PLAN: responsive 360/768/1280, desktop rail, compact native mobile module selector, exact progress, single-exercise focus with optional full list, numbered explanations, syntax strips based on existing unambiguous formulas. URL module navigation with history, accessible native controls and explicit action count. No modifications to curated learning content, ARM, FSRS, database, or official attempts.
- PRE_FLIGHT_LITE: 1–9 YES (brief, page, action, direction, anti-slop, responsive, a11y, states, copy); PASS_TO_CODE.
- Limits: formula diagrams preserve alternatives as text, not inferred syntactic parsing. Existing factual teaching claims still require separate provenance/pedagogical audit.

## Implementation & evidence
- URL module index is the source of truth; strict one-based parsing, preserves unrelated query params, browser Back and reload verified. Native mobile selector replaces clipped horizontal module chips. Added explicit local-progress wording and navigation to first incomplete module. Reset requires confirmation.
- Focused exercise mode renders one question at a time, with previous/next and numbered status navigation, optional full list, blue check button, numbered explanations and explicit pressed state. Existing exercise content, answer checking and local storage unchanged. No mastery inference from self-practice.
- Existing unambiguous additive grammar formulas rendered as token strips, complex formulas remain verbatim. No syntactic labels inferred. Official Part 5 bridge sends topic and count=5.
- Verification: typecheck and lint PASS before E2E addition; offline Vitest 45/45 suites, 364 passed, 16 deliberate live-test skips, exit 0. Isolated production build PASS, 30/30 static pages (16 grammar routes). Targeted Playwright Grammar E2E 2/2 PASS at 1280 and 360, including real DB attempts-count invariant, Back, reload, focus-mode and full-list toggles. Repeated screenshot run 2/2 PASS. Local test data only.
- Visual inspection: desktop hierarchy and mobile question card verified; mobile long content still requires scroll (no zero-scroll guarantee). Screenshots retained locally under docs/qa/wp05-grammar/. No complete WCAG audit or full 60-case E2E rerun. No new Figma file, no changes to curriculum content, dependency, DB schema, ARM/FSRS, deployment or Git history.
- Further work: real sentence constituent annotations require separately reviewed pedagogical data; local progress remains browser/device-specific. Full curriculum accuracy/provenance review and deeper /learn index redesign remain open.

Status: READY FOR OWNER REVIEW (scoped implementation, not full curriculum acceptance).
