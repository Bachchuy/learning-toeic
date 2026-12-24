# Design

## Context

Xem `proposal.md` về động lực và `specs/learning-navigation/spec.md` về hợp đồng hành vi. Quan sát hiện tại: `src/app` có route riêng cho `/learn`, `/practice`, `/reading`, `/listening`, `/exam`, `/vocab`, `/review`, `/stats`; `src/features` đã chia theo miền (trong đó `learn` và `vocab` có nhiều file); `AppNav` đang có thay đổi chưa commit cho 6 mục mobile. Tài liệu thiết kế được chỉ mục trong `docs/INDEX.md` quy định mobile bottom nav 4 tab. `docs/workpackages/V01_VOCABULARY_HUB.md` ghi nhận hub từ vựng đã có Today/Explore/My Words và giữ route FSRS; `docs/workpackages/V06C_UX_GATE.md` mô tả các khu thực hành liên quan cùng kết quả UX gate. Không coi những báo cáo lịch sử này là bằng chứng cho trạng thái runtime hiện tại.

Ràng buộc: bảo toàn mọi thay đổi trong working tree; không sửa/xóa tài liệu và code chưa theo dõi ngoài phạm vi đã thống nhất; giữ route/query hiện tại, auth, zero-answer-leak, RLS, validation, ARM/FSRS, core thuần, tokens và 1 primary action/màn. Không đổi schema, API, dependency hoặc dữ liệu học liệu.

## Goals / Non-Goals

**Goals:**
- Tạo `/study` làm điểm vào tổng hợp cho học ngữ pháp, luyện Part 5, đọc/nghe và thi thử, giữ các URL hiện tại hoạt động như cũ.
- Dùng 4 điểm vào chính trong mobile bottom nav theo định hướng hiện hành của `docs/INDEX.md`: Hôm nay, Học, Từ vựng, Tiến độ. Hồ sơ phải vẫn truy cập được từ mobile header/account affordance và desktop shell.
- Gắn `/vocab` và `/review` vào một hành trình từ vựng nhất quán, tận dụng các điểm vào hiện có trong vocabulary hub thay vì tạo một implementation song song.
- Tạo một bản đồ nguồn và tài liệu có thẩm quyền: route ↔ feature ↔ tests ↔ tài liệu hiện hành; phân loại QA evidence tại chỗ, không xóa hay di chuyển file.
- Chỉ thực hiện code moves khi import/call-site audit chứng minh một nhóm nghiệp vụ liền mạch; chia thay đổi thành các lát nhỏ có thể kiểm chứng và hoàn tác.

**Non-Goals:**
- Không đổi URL hiện hữu, thuật toán, quyền, DB/RLS/RPC, nội dung deck, hành vi FSRS, trải nghiệm chấm bài hoặc route focus.
- Không gom toàn bộ `learn`, `vocab`, `review`, `practice`, `exam` thành một feature lớn; không di chuyển hàng trăm QA evidence; không xóa test/log/report lịch sử.
- Không sửa tài liệu V01/V02/V03/V04/V05/V06, scripts hoặc các working changes liên quan nếu chưa chứng minh cần thiết; không commit/push/deploy.

## Decisions

1. **Thêm hub `/study`; không đổi nghĩa `/learn` hoặc `/practice/new`.** `/learn` đang là hub/chương trình ngữ pháp và `/practice/new` là cấu hình phiên. Dùng một route mới làm mục “Học” giúp tổng hợp các hoạt động mà không phá nghĩa cũ. Các card/link trong hub là điều hướng phụ, không tạo luồng chấm bài mới.
   - **Alternative:** đổi `/learn` thành hub tổng hợp. Bác bỏ vì sẽ thay nghĩa route hiện tại và đụng đến curriculum đã triển khai.
   - **Alternative:** trỏ tab “Học” thẳng vào `/practice/new`. Bác bỏ vì trang này là cấu hình Part 5 chứ không đại diện các lựa chọn đọc/nghe/thi thử.

2. **Mobile có đúng 4 tab chính; desktop dùng cùng nhóm đích và cho phép account access riêng.** Nhóm đích là Hôm nay (`/`), Học (`/study`), Từ vựng (`/vocab`), Tiến độ (`/stats`). Hồ sơ vẫn là liên kết rõ ràng từ header/account control, không bị mất khi bỏ khỏi bottom bar. Giữ page focus (làm bài/thi/ôn) không có nav theo hiện trạng.
   - **Alternative:** giữ 6 mục mobile hiện tại. Bác bỏ theo lựa chọn của user và chỉ dẫn 4-tab trong `docs/INDEX.md`; implementation phải tích hợp thay vì ghi đè diff AppNav chưa commit.
   - **Alternative:** đưa profile vào tab chính. Bác bỏ vì bốn chỗ chính dành cho hoạt động học thường xuyên; account cần utility access, không được ẩn.

3. **Tái sử dụng vocabulary hub hiện có.** Kiểm tra trước các liên kết `/review`, guided/visual/reading và practice vocabulary; chỉ bổ sung liên kết còn thiếu. Không tạo một vocabulary portal khác.

4. **Giữ `src/features` theo bounded contexts cho đến khi có bằng chứng.** Audit route-to-feature, exports, imports và tests trước mọi di chuyển; ưu tiên gom UI navigation/hub, không đổi vị trí pure-core hay Server Actions chỉ để đồng nhất cây thư mục. Không thêm barrel export tổng quát nếu làm mờ ranh giới server/client.
   - **Alternative:** chuyển toàn bộ module vào `src/features/learning`. Bác bỏ do tạo monolith, làm yếu ranh giới domain và tăng churn import.

5. **Chỉ phân loại docs QA, không di chuyển.** Thêm catalog/bản đồ có đường dẫn tới các nhóm hiện có (`docs/qa/*`) và chỉ ra trạng thái là current/historical/unverified khi có nguồn chứng minh; giữ nguyên file paths để không gãy liên kết evidence. Thêm đường vào catalog tại `docs/INDEX.md` sau khi đối chiếu index hiện tại.
   - **Alternative:** chuyển từng nhóm vào cấu trúc mới. Bác bỏ trong đợt này vì 342 file đệ quy, link đến ảnh/log/json chưa được lập chỉ mục đầy đủ và có rủi ro phá provenance.

## Risks / Trade-offs

- [Nav diff đang có thay đổi chưa commit] → đối chiếu `git diff` tại thời điểm apply và sửa incremental, không restore/ghi đè `app-nav.tsx`.
- [4 tab làm các route phụ khó khám phá] → hub `/study` nêu rõ các điểm vào luyện Part 5, đọc/nghe, thi thử và ngữ pháp; test route/link cùng E2E responsive.
- [Trang profile bị khuất] → giữ nút account có nhãn/accessible name trong mobile header và desktop shell; kiểm thử link ở các viewport.
- [Mô tả kiến trúc/docs có thể cũ hoặc mâu thuẫn] → catalog phân biệt quan sát hiện tại với trạng thái chứng cứ; không tuyên bố các tài liệu lịch sử là trạng thái sản phẩm.
- [Refactor import làm lỗi auth hoặc lộ đáp án] → giới hạn di chuyển khỏi actions/security modules; test route guard và static security suites; không chạy live DB.
- [Build/test bị ảnh hưởng bởi thay đổi có sẵn ngoài phạm vi] → ghi nhận baseline trước và so sánh kết quả, không sửa unrelated failures.

## Migration Plan

Không có migration dữ liệu/schema. Thực hiện theo lát: (1) baseline + inventory; (2) hub `/study` và nav 4 tab/profile access; (3) kiểm tra/cập nhật liên kết vocab-review dựa trên hiện trạng; (4) audit cấu trúc import, chỉ làm moves có lợi ích rõ ràng; (5) catalog QA và cập nhật docs index. Mỗi lát phải typecheck/test liên quan trước lát tiếp theo.

Rollback bằng cách hoàn nguyên riêng từng lát code/tài liệu trong diff của change; tuyệt đối không revert toàn repo hoặc xóa working changes ban đầu.

## Open Questions

Không còn câu hỏi thiết kế cần user quyết định. Lựa chọn 4 tab mobile đã được chốt; chi tiết nhóm code chỉ được chốt sau khi audit imports/call sites trong apply.
