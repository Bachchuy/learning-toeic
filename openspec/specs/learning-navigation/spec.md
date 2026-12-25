# learning-navigation Specification

## Purpose

Giúp người học TOEIC tìm được khu học phù hợp và chuyển giữa các hoạt động liên quan mà không cần ghi nhớ cách tổ chức nội bộ của ứng dụng.

## Requirements

### Requirement: Các khu học phải được điều hướng theo mục tiêu
Ứng dụng SHALL cung cấp các điểm vào điều hướng dễ hiểu cho học kiến thức, luyện tập/thi thử, từ vựng/ôn tập và theo dõi tiến độ, đồng thời SHALL giữ vai trò/quyền truy cập của từng route như hiện tại.

#### Scenario: Người học mở một khu học chính
- **WHEN** người học chọn một điểm vào chính trong điều hướng
- **THEN** ứng dụng mở khu tương ứng và đánh dấu chính xác điểm vào đang hoạt động

#### Scenario: Người học vào route con hiện có
- **WHEN** người học mở route con cho đọc, nghe, thi thử, luyện từ vựng hoặc ôn FSRS
- **THEN** ứng dụng thể hiện khu học chứa route đó và giữ nguyên route, quyền truy cập cùng hành vi hiện tại

### Requirement: Điều hướng phải tương thích với URL hiện có
Ứng dụng SHALL giữ nguyên các URL học tập đã công bố; việc nhóm lại trải nghiệm SHALL NOT làm hỏng deep link, bookmark hoặc liên kết nội bộ đang dùng.

#### Scenario: Truy cập trực tiếp một URL học tập cũ
- **WHEN** người học tải trực tiếp hoặc làm mới một URL học tập hiện hữu
- **THEN** route đó tiếp tục hoạt động với cùng chức năng và trạng thái đăng nhập được bảo vệ như trước

#### Scenario: Chọn liên kết từ một hub học tập
- **WHEN** người học đi từ hub tới một hoạt động hiện hữu
- **THEN** liên kết mở đúng route đích và các query/filter được hỗ trợ tiếp tục được giữ nguyên

### Requirement: Điều hướng phải dùng được trên các kích thước màn hình và với bàn phím
Các điểm vào học SHALL duy trì khả năng sử dụng ở chiều rộng 360, 768 và 1280px, SHALL có focus/keyboard semantics phù hợp và SHALL không dựa riêng vào màu sắc để biểu thị trạng thái.

#### Scenario: Dùng điều hướng ở viewport hẹp
- **WHEN** người học mở ứng dụng ở viewport rộng 360px
- **THEN** các điểm vào chính không tràn ngang, không bị che và vẫn có nhãn dễ nhận biết

#### Scenario: Chỉ dùng bàn phím
- **WHEN** người học di chuyển qua các điểm vào bằng bàn phím
- **THEN** thứ tự focus có nghĩa, focus luôn nhìn thấy được và mục hiện hành được nhận biết không chỉ bằng màu
