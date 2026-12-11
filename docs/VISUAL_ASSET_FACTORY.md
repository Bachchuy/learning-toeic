# Visual Asset Factory — Batch 01

Status: LOCAL REVIEW CANDIDATE. Branch feat/visual-learning; main/production unchanged. Owner approved the asset factory expansion after Visual Learning V3.

## Scope and art direction
Original compact schematic vector illustrations for existing vocabulary senses. 320×160 viewBox, stable visual composition, Learning Studio palette, clear silhouettes, short accessible Vietnamese description. 23 new scenes plus nine existing Studio scenes (eight prior vocabulary illustrations and delivery reused from Listening): 32 distinct vocabulary scenes. No photo or generative-image dependency, remote media fetch, or changes to corpus, audio, FSRS, ARM, auth, database, routes, or dependencies. Artwork is repository-authored, not a copy of third-party images.

DESIGN_READ: existing recall and detail surfaces; reveal after recall, support meaning not guess it. TASTE_DIRECTION: existing Learning Studio, density 4, variance 6, motion 2. UI_PLAN: reuse reveal-only VocabIllustration, local responsive SVG, meaningful alternative label, no-image fallback. PRE_FLIGHT: PASS_TO_CODE; no change to primary learning actions or scoring. No decorative image for a concept whose sense is unverified.

## Inventory and coverage (measured against the checked-in JSON)
- 34 unique normalized word/meaning mappings, 32 scenes, seven editorial groups (office, travel, hospitality, retail, logistics, services, technology).
- Essential 600: 26/615 rows; Part 5: 7/1,725; IT: 2/778; idioms: 0/115. Overall 35/3,233 rows (1.08%); repeated same-sense entries across decks may share a scene. These are row counts, not unique dictionary headwords.
- All 34 mappings have matching source rows; there is no runtime import of the full corpus in the asset catalogue.
- Exact NFC/trim/case-insensitive word + meaning matching. Reject ambiguous homographs (train=đào tạo; port=cổng mạng; stack=ngăn xếp; chair=chủ trì; monitor=theo dõi); no image when no reviewed match. Same scene may be shared by equivalent, separately reviewed sense strings.
- Existing 615 external TFlat image URLs remain in data, not loaded by this feature. This does not resolve separate rights or provenance requirements for the existing corpus.

## Source of truth
- src/features/vocab/lib/vocab-asset-catalog.ts — sense mappings, group, source-deck references, scene IDs, accessible descriptions.
- src/components/ui/factory-illustration.tsx — original new vector scenes and reusable drawing primitives.
- src/components/ui/study-illustration.tsx — existing scenes and shared palette.
- src/features/vocab/components/vocab-visual.tsx — reveal/detail rendering and fallback.
- tests/visual-asset-factory.test.ts — catalogue consistency, polysemy, actual vector rendering, mobile width, no remote image requests.

## Batch workflow
1. Select an existing corpus row; record exact word, exact meaning, deck, group and candidate scene.
2. Check all usages and polysemy; depict one appropriate sense rather than invent an unrelated picture. Abstract terms require useful diagrams; leave uncertain senses without pictures. Do not edit original source wording as part of illustration work.
3. Reuse an equivalent existing scene or add a distinct original 320×160 SVG with the existing token palette and accessible label. Keep text inside the image only when instructional (e.g. discount percentage or binary target example).
4. Add the explicit mapping to the catalogue; update measured counts intentionally. Run catalogue and multimodal tests and inspect the sheet, then full offline tests, build and release checks.
5. Export contact sheet and resolved SVG markup using local Chromium. Import reviewed SVGs into Figma as editable vector components; update the Figma review boards and version. This is a manual controlled synchronization process, not automatic two-way sync.
6. Keep unknown senses blank; require editorial review before further expansion. No external media or production deploy without owner authorization.

Local PowerShell reproduction:
```powershell
$env:CAPTURE_ASSET_FACTORY_DIR = "docs/qa/visual-asset-factory"
npx vitest run tests/visual-asset-factory.test.ts tests/visual-multimodal.test.ts
Remove-Item Env:CAPTURE_ASSET_FACTORY_DIR
```

Generated QA files: catalogue-1280.jpg, catalogue-360.jpg, catalogue-vectors.json (resolved-color SVGs). Stored under ignored docs/qa; not committed, no learner data. For general verification run typecheck/lint and offline tests with RUN_LIVE_DB_TESTS=0.

## Figma
File https://www.figma.com/design/t2NcAN4giEGFknEs2pIyeH
Page Visual Asset Factory · Batch 01 (11:12).
Review 01–16: https://www.figma.com/design/t2NcAN4giEGFknEs2pIyeH?node-id=11-13
Review 17–32: https://www.figma.com/design/t2NcAN4giEGFknEs2pIyeH?node-id=11-591
32 local main components imported from rendered SVG markup, review instances, existing palette bindings on matching non-text paints, no library publication. Version 2431531224245208581 saved. Both rendered boards visually inspected. Original editable SVG paths in code are canonical; Figma is a visual reference, not a live runtime asset store.

## Verification
- Typecheck/lint PASS. Full offline Vitest: 56/56 suites, 424 pass, 16 deliberately skipped live tests. Targeted catalogue + multimodal: 7/7 pass.
- Actual Chromium rendered all 32 distinct scenes at 1280px; checked count, nonempty shapes, labels and bounds, resized to 360px, no horizontal overflow, no page errors, no HTTP(S) requests from the catalogue. Inspected desktop contact sheet. Existing multimodal regression at 360/768/1280 confirms reveal-only image and unchanged rating callback.
- Full authenticated E2E and real devices not re-run in this pass; prior local Supabase port 54322 issue remains unresolved. Not a public release or a comprehensive accessibility certification. Illustration quality still schematic and coverage low; next batches need editorial and visual review.
- Clean detached worktree build at d2af03d PASS: 31/31 prerender tasks with placeholder Supabase configuration, no deployment.
