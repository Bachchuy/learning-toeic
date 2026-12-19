# Proposal

## Why

Nền tảng đã có nhiều khu học và route riêng nhưng chưa thể hiện nhất quán cách chúng thuộc về cùng một hành trình TOEIC; người học phải tự nối ngữ pháp, luyện tập, thi thử, từ vựng, ôn FSRS và tiến độ. Tài liệu sản phẩm cũng có nhiều lô/bằng chứng song song, khiến khó nhận ra nguồn nào hiện hành. Cần tạo một lớp điều hướng và tra cứu rõ ràng mà vẫn giữ các route, nghiệp vụ và lịch sử đang có.

## What Changes

- Nhóm các điểm vào học theo mục tiêu người học, thống nhất active state của điều hướng và liên kết giữa các khu; giữ URL hiện tại, quyền truy cập, dữ liệu, trạng thái focus và hành vi học.
- Bảo đảm các tính năng phụ trợ (đọc, nghe, thi thử, các phòng thực hành từ vựng và ôn tập) có điểm vào phù hợp trong hành trình thay vì bị xem như các sản phẩm tách biệt.
- Chuẩn hóa cấu trúc feature theo ranh giới nghiệp vụ có thật sau khi kiểm tra import/call sites; chỉ di chuyển hoặc gộp mã khi giảm phân tán mà không phá ranh giới server/client, core thuần, bảo mật hoặc test.
- Phân loại và lập chỉ mục tài liệu/bằng chứng QA hiện có, chỉ rõ tài liệu hiện hành và tài liệu lịch sử; không xóa nội dung hay ghi đè tài liệu đang có.
- Cập nhật tài liệu điều hướng kiến trúc chỉ sau khi cấu trúc đích được xác nhận; không đổi schema, API, migrations, dependency, thuật toán học hoặc nội dung nguồn.

## Capabilities

### New Capabilities
- `learning-navigation`: Điều hướng và liên kết nhất quán các khu học TOEIC hiện hữu trong khi giữ nguyên URL và hành vi nghiệp vụ.

### Modified Capabilities
- None.

## Impact

- Dự kiến xem xét: `src/components/layout/app-nav.tsx`, các page entry trong `src/app/learn`, `practice`, `reading`, `listening`, `exam`, `vocab`, `review`, `stats`; các trang hub phù hợp và tests điều hướng/luồng người dùng.
- Tài liệu: `docs/INDEX.md`, cấu trúc/điểm vào tài liệu QA và mô tả kiến trúc liên quan. Chỉ phân loại/index; không xóa hoặc di chuyển evidence trước khi kiểm tra tham chiếu.
- Working tree hiện có nhiều thay đổi chưa commit và file chưa theo dõi, gồm `app-nav`, vocab/review, tests, nội dung và tài liệu. Các thay đổi đó là đầu vào cần bảo toàn; không được xem là baseline sạch hoặc ghi đè.
- Không thay đổi API/database/auth/RLS/answer shielding/FSRS/ARM; không cài dependency, không chạy kiểm thử live DB hoặc deploy.
