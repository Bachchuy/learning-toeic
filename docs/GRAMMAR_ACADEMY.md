# Grammar Academy — theory redesign

Continuation of Visual Learning, scoped to /learn and /learn/[tagCode].
- Sixteen original example pairs, eight specialized relationship diagrams; examples are orientation aids, not scored exercises. Compact interactive preview in lesson header, explanatory details on demand. No changes to canonical curriculum, mastery, FSRS, routes, or dependencies.
- Replaced duplicate 16-link overview with four stage jump controls. Detailed stage panels retain all sixteen lesson links, per-module links and practice links. Existing filters and focused lesson features retained.
- Figma reference: https://www.figma.com/design/t2NcAN4giEGFknEs2pIyeH?node-id=25-198 (earlier composition; final specialized diagrams and compact polish are implemented in code, not yet synchronized in Figma).
- Real authenticated preview: http://127.0.0.1:3002/learn, detached worktree D:/code/learning-toeic-academy-preview, built from c0b6490 plus the seven changed source files. Uses only existing local synthetic preview stack at loopback port 56421. Original preview at 3001 preserved. No production env copied.
- Reviewed three actual screenshots (desktop roadmap, desktop tenses, mobile tenses). Reduced header/hero height after first review; final build and screenshots verified. Mobile still requires scrolling for full theory; user visual approval pending.
- Production build 31/31; authenticated Learn E2E 4/4 desktop/mobile on final source; four new grammar academy tests; existing visual learning tests updated for changed stage navigation, verifying keyboard opening and exact set of all 16 canonical lesson destinations, not deleting coverage. Targeted final 7/7 pass. First full suite had three stale map expectations; final full rerun recorded separately. No merge/deploy.
- Final full regression: 59/59 suites, 440 passed, 16 live database cases deliberately skipped; TypeScript and ESLint pass.
