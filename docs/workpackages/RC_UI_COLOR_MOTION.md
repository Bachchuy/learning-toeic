# Colorful Learning Studio — RC1 UI refinement

Owner requested a more colorful, animated visual system using Figma and UI/UX Designer. This explicit presentation change supersedes the older no-decorative-gradient/flat-card constraint only for this pass. Functional release gates remain intact.

## Design reference

Figma file: https://www.figma.com/design/t2NcAN4giEGFknEs2pIyeH
Version: Colorful Learning Studio — mobile polish.
10 editable reference frames: dashboard desktop/mobile, grammar, vocabulary, exam, analytics, listening, profile, focused Part 5 and login; one visual-system board and two reusable button components. These are simplified, illustrative designs, not a capture or pixel-perfect redesign of every existing route. No live user data or secrets transferred.

## Tokens and hierarchy

Keep existing Be Vietnam Pro and JetBrains Mono in code. Cobalt #2563EB remains the primary action; semantic success/error/warning colors remain unchanged. Page #F5F5FB, text #17233D, border #E0E4EF. Section accents/tints:
- Cobalt #2563EB / #EAF1FF (4.56:1)
- Violet #6D28D9 / #F3ECFF (6.18:1)
- Teal #0F766E / #E4F7F2 (4.92:1)
- Amber #B45309 / #FFF1DB (4.51:1)
- Indigo #4338CA / #EEF0FF (6.98:1)
Ratios calculated for solid color pairs, not blanket WCAG certification.

## Implementation

Presentation-only changes in globals.css, AppNav, shared Button/Card, Dashboard, lesson detail/cards, vocabulary list, exam list and Listening Studio. Route-scoped accents, tinted nav selection, subtle radial background, 16px card and 12px button radius, light shadows; dashboard streak/grammar/vocabulary accents and gradient hero; tinted lesson/Listening entry panels. Shared primitives propagate to routes using them. Existing semantic indicators, labels, layout breakpoints and workflow retained. Focus screens deliberately quieter. CSS hover/press/entrance (240ms) and progress transitions (220ms), with global reduced-motion guard preserved. No heavy animation library, new dependency, API, schema, new font or scoring changes. No dark mode or full screen-by-screen visual reconstruction in this pass.

## Design gate

Consumer learning workspace, one primary action, colorful section identities without conflicting with state semantics; mobile-first; existing shared design system, not mixed component frameworks. Test 360/1280 layout, keyboard/axe where existing tests cover it, unchanged functional behavior and build. User authorized the presentation refresh, not public release.

## Verification

Main tree typecheck/lint PASS; 412 offline tests pass, 16 live cases intentionally skipped. Build in isolated local worktree PASS, 31/31 prerender tasks. Full isolated local release runner exited 0: 412 offline tests passed (16 deliberate skips), 24/24 live database integration tests, 68/68 Playwright tests in one invocation (2.8 minutes). Existing scoped axe checks passed. Six runtime screenshots (Dashboard, Grammar, Listening at 360px and 1280px) were visually inspected; no horizontal overflow in these verified cases. Screenshot-only statements added in disposable E2E copy, not committed to the main test suite. Worktree cleaned and TOEIC local Supabase stopped with volume retained; HSK container remains running. Visual references inspected in Figma desktop/mobile. Actual runtime screenshots are generated from synthetic local accounts only and stored locally under ignored docs/qa/rc-color-motion/. No remote staging or production access, commit, push, deploy. Existing RC-02/03 limitations remain.
