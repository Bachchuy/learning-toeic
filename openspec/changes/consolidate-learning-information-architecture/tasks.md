# Tasks

## 1. Baseline và bản đồ hiện trạng

- [x] 1.1 Ghi lại `git status`/diff nền; chạy `npm run typecheck` và `npm run test` offline (không bật live DB), ghi nguyên trạng pass/fail và không sửa lỗi ngoài phạm vi. Typecheck baseline đã khởi chạy nhưng không thu được exit code; lần build cuối báo TypeScript hoàn tất. Baseline `npm run test`: 650 passed, 16 skipped, 3 failed và 1 suite hook timeout (pgTAP expectation không khớp migration mới, security scan/exam timer timeout, interactive textbook hook timeout). Test cuối: 653 passed, 16 skipped, 4 failed; một failure là assertion cũ đòi 6 nav entries, đã sửa và verify targeted pass; còn pgTAP cùng hai timing-sensitive browser tests vẫn fail. Không sửa lỗi ngoài scope.
- [x] 1.2 Lập bản đồ route → feature → tests → tài liệu từ source hiện tại; phân loại các nhóm con trong `docs/qa/` và liên kết evidence giữ nguyên path. Tạo catalog tài liệu chỉ sau khi xác nhận file đích chưa tồn tại; kiểm tra mọi link nội bộ mới resolve.
- [x] 1.3 Truy vết import/call sites của các miền `learn`, `practice`, `reading`, `listening`, `exam`, `vocab`, `review`, `stats`; ghi rõ kết luận module nào thực sự có lợi khi tái bố cục và module nào nên giữ ranh giới. Verify bằng search/import graph và kiểm tra scope Git diff.

## 2. Hub Học tập và điều hướng mobile 4 tab

- [x] 2.1 Hoàn thành Taste Gate R2 cho hub/điều hướng; xây `/study` làm điểm vào ngữ pháp, Part 5, đọc/nghe và thi thử. Verify từng liên kết đích trên route hiện tại, empty/error/loading nếu có tải dữ liệu, và giữ nguyên URL cũ; trang hub tĩnh không tải dữ liệu riêng.
- [x] 2.2 Cập nhật desktop/mobile shell thành 4 điểm vào Hôm nay, Học, Từ vựng, Tiến độ; giữ điểm vào Hồ sơ rõ ràng và tích hợp incremental với diff chưa commit trong `app-nav.tsx`. Verify active state ở mọi route con và không có link đích hỏng.
- [x] 2.3 Thêm/cập nhật test điều hướng cho `/study`, route con, query parameters và account access; verify bàn phím/focus/aria và không có horizontal overflow tại 360/768/1280px.

## 3. Hành trình Từ vựng và Ôn tập

- [x] 3.1 Audit vocabulary hub hiện có và liên kết `/review`, guided/visual/reading/collocation/confusable; chỉ thêm điểm vào còn thiếu, không tạo trang song song. Verify không thay đổi lưu từ, notebook/topic scope, IT exclusion hoặc FSRS behavior.
- [x] 3.2 Xác nhận regression/UI tests hiện có bao phủ liên kết vocab-review và các route con được chọn, chỉ bổ sung nếu thiếu; chạy test liên quan và xác minh deep links/query/filter hiện hữu vẫn giữ nguyên. Tests hiện hữu bao phủ nên không cần tạo test trùng.

## 4. Tái bố cục code có chọn lọc

- [x] 4.1 Dựa trên kết quả 1.3, thực hiện chỉ các di chuyển/nhóm module có ranh giới rõ, không gom mọi domain vào một thư mục; cập nhật import/call sites và test cùng lát thay đổi. Audit phát hiện cross-import/vòng giữa các feature; không có move an toàn, giá trị cao trong scope này nên không đổi cấu trúc import. Verify bằng snapshot import graph và scope Git diff.
- [x] 4.2 Audit không chỉ ra code move an toàn/có giá trị: giữ bounded contexts hiện tại và ghi lý do trong `docs/LEARNING_PROJECT_MAP.md`; không tạo churn chỉ để đổi cây thư mục. Verify import audit có cross-import/vòng và diff không có code move/import churn.

## 5. Tài liệu và kiểm chứng tích hợp

- [x] 5.1 Thêm link catalog vào `docs/INDEX.md` và đồng bộ mô tả route/feature trong tài liệu kiến trúc liên quan; phân biệt fact hiện tại với evidence lịch sử. Verify 5 liên kết nội bộ của catalog resolve, route `/study` có page implementation và không di chuyển/xóa file QA.
- [x] 5.2 Chạy `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build` và đối chiếu `tests/REGRESSION_CHECKLIST.md`; chạy các UI/E2E tests liên quan trên 360/768/1280px. Typecheck và lint cuối không báo lỗi; build exit 0 và liệt kê `/study`; full suite cuối exit 1 (656 passed, 16 skipped, 3 failed: pgTAP file-count mismatch và hai hook timeout ở browser tests). Targeted navigation/accessibility/study tests 14/14 pass; focused dashboard 3/3; vocabulary 3/3; capture gating/update suites tổng cộng 81 test pass (collocation/confusable/contextual/contextual-reading/guided 15, focused nav/vocab/study/exam/listening/visual 40, visual/grammar/tenses capture suites 26). Không chạy E2E auth/live DB vì `.env.local` được coi là production. Ghi nhận failures còn lại; không tuyên bố full suite xanh.
- [x] 5.3 Review toàn bộ diff so với baseline, xác nhận các thay đổi người dùng có trước vẫn được bảo toàn và không có migration/dependency/secret/commit/deploy; ghi rollback theo lát và các rủi ro còn lại. Bổ sung theo yêu cầu phê duyệt của user: chặn side-effect ảnh QA sau khi test baseline/kiểm thử đã ghi đè 219 ảnh trong 11 nhóm `docs/qa` (user duyệt giữ ảnh mới); thêm `tests/helpers/qa-capture.ts` + opt-in `CAPTURE_QA_SCREENSHOTS=1`, update các browser tests liên quan và verify targeted 76 tests pass, mtime các nhóm QA không đổi sau khi chạy test không opt-in. Rollback theo lát: hoàn nguyên các file code/test/docs mới hoặc đã chỉnh trong change này; không revert toàn repo, không xoá working changes trước đó, không có migration/dependency/secret/commit/deploy.
