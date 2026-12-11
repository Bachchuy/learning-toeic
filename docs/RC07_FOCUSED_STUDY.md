# RC-07 — Focused Study / visual quality gate
Date: 2026-12-11. Branch: feat/visual-learning. Scope: Grammar Academy /learn, catalogue and all 16 lesson detail components. Not a full authenticated-app visual acceptance.

## Design decision
Reduce extraneous cognitive load, preserve learner control and content. Docs/learning workspace direction; variance 5, motion 2, density 3. One dominant learning task, stable navigation and optional secondary controls. Use existing blue/neutral tokens and Be Vietnam Pro. No new dependencies, backend, curriculum, mastery, FSRS, auth or database changes.

References:
- Richard E. Mayer, Using multimedia for e-learning (2017), https://doi.org/10.1111/jcal.12197
- Mayer, Principles for Managing Essential Processing, Cambridge Handbook, https://www.cambridge.org/core/books/abs/cambridge-handbook-of-multimedia-learning/principles-for-managing-essential-processing-in-multimedia-learning/A9E77D0172F905AC957689D1771E2888
- Nielsen Norman Group, Progressive Disclosure, https://www.nngroup.com/articles/progressive-disclosure/
- Duolingo, home screen redesign, https://blog.duolingo.com/new-duolingo-home-screen-design/
- Khan Academy, Course and Unit Mastery, https://support.khanacademy.org/hc/en-us/articles/115002552631-What-are-Course-and-Unit-Mastery
- Brilliant, interactive learning, https://brilliant.org/faq/
- Busuu, focused lessons and separate review, https://help.busuu.com/hc/en-gb/articles/15936615354641-What-is-Busuu

## Implemented
- Catalogue: advanced filters/sort optional, main search/categories remain visible; Playground moved to secondary footer.
- Roadmap: duplicate visual map collapsed by default, stage list and next-step CTA retained.
- Lesson cards: title before visual, user-facing progress label in place of technical tag.
- Lesson detail: flattened heading, compact metadata, mobile module navigation before topic illustration, optional five-step navigation, compact spacing and wrapped desktop rail labels. Desktop quick-reference collapsed. All topic-specific labs and full-reading mode retained.
- Contrast: practice jump link darkened from #2563EB to #1D4ED8 on lavender background after actual axe findings.
- Figma concept: https://www.figma.com/design/t2NcAN4giEGFknEs2pIyeH?node-id=30-201 ; desktop 1280/mobile 360, editable 18 frames and 40 text layers, Be Vietnam Pro verified. Existing page used due Starter 3-page limit. Concept is directional, not pixel-perfect implementation or native interactive prototype.

## Evidence
- tests/focused-study.test.ts: real React page component harness, isolated Chromium, real curriculum. 16 topics x 3 viewport widths (360, 768, 1280), disclosure/anchor/overflow checks. 15 scoped axe scans (roadmap, catalogue, tenses, word_form, passive_voice x 3 widths), zero violations after contrast repair. Not full WCAG certification.
- 15 local ignored JPEG screenshots: docs/qa/rc07-focused-study/. Two passive voice screenshots visually inspected in earlier iteration; resulting compact header/rail fixes subsequently verified by automated tests. Test harness uses font fallback, no production shell or live login.
- tests/visual-learning.test.ts updated to open now-collapsed roadmap map, retaining all 16 destination checks. Earlier full run timed out because old tests assumed map visible. Targeted retry passes.
- Final typecheck and scoped ESLint exit 0; final npm run test -- --maxWorkers=4: 63/63 suites, 457 passed, 16 deliberate live database skips.
- No production build, authenticated E2E, full device/screen reader, measured user study, public release or live DB verification in this pass. No merge, commit or deployment. Other app modules require separate aesthetic acceptance. Existing RC-03/WP11 release blockers remain open.
- Design QA: automated functional gates passed; aesthetic verdict NEEDS_POLISH pending owner review of live app, full font/shell and real-device checks. Do not declare whole-site release ready.
