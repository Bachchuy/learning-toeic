# INDEX — TOEIC AI Docs Navigator

> **Chiến lược nạp ngữ cảnh (Context Loading Strategy):**
> 1. Đọc [PROJECT_CONTEXT.md](../PROJECT_CONTEXT.md) (Layer 1 — tóm tắt gọn & bất biến).
> 2. Đọc **chỉ batch đang thực thi** trong [RECOVERY_PLAN.md](RECOVERY_PLAN.md) (Layer 2 — kế hoạch phục hồi đã duyệt).
> 3. Tra cây trong file `INDEX.md` này → mở đúng tài liệu đặc tả & mã nguồn liên quan (Layer 3).
> 4. Chỉ đọc thêm tài liệu lịch sử (`qa/`, `FEATURE_INVENTORY.md`) khi thực sự cần. *(Lưu ý lịch sử: thư mục `archive/` không tồn tại trong repo hiện tại.)*

---

## 🔴 Token màu tra nhanh (không cần mở file)

| Token | HEX | Dùng cho |
|-------|-----|----------|
| `color.primary.default` | `#2563EB` | Nút Primary, thanh tiến độ, focus ring |
| `color.primary.hover` | `#1D4ED8` | Hover/active Primary |
| `color.primary.subtle` | `#EFF6FF` | Nền phương án đang chọn |
| `color.secondary.default` | `#0F172A` | Nút phụ quan trọng, huy hiệu chuỗi ngày |
| `color.bg.page` | `#F8FAFC` | Nền trang |
| `color.bg.surface` | `#FFFFFF` | Thẻ, modal, sheet |
| `color.bg.muted` | `#F1F5F9` | Hộp Quy tắc, keycap, chỉ đọc |
| `color.text.primary` | `#0F172A` | Tiêu đề, câu hỏi, phương án |
| `color.text.secondary` | `#475569` | Phụ đề, nhãn overline, thời gian |
| `color.border.default` | `#E2E8F0` | Viền thẻ (trang trí) |
| `color.border.input` | `#8190A6` | Viền ô nhập, nút Secondary |
| `status.success` | text `#047857` · bg `#ECFDF5` | Đúng, nhãn Vững |
| `status.error` | text `#BE123C` · bg `#FFF1F2` | Sai, lỗi mạng, nhãn Cần ôn |
| `status.warning` | text `#B45309` · bg `#FFFBEB` | Nhãn Khó, cảnh báo ít câu |
| `status.info` | text `#4338CA` · bg `#EEF2FF` | Banner Drill "Chỉ ôn lại tạm thời" |
| `status.insufficient` | text `#475569` · bg `#F1F5F9` | Nhãn Chưa đủ dữ liệu |

**Quy tắc màu:** Không tạo màu ngoài bảng. Cột biểu đồ dùng `primary` + opacity, không thêm màu mới.

---

## Cây 1 — WHAT (sản phẩm là gì)

```
Tầm nhìn / vision / mục tiêu
  └─► 01-vision-users-scope.md  §1.1

Người dùng / persona / Linh / Hằng / admin
  └─► 01-vision-users-scope.md  §1.2

Trong / ngoài phạm vi MVP
  └─► 01-vision-users-scope.md  §1.3

User stories / US-F1 / US-A1 / US-B1 ...
  └─► 01-vision-users-scope.md  §1.4

Non-functional / LCP / WCAG / bảo mật / SLA
  └─► 01-vision-users-scope.md  §1.5

Ràng buộc pháp lý / ETS / dữ liệu cá nhân
  └─► 01-vision-users-scope.md  §1.6
```

---

## Cây 2 — WHY (tại sao quyết định X)

```
12 nguyên tắc dẫn đường / philosophy / "Hiểu vì sao sai"
  └─► 02-principles.md

Product Decisions đã chốt / PD-01 → PD-10
  └─► 03-decisions/PD-log.md

  Tra nhanh PD:
  PD-01  Lưu từ → Bottom Sheet / Dialog; Word Chip từ vocab_hints
  PD-02  Sai → mở toàn bộ giải thích; Đúng → thu gọn, có nút mở
  PD-03  Drill client-side, KHÔNG ghi DB, KHÔNG đổi mastery
  PD-04  Đăng nhập xong → Dashboard ngay; /profile không nổi bật
  PD-05  Nhãn Wilson: <5 lượt "Chưa đủ"; <50% "Cần ôn"; <75% "Khó"; ≥75% "Vững"
  PD-06  KHÔNG có chế độ bấm giờ trong MVP
  PD-07  Drill chỉ một lượt, chấm tại client
  PD-08  Dashboard mobile: chỉ Top 3 chủ điểm có ≥5 câu
  PD-09  Word Chip lấy từ vocab_hints đi kèm giải thích; không gọi LLM khi làm bài
  PD-10  Từ Dashboard vào Part 5: giữ chủ điểm đã chọn, đổi chủ điểm hoặc ôn lý thuyết khi hết câu

Conflict resolutions / D-01 → D-32
  └─► 03-decisions/D-log.md

  Tra nhanh D:
  D-02   10 màn hình MVP (danh sách chính thức)
  D-05   Breakpoint: 360-767 / 768-1023 / 1024+ (chuẩn 1280)
  D-06   Nút chấm thẻ FSRS: 60px (không phải 56px)
  D-07   border.input = #8190A6 (không dùng #CBD5E1 — chỉ 1.48:1)
  D-10   Cảnh báo "Chỉ còn N câu mới" ở /practice/new — bắt buộc
  D-11   Nguồn câu hỏi: JSONL ngoài app; LLM soạn nháp ngoài; không gọi LLM khi chạy
  D-16   Múi giờ: lưu UTC; hiển thị Asia/Ho_Chi_Minh
  D-18   Thanh tiến độ: liên tục 8px (không phải 10 đốt)
  D-22   Lập lịch FSRS (thay SM-2); 4 nút Lỗi/Khó/Tốt/Dễ = Again/Hard/Good/Easy
  D-23   card_reviews: ghi mỗi lần chấm thẻ (append-only)
  D-24   Dùng ts-fsrs; khóa version chính xác; chạy ở server
  D-25   Adaptive Rolling Mastery (ARM): z=1.0, window 20, fast-track n>=8 & >=90%
  D-26   Đọc hiểu Part 6/7: bài đọc đục lỗ cloze & multi-passages, RPC an toàn
  D-27   Thi thử ETS Exam Simulator: 100 câu, 75 phút, thang điểm tham chiếu 5-495
  D-28   Curated Decks: 600 từ Barron's, phát âm kép Danh/Động từ, nạp 1 chạm
  D-29   Custom Notebooks: sổ tay từ vựng tùy chỉnh cá nhân (bảng notebooks)
  D-30   Dictionary Cache: Free Dict API, bộ đệm DB, whitelist audio CDN an toàn
  D-31   Bài học ngữ pháp 16 chủ điểm (/learn) bài bản chuẩn sư phạm
  D-32   Nguyên tử hóa FSRS Review: RPC record_card_review_atomic, RLS chỉ SELECT
```

---

## Cây 3 — HOW (logic nghiệp vụ)

```
Tài khoản / đăng ký / đăng nhập / role / trigger hồ sơ
  └─► 04-business-rules.md  §4.1

Phiên luyện tập / session / lọc 7 ngày / quy mô 5-10-20
  └─► 04-business-rules.md  §4.2

Giải thích thích ứng / PD-02 / expanded vs collapsed
  └─► 04-business-rules.md  §4.3

Báo lỗi câu hỏi / 3 báo cùng lý do → needs_review
  └─► 04-business-rules.md  §4.4

Kết quả phiên / Drill / client-side / không ghi DB
  └─► 04-business-rules.md  §4.5

Từ vựng / lưu từ / lemma / trùng → "Từ này đã có"
  └─► 04-business-rules.md  §4.6

FSRS / flashcard / chấm thẻ / hàng đợi trong phiên / OQ-2
  └─► 04-business-rules.md  §4.6b

Mastery / Adaptive Rolling Mastery (ARM: z=1.0, window 20, fast-track n>=8 & >=90% - D-25)
  └─► 04-business-rules.md  §4.7

Dashboard / thẻ đề xuất / Top 3 / chuỗi ngày
  └─► 04-business-rules.md  §4.7

Profile / xuất JSON / xóa tài khoản 2 lớp (D-17)
  └─► 04-business-rules.md  §4.8

Admin / duyệt câu / J-K-Y-N / review_log
  └─► 04-business-rules.md  §4.9
Đọc hiểu đoạn văn Part 6 & 7 / cloze / multi-text / RPC submit_passage_answers
  └─► 04-business-rules.md  §4.10 (D-26)

Thi thử Đọc hiểu ETS / Exam Simulator / 75 phút / Thang tham chiếu 5-495
  └─► 04-business-rules.md  §4.11 (D-27)

Sổ từ vựng mẫu / Curated Decks / 600 từ Barron's / Sổ tay tùy chỉnh (notebooks)
  └─► 04-business-rules.md  §4.12 (D-28, D-29)

Bộ đệm từ điển toàn cục / Dictionary Cache / Whitelist audio CDN
  └─► 04-business-rules.md  §4.13 (D-30)

Bài học ngữ pháp 16 chủ điểm / /learn / /learn/[tagCode]
  └─► 04-business-rules.md  §4.14 (D-31)
```

---

## Cây 4 — UI (thiết kế & code giao diện)

```
Visual direction / "Precision Swiss LearningGrid" / không gradient
  └─► 05-design/design-direction.md  §5.1

Token màu (chi tiết đầy đủ với contrast ratio)
  └─► 05-design/design-direction.md  §5.2
  (xem bảng nhanh ở đầu file INDEX này)

Typography / Be Vietnam Pro / JetBrains Mono / size scale
  └─► 05-design/design-direction.md  §5.3

Spacing / radius / shadow / motion
  └─► 05-design/design-direction.md  §5.4

─── Components ───────────────────────────────────────────
  └─► 05-design/components.md  §5.5

  Navigation      Bottom Bar 4 tab (mobile) / Sidebar 240px (desktop)
  Button          Primary 48px / phụ 44px / disabled / loading
  Input           border.input viền; font ≥16px mobile; label bắt buộc
  Segmented Pill  5 / 10 / 20 câu; cao 44px
  Answer Option   5 states: default/hover/selected/correct/incorrect/unselected
  Explanation     Expanded (sai) / Collapsed (đúng) + aria-live="polite"
  Word Chip+Sheet Chip 36px; Sheet mobile / Dialog desktop; focus trap
  FSRS Flashcard  Thẻ 240px; 4 nút 60px; thời gian từ repeat() thư viện
  Topic Mastery   Thanh 8px; badge 24px; Nhóm 1 (đủ DL) / Nhóm 2 (<5 câu)
  Admin Review    Split 2 cột desktop; xếp dọc mobile
  Toast           Không che nút ghim; offset 88px khi có Sticky Action Bar

─── Màn hình cụ thể ──────────────────────────────────────
  └─► 05-design/screens.md  §5.6

  M1  /login              Đăng nhập / Đăng ký / quên mật khẩu
  M2  /                   Dashboard → đẩy vào phiên học ngay
  M3  /practice/new       Chọn chủ điểm + quy mô phiên
  M4  /practice/[id]      Làm bài tập trung (Focused Header, Sticky Action Bar)
  M5  /practice/[id]/result  Kết quả + Drill
  M6  /vocab              Sổ từ vựng (tìm kiếm, sửa tại chỗ, xóa)
  M7  /review             Ôn FSRS ngắt quãng
  M8  /stats              Thống kê (chẩn đoán điểm yếu, biểu đồ 14 ngày)
  M9  /profile            Hồ sơ + vùng nguy hiểm xóa tài khoản
  M10 /admin/review        Duyệt câu hỏi hàng đợi

─── Tương tác quan trọng ────────────────────────────────
  └─► 05-design/interactions.md  §5.7
  (Đăng nhập, nộp câu, lưu từ, Drill, chấm FSRS, admin duyệt)

─── Responsive ──────────────────────────────────────────
  └─► 05-design/responsive-a11y.md  §5.8
  Mobile 360-767: Bottom Nav, Sticky Bar, Bottom Sheet
  Tablet 768-1023: container max 768px, 2 cột thẻ phụ
  Desktop 1024+: Sidebar, Dashboard 2-cột 5/12+7/12

─── Accessibility ───────────────────────────────────────
  └─► 05-design/responsive-a11y.md  §5.9
  Contrast / vùng chạm / focus ring / không màu làm tín hiệu
  Phím tắt: Enter nộp; Space lật thẻ; A-D chọn đáp án; J/K/Y/N admin

─── State matrix (empty/loading/error mỗi màn) ──────────
  └─► 05-design/states-copy.md  §5.10

─── Copy tiếng Việt đã chốt ─────────────────────────────
  └─► 05-design/states-copy.md  §5.11
  "Email hoặc mật khẩu không đúng"
  "Chỉ còn 4 câu mới"
  "Bạn đã làm đúng hết câu của chủ điểm này trong 7 ngày qua"
  "Từ này đã có trong sổ"
  "Chỉ để ôn lại tạm thời - Không lưu vào lịch sử"
  "Chưa đủ dữ liệu (X/5 câu)"
```

---

## Cây 5 — TECH (kiến trúc & code)

```
Bộ nhớ dự án / Luồng dữ liệu liên hoàn / Ranh giới cấm chạm
  └─► PROJECT_CONTEXT.md

Kiến trúc tổng quan / Next.js / Supabase / luồng dữ liệu 6 luồng
  └─► 06-architecture.md  §6.1

Stack & quyết định công nghệ / shadcn / ts-fsrs / Vitest / Playwright
  └─► 06-architecture.md  §6.2

Routes / quyền / render mode
  └─► 06-architecture.md  §6.3

  (auth)   /login                      — công khai
  App      /, /study, /practice/new, /vocab, /stats, /profile, /learn, /exam, /reading/[id], /listening
  Focused  /practice/[id], /exam/[slug], /review  — ẩn nav
  Admin    /admin/review               — role=admin

Quy tắc code / Server Component mặc định / reducer / form
  └─► 06-architecture.md  §6.4

Cấu trúc thư mục / app / features / core / lib / supabase
  └─► 06-architecture.md  §6.5

Bản đồ route → feature → tests và phân loại evidence docs/qa/
  └─► LEARNING_PROJECT_MAP.md

Data model / bảng / RPC / view
  └─► 06-architecture.md  §6.6

  Tra nhanh bảng:
  profiles          Tên, target_score, role (không tự sửa role)
  questions         Stem, 4 lựa chọn, tag, trạng thái published/retired
  question_answers  correct_index + giải thích JSON — không cho client đọc
  practice_sessions Phiên và danh sách câu
  attempts          Mỗi lần nộp chính thức — NGUỒN DUY NHẤT thống kê
  vocab_entries     Từ + nghĩa + ngữ cảnh; unique (user, lemma)
  review_cards      Trạng thái FSRS mỗi thẻ
  card_reviews      Lịch sử chấm thẻ append-only (D-23)
  question_reports  Báo lỗi; trigger rút câu sau 3 báo
  events            Sự kiện analytics (không ghi nội dung câu trả lời)
  v_skill_mastery   [OBSOLETE D-03] VIEW Wilson z=1.96 all-time — KHÔNG dùng cho ARM D-25 (xem RECOVERY_PLAN.md MD-03)

  RPC: create_session · submit_answer · finish_session · get_session_review
  Fn:  is_admin() · wilson_lower()

Bảo mật / RLS bắt buộc mọi bảng / service role / OAuth / secret
  └─► 06-architecture.md  §6.7

Môi trường / local / staging / production / .env.example
  └─► 06-architecture.md  §6.8
```

---

## Cây 6 — PLAN (lộ trình, phục hồi & kiểm thử)

```
Kiểm toán WP-00 ngày 10/12/2026 (baseline mới, QA-01 và đề xuất cải tiến)
  └─► workpackages/WP00_BASELINE_2026-12-10.md

WP-05 — Grammar Learning UX, design gate và bằng chứng kiểm thử
  └─► workpackages/WP05_GRAMMAR_UX.md

WP-06 — Reading & Exam UX, design gate và bằng chứng kiểm thử
  └─► workpackages/WP06_READING_EXAM_UX.md

WP-07 — Adaptive Learning Intelligence, chính sách đề xuất và kiểm thử
  └─► workpackages/WP07_ADAPTIVE_LEARNING.md

WP-08 — Learning Analytics, định nghĩa chỉ số và bằng chứng kiểm thử
  └─► workpackages/WP08_LEARNING_ANALYTICS.md

WP-09 — Listening Studio, kho bài mẫu và bằng chứng kiểm thử
  └─► workpackages/WP09_LISTENING_STUDIO.md

WP-10 — Guided Tutor, gợi mở và đối chiếu lời giải
  └─► workpackages/WP10_GUIDED_TUTOR.md

WP-11 — Release & Compliance: tổng nghiệm thu, release gates và quyền học liệu
  └─► workpackages/WP11_RELEASE_COMPLIANCE.md
  └─► CONTENT_RIGHTS_REGISTER.md

Phase 3 — ephemeral CI Postgres rehearsal & zero-downtime migration runbook
  └─► workpackages/PHASE3_MIGRATION_RUNBOOK.md

Phase 4 — public release gate & owner-accepted risk record
  └─► workpackages/PHASE4_PUBLIC_RELEASE_GATE.md

RC-02 / RC-03 — vòng đời dữ liệu, kiểm thử phát hành local và benchmark
  └─► workpackages/RC02_PRIVACY_LIFECYCLE.md
  └─► workpackages/RC03_LOCAL_RELEASE_GATE.md

RC1 — Colorful Learning Studio · Figma reference + visual refinement
  └─► workpackages/RC_UI_COLOR_MOTION.md

Focused Learning System — approved master plan and P0/P1 evidence
  └─► workpackages/FOCUSED_LEARNING_SYSTEM.md
  └─► workpackages/RC07_FOCUSED_STUDY.md

V06D — UX Polish & Integration Gate (Phase 2: V06C rooms, exam copy, a11y)
  └─► workpackages/V06D_UX_INTEGRATION_GATE.md

Kế hoạch phục hồi sau kiểm toán (APPROVED — Batch 0 → Batch 8 & chỉ mục bằng chứng)
  └─► RECOVERY_PLAN.md

Báo cáo tổng hợp toàn trình từ ngày đầu đến hiện tại (Audit → Batch 8)
  └─► workpackages/PROGRESS_REPORT_2026-11-19.md

Lộ trình M0-M13 / milestone / giờ ước tính / lỗi hay gặp
  └─► 07-roadmap.md  §7

  Tra nhanh milestone:
  M0  Chốt đặc tả (hoàn thành 24/10/2026)
  M1  Khởi tạo dự án + CI                          6-10h
  M2  Token, layout, điều hướng, components cơ bản  8-12h
  M3  Schema + RLS + đăng nhập email                14-20h
  M4  Vertical slice: làm bài → staging             16-24h  ← mốc quan trọng nhất
  M5  Giải thích thích ứng + báo lỗi + sự kiện      8-12h
  M6  /practice/new cảnh báo + kết quả + Drill      10-14h
  M7  Bottom Sheet từ vựng + /vocab                 10-14h
  M8  /review FSRS                                  14-20h
  M9  Dashboard + /stats (Wilson)                   12-18h
  M10 /profile + xóa tài khoản                       6-10h
  M11 /admin/review                                 10-16h
  M12 E2E + bảo mật + responsive + a11y             12-18h
  M13 Production + demo (Vercel deployed)            6-10h
  M14-M18 Đọc hiểu P6/7, Exam Simulator, Curated Decks, Learn, Security Hardening
  P2  Dọn nợ kỹ thuật (Bundle /vocab, SSR /learn, proxy.ts, docs sync)

Definition of Ready / Definition of Done
  └─► 07-roadmap.md  §7 (cuối)  /  12-first-task-dod.md

Chiến lược kiểm thử / pgTAP / Vitest / Playwright / axe
  └─► 08-testing.md  §8

Checklist kiểm thử hồi quy / Hàng rào phòng vệ / Golden Paths
  └─► tests/REGRESSION_CHECKLIST.md

Quy trình 7 bước làm việc với AI / spec → review diff
  └─► 09-ai-workflow.md  §9

Sổ rủi ro / xác suất / giảm thiểu / dấu hiệu
  └─► 10-risks.md  §10

Câu hỏi mở OQ-1→OQ-7 (tất cả đã chốt 24/10/2026)
  └─► 11-open-questions.md  §11
```

---

## Cây 7 — DATA (dữ liệu kiểm thử)

```
Wilson test values / wilson_lower(correct, total) / ngưỡng 5 câu
  └─► A-test-data.md  §A.1

FSRS snapshot / ts-fsrs 5.4.2 / bảng 7 bước chấm / chuỗi trong phiên
  └─► A-test-data.md  §A.2
```

---

## Cây 8 — SKILLS & ROLES (kỹ năng & vai trò Agent)

```
─── Vai trò Agent (AGENTS.md §9) ─────────────────────────
UI/UX Taste Director (Giao diện, layout 360px, Design QA)
  └─► docs/05-design/* · skills/taste-skill · skills/component-taste

Database & Security Architect (Postgres, RLS, RPC, Auth)
  └─► docs/06-architecture.md §6.6-6.7 · docs/03-decisions/D-log.md

Core Algorithm Engineer (FSRS scheduling, Wilson mastery, Drill)
  └─► docs/04-business-rules.md · docs/A-test-data.md

QA & Compliance Auditor (DoD, WCAG 2.1 AA, Playwright, axe)
  └─► docs/08-testing.md · docs/12-first-task-dod.md · skills/ui-review-skill

Cơ chế Hợp tác Mentor-Intern & Người làm - Người duyệt/Làm lại
  └─► AGENTS.md §10

─── Skills tra cứu nhanh ─────────────────────────────────
taste-skill        Quy trình Taste Gate R2: Design Read → Direction → Pre-Flight
  └─► skills/taste-skill/SKILL.md

component-taste    Chuẩn thiết kế chi tiết từng component (Button, Row, Sheet...)
  └─► skills/component-taste/SKILL.md

ui-workflow        Quy trình thống nhất 3 tầng (Taste Gate × ui-ux-pro-max × AGENTS)
  └─► skills/ui-workflow/SKILL.md

ui-review-skill    Bộ chấm điểm Design QA Score (100đ) + audit checklist
  └─► skills/ui-review-skill/SKILL.md

redesign-skill     Quy trình audit và cải tạo UI hiện có (4 modes)
  └─► skills/redesign-skill/SKILL.md

ui-ux-pro-max      Kho dữ liệu UI intelligence (palette, font, styles, stacks)
  └─► .agents/skills/ui-ux-pro-max/SKILL.md

grounded-knowledge Curation tri thức chuẩn ngữ pháp & từ vựng qua MCP / NotebookLM
  └─► .agents/skills/grounded-knowledge-curation/SKILL.md
  └─► .cursor/rules/knowledge-grounding-mcp.mdc

task-execution     Quy trình làm việc chuẩn SOP 5 bước (Analyze → Plan → Code → Verify → Diff)
  └─► .agents/skills/task-execution/SKILL.md
```

---

## Bản đồ file ↔ milestone

> Dùng khi cần biết milestone X cần đọc file gì.

| Milestone | Files cần đọc |
|-----------|--------------|
| M1 setup | `06-architecture.md` §6.4-6.5-6.8 |
| M2 tokens+components | `05-design/design-direction.md` · `05-design/components.md` |
| M3 schema+RLS | `06-architecture.md` §6.6-6.7 · `03-decisions/D-log.md` |
| M4 vertical slice | `05-design/screens.md` M4 · `04-business-rules.md` §4.2-4.3 · `06-architecture.md` §6.1 |
| M5 giải thích+báo lỗi | `04-business-rules.md` §4.3-4.4 · `05-design/components.md` #adaptive-explanation |
| M6 kết quả+Drill | `04-business-rules.md` §4.5 · `05-design/screens.md` M5 |
| M7 từ vựng | `04-business-rules.md` §4.6 · `05-design/screens.md` M6 |
| M8 FSRS | `04-business-rules.md` §4.6b · `03-decisions/D-log.md` D-22-23-24 · `A-test-data.md` |
| M9 stats | `04-business-rules.md` §4.7 · `05-design/screens.md` M2+M8 · `A-test-data.md` |
| M10 profile | `04-business-rules.md` §4.8 · `05-design/screens.md` M9 |
| M11 admin | `04-business-rules.md` §4.9 · `05-design/screens.md` M10 |
| M12 QA | `08-testing.md` · `05-design/responsive-a11y.md` |

---

*INDEX tạo: 25/10/2026 · Cập nhật khi có quyết định mới trong `03-decisions/`*

Visual Learning V2 — visual-first grammar workspace
  └─► workpackages/VISUAL_LEARNING_V2.md

Visual Learning V3 — multimodal study pass
  └─► workpackages/VISUAL_LEARNING_V3.md

Visual Asset Factory — original vocabulary illustrations
  └─► workpackages/VISUAL_ASSET_FACTORY.md

Visual Learning Engine — VL-01–04
  └─► workpackages/VISUAL_LEARNING_ENGINE.md

Visual Learning Experience V2 — scene, grammar and guided journey
  └─► workpackages/VISUAL_LEARNING_EXPERIENCE_V2.md

Grammar Golden Reference — Word Form đã duyệt, chuẩn tương tác và nghiệm thu
  └─► workpackages/GRAMMAR_GOLDEN_REFERENCE.md

Tenses Golden Reference — kiểm toán T0 và lộ trình cải tiến
  └─► workpackages/TENSES_GOLDEN_REFERENCE_PLAN.md
