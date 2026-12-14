# Trạng thái P1.1: tách tranh khỏi định nghĩa đang HOLD

Ứng viên chỉ dùng 100 hình SVG với tên cảnh và chú thích tiếp cận **đã có sẵn** của dự án. Không vận chuyển 102 phép ghép nghĩa của bộ thẻ cũ. Chú thích tranh không thay thế định nghĩa. Đối chiếu chính xác nội dung thẻ với chú thích đã chuẩn hóa, không tự ghép dựa trên đầu từ. Các ghi chép theo lô bên dưới là **lịch sử**, không phải chỉ dẫn nhập lại học liệu hay phê duyệt phát hành. Xem [quy trình hiện tại](CURATED_RELEASE.md).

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

## Batch 02A — office & commerce (2026-12-11)

Owner approved continuation. Split the proposed 100-scene Batch 02 target into quality-controlled tranches: 40 new scene compositions, cumulative 72 distinct scenes, 74 normalized word/meaning mappings. 28 scenes remain before the 100-scene target. New scenes cover hourly/monthly wages, refund, product defects/wrinkles, recruitment/training, accounting, administration, office equipment, communications, organization, purchasing, project milestones and payroll. Exact source rows verified before installation; accountant also matched Part 5. Current row coverage: Essential 42/615, Part 5 32/1725, IT 2/778, idioms 0/115, total 76/3233 (2.35%). No corpus modifications, external image fetch, scoring/FSRS changes, new dependencies, DB or production access. The 34 mappings and 32 scenes described above are historical Batch 01 counts.

Code extends the existing factory SVG renderer with reusable primitives and explicit scene compositions, and the reviewed-sense registry. No text-only substitute or automatic homograph matching. Existing palette variables retained. Existing reveal-only gate unchanged.

Figma Starter page limit prevented creating a fourth page; used the existing Asset Factory page (11:12) without deleting or upgrading anything. Review boards 33–52 (13:564) and 53–72 (14:986); 40 additional local editable components imported from runtime SVGs, cumulative 72. Inspected both boards and runtime contact sheet; fixed SVG layer order for defect magnifier and pay-stub net text, plus career-fair Vietnamese caption encoding in Figma. Targeted final screenshots verified those two corrected graphics. Saved Figma version 2431535919165770161. No published library or automatic bidirectional synchronization.

Verification: typecheck/lint pass after correcting a typed tuple and JSX apostrophe. Catalogue and multimodal tests 7/7 pass; post-polish catalogue 3/3 pass, 72 SVGs rendered with accessible labels, nonempty geometry, no overflow at 360/1280 and no HTTP(S) requests. Initial full suite reported 424 tests passed but one teardown hook in existing ListeningAudioPlayer suite timed out; reran unchanged tests with --maxWorkers=2: 56/56 suites, 424 pass, 16 deliberate live DB skips. No fresh isolated production build or authenticated E2E in this tranche; previous Batch 01 build evidence applies only to its commit. Prior Supabase port issue remains unresolved. Review-only candidate, not a release-ready claim.

Local QA files in ignored docs/qa/visual-asset-batch02/. Reproduce with CAPTURE_ASSET_FACTORY_DIR=docs/qa/visual-asset-batch02 and targeted Vitest command above. Next: Batch 02B remaining 28 scenes, prioritize concrete commerce and finance senses with explicit source checks.

## Batch 02B — commerce, finance & logistics (2026-12-11)

Completed the remaining 28 reviewed scene compositions: cumulative 100 distinct SVG scenes and 102 unique normalized word/meaning mappings. Exact source checks ran before installing; accounts receivable was corrected to its actual corpus meaning (các khoản phải thu), not a rewritten corpus row. Row coverage verified by catalogue tests: Essential 52/615, Part 5 50/1725, IT 2/778, idioms 0/115; total 104/3233 (3.22%). New diagrams include contrasting payable/receivable, surplus/deficit, actual/forecast, down payment, transaction, billing, coupon, QC, forklift and pallet. Corrected portfolio chart to match its three legend categories after visual review. No corpus edits, external image requests, new dependencies, FSRS/ARM/DB changes.

Figma: 28 new main components from the actual rendered SVGs, appended within existing page 11:12. Review 73–86 (16:1365), review 87–100 (16:2025). Verified 100 components with 100 unique names, six boards, saved version 2431544118291195715. Both new Figma boards and runtime contact-sheet crops visually inspected. No paid upgrade/library publishing. Existing original vector code remains canonical.

Targeted verification: typecheck/lint pass, 7/7 catalogue and multimodal tests, repeated after portfolio correction. Chromium rendered all 100 scenes; no HTTP(S) requests, no horizontal overflow at 360/1280, nonempty labelled SVGs. Recall gate and rating callback unchanged. QA under ignored docs/qa/visual-asset-batch02b/. Full suite and isolated build results recorded below. Authenticated E2E remains outstanding due prior Supabase 54322 blocker; no production connection. 100 illustrations completes the proposed Batch 02 inventory target, not a release approval. Next recommended priority: test an image-first learning workflow rather than growing the library without measuring usefulness.

- Final Batch 02B verification at dd73f77: typecheck/lint pass, full offline Vitest with two workers exited 0 (56/56 suites, 424 pass, 16 deliberate live skips); isolated clean worktree production build passed 31/31 prerender tasks with placeholder Supabase configuration. No deployment.
