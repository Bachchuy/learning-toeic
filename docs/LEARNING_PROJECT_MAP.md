# Bản đồ khu học và bằng chứng dự án

> Mục đích: giúp tìm điểm vào ứng dụng, feature, kiểm thử và nguồn tài liệu phù hợp. Đây là chỉ mục điều hướng, không thay thế quyết định sản phẩm hoặc báo cáo nghiệm thu. Cập nhật theo working tree cục bộ ngày 2026-12-19; chưa xác nhận production.

## Cách xác định trạng thái

- `src/` và test hiện tại là bằng chứng về cấu trúc mã trong working tree; route-feature bên dưới dựa trên App Router và import đang có, không khẳng định route nào đã được nghiệm thu production.
- Với yêu cầu nghiệp vụ/quyết định: bắt đầu từ [`docs/INDEX.md`](INDEX.md), [`PROJECT_CONTEXT.md`](../PROJECT_CONTEXT.md), `docs/03-decisions/`, và spec liên quan.
- Với trạng thái release và quyền học liệu: xem [`docs/workpackages/WP11_RELEASE_COMPLIANCE.md`](workpackages/WP11_RELEASE_COMPLIANCE.md) và [`docs/CONTENT_RIGHTS_REGISTER.md`](CONTENT_RIGHTS_REGISTER.md). Báo cáo đó là trạng thái được ghi nhận, không tự chứng minh production hiện tại.
- Các thư mục `docs/qa/` là evidence/capture/log theo đợt. Không dùng ảnh/log riêng lẻ làm căn cứ rằng tính năng hiện tại đã pass; đọc báo cáo chiến dịch gần nhất và kiểm tra test/runtime hiện tại.

## Lối vào sản phẩm: route → feature

| Mục tiêu | Route chính và các route liên quan | Feature / mã thực hiện chính |
|---|---|---|
| Bắt đầu ngày học | `/` | `features/dashboard`, dữ liệu tiến độ từ `features/stats` |
| Mở khu học tổng hợp | `/study` | `features/study/components/study-hub.tsx` |
| Học ngữ pháp | `/learn`, `/learn/[tagCode]`, `/learn/playground` | `features/learn`, `core/grammarLessons` |
| Luyện Part 5 và xem kết quả | `/practice/new`, `/practice/[id]`, `/practice/[id]/result` | `features/practice`, `core/practiceReducer`, `core/drill` |
| Luyện đọc Part 6/7 | `/reading/[id]`; điểm khởi tạo từ luồng luyện tập | `features/reading` và `features/practice` |
| Nghe / listening studio | `/listening` | `features/listening` |
| Thi thử | `/exam`, `/exam/[slug]`, `/exam/[slug]/listening` | `features/exam`, `core/examReading`, `core/examListening` |
| Học và quản lý từ vựng | `/vocab` và các route `/vocab/{guided,collocations,confusables,contextual,reading,visual}` | `features/vocab`, `data/curated-decks`, dữ liệu contextual/visual |
| Ôn tập ngắt quãng | `/review` | `features/review`, `features/vocab`, `core/fsrs` |
| Theo dõi tiến độ | `/stats` | `features/stats`, `core/wilson` |
| Quản lý hồ sơ | `/profile` | `features/profile` |
| Quản trị | `/admin/review`, `/admin/insights` | `features/admin`, `features/feedback` |

`/login`, `/reset-password`, `/auth/callback`, `/terms`, `/privacy` và `/api/*` là luồng hỗ trợ, không phải điểm vào học chính. Route focus (làm bài, làm thi, ôn FSRS và bài học chi tiết theo cấu hình hiện tại) có thể ẩn app navigation; phải xác nhận thực tế trong `src/components/layout/app-nav.tsx` trước khi đổi.

## Kiểm thử theo miền

- Unit/contract tests đặt cạnh domain dưới `src/core/` và `src/features/`.
- Cross-feature/system tests: `tests/`; luồng trình duyệt: `e2e/`.
- Trước khi thay đổi auth, RLS, dữ liệu hoặc luồng làm bài, đối chiếu [`tests/REGRESSION_CHECKLIST.md`](../tests/REGRESSION_CHECKLIST.md). Live DB suite chỉ chạy trên môi trường cô lập và theo safety guard; không chạy từ catalog này.
- Ảnh QA là tuỳ chọn khi chạy browser tests: đặt `CAPTURE_QA_SCREENSHOTS=1` để ghi/cập nhật, mặc định test không ghi vào `docs/qa/` (helper `tests/helpers/qa-capture.ts`; các biến chuyên biệt `CAPTURE_*`/`TENSE_SCREENSHOTS` vẫn cần cả `CAPTURE_QA_SCREENSHOTS=1` để tránh ghi ngoài ý muốn).

## Phân loại `docs/qa/`

Kiểm kê tại working tree ngày 2026-12-19: **342 file**, **26 nhóm thư mục cấp đầu**; loại file gồm 304 `.jpg`, 27 `.log`, 6 `.json`, 3 `.md`, 2 `.png`. Giữ nguyên toàn bộ đường dẫn hiện có; bảng dưới nhóm theo chủ đề tên thư mục, không khẳng định thời điểm/phiên bản của từng capture.

| Nhóm chủ đề | Thư mục evidence hiện có | Cách sử dụng |
|---|---|---|
| Dashboard và các khu học tập tập trung | `focused-dashboard/`, `rc07-focused-study/` | Ảnh màn hình theo luồng; đối chiếu báo cáo RC07 và test hiện tại trước khi coi là acceptance evidence. |
| Từ vựng và hoạt động thực hành | `focused-vocabulary/`, `guided-vocabulary/`, `collocations/`, `confusables/`, `contextual/`, `contextual-reading/` | Capture giao diện/corpus theo chiến dịch; kết quả nội dung và quyền provenance ở docs V02–V06, không kết luận từ ảnh. |
| Ngữ pháp và ôn tập | `grammar-playground/`, `tenses-review/`, `wp05-grammar/`, `wp04-review/` | Evidence lịch sử hoặc tập trung theo task; kiểm tra status report tương ứng. `tenses-review/` hiện không có file. |
| Đọc, nghe, thi và thống kê | `focused-reading/`, `focused-listening/`, `focused-exam-stats/`, `p6-e2e-evidence/`, `wp06-reading/` | Capture/E2E evidence; dùng report của từng đợt và test suite đang chạy để xác định coverage hiện hành. |
| Visual learning và assets | `visual-engine/`, `visual-journey/`, `visual-learning/`, `visual-v3/`, `visual-asset-factory/`, `visual-asset-batch02/`, `visual-asset-batch02b/`, `rc-color-motion/` | Bằng chứng visual hoặc factory; không phải nguồn dữ liệu học chuẩn hay chứng nhận release. |
| Dashboard/triage lịch sử | `wp02b-dashboard/` | Evidence theo mã chiến dịch; không coi là trạng thái runtime mới nhất. |

## Ghi chú cấu trúc

- `src/features/` hiện phân theo miền nghiệp vụ; con số file lớn ở `learn` và `vocab` không tự chứng minh cần gộp. Trước khi di chuyển, kiểm tra import, Server Action boundary, route ownership và test.
- Đợt sắp xếp điều hướng đã thêm hub đăng nhập `/study` với lối vào Part 5/6/7 (`/practice/new`), ngữ pháp, listening và exam. Mobile shell có 4 mục chính (Hôm nay/Học/Từ vựng/Tiến độ); Profile có điểm vào riêng ở header/sidebar. Các route learning cũ không đổi.
- Lát tích hợp không tạo điểm vào vocab trùng: `/vocab` vốn đã liên kết FSRS `/review`, guided study, visual learning và các phòng contextual/collocation/confusable/reading; `/review` có đường quay lại `/vocab`. Regression hiện có `tests/focused-vocabulary.test.ts` bảo vệ các flow/filter chính.
- Snapshot import alias `@/features/*`: `admin ↔ feedback`, `vocab ↔ review`, `practice → vocab`, `vocab → practice`, `review → practice`, `dashboard → learn/stats`, `stats → practice`, `listening → exam`, `learn → vocab`, `vocab → dictionary`, `profile → auth`. Các cạnh vòng làm mass move trong change này rủi ro/coupling cao; giữ bounded contexts hiện tại và chỉ tích hợp tại app shell/hub.
- Thay đổi điều hướng phải giữ route/query đang dùng, liên kết profile, focus states và các bất biến trong `AGENTS.md`/`PROJECT_CONTEXT.md`.
- `src/proxy.ts` bảo vệ mọi route không công khai khi thiếu cookie/không có phiên hợp lệ, nên `/study` có thêm `requireUser({ redirectTo: "/study" })` trong page để giữ lớp kiểm tra phía server và trả về `/login?next=%2Fstudy`.
