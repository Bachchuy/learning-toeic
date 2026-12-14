import type { StudyScene } from "@/components/ui/study-illustration";
import type { FactoryScene } from "@/components/ui/factory-illustration";

export type AssetGroup = "office"|"travel"|"hospitality"|"retail"|"logistics"|"services"|"technology";
export interface VocabAsset {
  word: string;
  scene: StudyScene | FactoryScene;
  label: string;
  group: AssetGroup;
  kind: "studio" | "factory";
}

// Only project artwork IDs and their existing accessibility captions.
// Do not ship a dictionary or restore the 102 legacy word/gloss mappings here.
const drawings: readonly Omit<VocabAsset, "word">[] = [
  { scene: "train", label: "Tàu hỏa chở khách", group: "travel", kind: "studio" },
  { scene: "hotel", label: "Tòa nhà khách sạn", group: "travel", kind: "studio" },
  { scene: "contract", label: "Văn bản hợp đồng và chữ ký", group: "office", kind: "studio" },
  { scene: "garment", label: "Áo sơ mi", group: "retail", kind: "studio" },
  { scene: "stationery", label: "Giấy, bút và phong bì", group: "office", kind: "studio" },
  { scene: "beverage", label: "Cốc đồ uống", group: "hospitality", kind: "studio" },
  { scene: "museum", label: "Tòa nhà bảo tàng", group: "travel", kind: "studio" },
  { scene: "hospital", label: "Tòa nhà bệnh viện", group: "services", kind: "studio" },
  { scene: "deadline", label: "Lịch có ngày cuối và đồng hồ", group: "office", kind: "factory" },
  { scene: "ingredient", label: "Các nguyên liệu chuẩn bị cho một món ăn", group: "hospitality", kind: "factory" },
  { scene: "lobby", label: "Sảnh chờ có ghế và quầy tiếp tân", group: "hospitality", kind: "factory" },
  { scene: "movie", label: "Màn hình chiếu phim và hàng ghế", group: "services", kind: "factory" },
  { scene: "conference", label: "Diễn giả trước nhóm người dự hội nghị", group: "office", kind: "factory" },
  { scene: "agenda", label: "Danh sách các mục trong chương trình họp", group: "office", kind: "factory" },
  { scene: "courier", label: "Nhân viên chuyển phát mang bưu kiện", group: "logistics", kind: "factory" },
  { scene: "delivery", label: "Xe giao hàng và kiện hàng", group: "logistics", kind: "studio" },
  { scene: "inventory", label: "Hàng trên kệ được đối chiếu với phiếu kiểm kê", group: "logistics", kind: "factory" },
  { scene: "itinerary", label: "Tuyến hành trình nối ba điểm dừng", group: "travel", kind: "factory" },
  { scene: "shopping", label: "Xe đẩy mua sắm chứa hàng", group: "retail", kind: "factory" },
  { scene: "checkout", label: "Khách thanh toán tại quầy thu ngân", group: "retail", kind: "factory" },
  { scene: "merchandise", label: "Các loại hàng hóa trưng bày trên kệ", group: "retail", kind: "factory" },
  { scene: "discount", label: "Nhãn giá cũ được giảm thành giá mới", group: "retail", kind: "factory" },
  { scene: "fare", label: "Vé đi lại và tiền thanh toán", group: "travel", kind: "factory" },
  { scene: "check-in", label: "Khách với hành lý tại quầy nhận phòng", group: "hospitality", kind: "factory" },
  { scene: "reservation", label: "Lịch đặt chỗ có dấu xác nhận", group: "hospitality", kind: "factory" },
  { scene: "signature", label: "Ví dụ chữ ký tay bằng bút", group: "office", kind: "factory" },
  { scene: "barcode", label: "Nhãn mã vạch trên sản phẩm", group: "retail", kind: "factory" },
  { scene: "port", label: "Tàu hàng và cần cẩu tại cảng", group: "logistics", kind: "factory" },
  { scene: "stack", label: "Các hộp xếp chồng lên nhau", group: "logistics", kind: "factory" },
  { scene: "terminal", label: "Nhà ga có cửa lên máy bay", group: "travel", kind: "factory" },
  { scene: "compiler", label: "Sơ đồ mã nguồn qua trình biên dịch thành mã đích", group: "technology", kind: "factory" },
  { scene: "dashboard", label: "Bảng điều khiển gồm biểu đồ và số liệu tổng hợp", group: "technology", kind: "factory" },
  { scene: "wage", label: "Tiền công theo số giờ làm việc", group: "office", kind: "factory" },
  { scene: "salary", label: "Lương theo kỳ tháng", group: "office", kind: "factory" },
  { scene: "refund", label: "Khách trả hàng và nhận lại tiền", group: "retail", kind: "factory" },
  { scene: "defect", label: "Kính lúp phát hiện vết nứt trên sản phẩm", group: "retail", kind: "factory" },
  { scene: "wrinkle", label: "Nếp nhăn trên áo", group: "retail", kind: "factory" },
  { scene: "mentor", label: "Người có kinh nghiệm hướng dẫn đồng nghiệp", group: "office", kind: "factory" },
  { scene: "training", label: "Buổi đào tạo nhân viên bằng bảng hướng dẫn", group: "office", kind: "factory" },
  { scene: "schedule", label: "Lịch làm việc theo các khung thời gian", group: "office", kind: "factory" },
  { scene: "accountant", label: "Kế toán viên đối chiếu sổ sách và máy tính", group: "office", kind: "factory" },
  { scene: "budget", label: "Phân bổ một ngân sách thành các khoản chi", group: "office", kind: "factory" },
  { scene: "order", label: "Phiếu đặt hàng đi kèm sản phẩm", group: "retail", kind: "factory" },
  { scene: "candidate", label: "Người dự tuyển mang hồ sơ", group: "office", kind: "factory" },
  { scene: "collaboration", label: "Hai đồng nghiệp cùng ghép các phần của dự án", group: "office", kind: "factory" },
  { scene: "supervisor", label: "Người giám sát kiểm tra công việc của nhân viên", group: "office", kind: "factory" },
  { scene: "license", label: "Giấy phép có dấu xác nhận", group: "office", kind: "factory" },
  { scene: "agreement", label: "Hai bên thống nhất điều khoản", group: "office", kind: "factory" },
  { scene: "binder", label: "Bìa còng mở có giấy và vòng kim loại", group: "office", kind: "factory" },
  { scene: "toner-cartridge", label: "Hộp mực và trống in", group: "office", kind: "factory" },
  { scene: "paper-jam", label: "Giấy nhàu mắc trong máy in", group: "office", kind: "factory" },
  { scene: "archive", label: "Tủ lưu trữ với các hộp hồ sơ", group: "office", kind: "factory" },
  { scene: "visitor-pass", label: "Thẻ khách đeo dây có ảnh đại diện", group: "office", kind: "factory" },
  { scene: "access-card", label: "Thẻ chạm đầu đọc mở cửa", group: "office", kind: "factory" },
  { scene: "petty-cash", label: "Hộp quỹ tiền mặt và tiền lẻ", group: "office", kind: "factory" },
  { scene: "videoconference", label: "Màn hình cuộc họp video bốn người", group: "office", kind: "factory" },
  { scene: "floor-plan", label: "Mặt bằng văn phòng nhìn từ trên xuống", group: "office", kind: "factory" },
  { scene: "partition", label: "Vách ngăn giữa hai bàn làm việc", group: "office", kind: "factory" },
  { scene: "thermostat", label: "Bộ điều chỉnh nhiệt độ có màn hình và nút", group: "office", kind: "factory" },
  { scene: "hard-copy", label: "Tài liệu từ máy tính được in ra giấy", group: "office", kind: "factory" },
  { scene: "mailroom", label: "Phòng phân loại thư và bưu kiện", group: "office", kind: "factory" },
  { scene: "subject-line", label: "Dòng tiêu đề trong cửa sổ soạn thư", group: "office", kind: "factory" },
  { scene: "job-posting", label: "Thông báo tuyển dụng trên bảng tin", group: "office", kind: "factory" },
  { scene: "panel-interview", label: "Một ứng viên đối diện ba người phỏng vấn", group: "office", kind: "factory" },
  { scene: "career-fair", label: "Các gian tuyển dụng và người tìm việc", group: "office", kind: "factory" },
  { scene: "pay-stub", label: "Phiếu lương có thu nhập, khấu trừ và thực nhận", group: "office", kind: "factory" },
  { scene: "hierarchy", label: "Sơ đồ cấp bậc ba tầng", group: "office", kind: "factory" },
  { scene: "branch", label: "Trụ sở và hai chi nhánh trực thuộc", group: "office", kind: "factory" },
  { scene: "purchase-order", label: "Đơn mua hàng có các dòng số lượng và xác nhận", group: "retail", kind: "factory" },
  { scene: "ledger", label: "Sổ cái có cột ghi nợ và ghi có", group: "office", kind: "factory" },
  { scene: "milestone", label: "Cột mốc được đánh dấu trên lộ trình dự án", group: "office", kind: "factory" },
  { scene: "direct-deposit", label: "Tiền lương chuyển thẳng vào tài khoản ngân hàng", group: "office", kind: "factory" },
  { scene: "brand", label: "Cùng một biểu trưng trên nhiều sản phẩm", group: "retail", kind: "factory" },
  { scene: "penalty", label: "Phiếu phạt với khoản tiền phải nộp", group: "office", kind: "factory" },
  { scene: "expiration", label: "Hạn sử dụng đã qua trên lịch", group: "office", kind: "factory" },
  { scene: "debt", label: "Khoản tiền còn phải trả cho chủ nợ", group: "office", kind: "factory" },
  { scene: "expense", label: "Tiền chi ra cho hàng hóa và dịch vụ", group: "office", kind: "factory" },
  { scene: "down-payment", label: "Một phần giá được thanh toán trước", group: "office", kind: "factory" },
  { scene: "transaction", label: "Trao đổi hàng hóa và tiền giữa hai bên", group: "retail", kind: "factory" },
  { scene: "portfolio", label: "Danh mục phân bổ nhiều loại tài sản đầu tư", group: "office", kind: "factory" },
  { scene: "cancellation", label: "Cuộc hẹn trên lịch bị hủy", group: "office", kind: "factory" },
  { scene: "sample", label: "Một mẫu nhỏ đại diện cho lô sản phẩm", group: "retail", kind: "factory" },
  { scene: "requisition", label: "Phiếu yêu cầu cấp vật tư gửi đến kho", group: "office", kind: "factory" },
  { scene: "letterhead", label: "Giấy thư có logo và tên công ty ở đầu trang", group: "office", kind: "factory" },
  { scene: "postage", label: "Tem bưu chính và phí gửi thư", group: "logistics", kind: "factory" },
  { scene: "duplicate", label: "Một tài liệu được sao thành hai bản giống nhau", group: "office", kind: "factory" },
  { scene: "checklist", label: "Danh sách công việc có ô đã làm và chưa làm", group: "office", kind: "factory" },
  { scene: "expense-report", label: "Báo cáo chi phí kèm chứng từ để đề nghị hoàn tiền", group: "office", kind: "factory" },
  { scene: "conference-call", label: "Ba người kết nối trong một cuộc gọi thoại", group: "office", kind: "factory" },
  { scene: "addendum", label: "Trang bổ sung gắn với văn bản chính", group: "office", kind: "factory" },
  { scene: "projection", label: "Đường số liệu thực tế và phần dự báo nét đứt", group: "office", kind: "factory" },
  { scene: "accounts-payable", label: "Công ty còn phải trả tiền nhà cung cấp", group: "office", kind: "factory" },
  { scene: "accounts-receivable", label: "Khách hàng còn phải trả tiền cho công ty", group: "office", kind: "factory" },
  { scene: "surplus", label: "Thu lớn hơn chi tạo thặng dư", group: "office", kind: "factory" },
  { scene: "deficit", label: "Chi lớn hơn thu tạo thâm hụt", group: "office", kind: "factory" },
  { scene: "billing", label: "Tổng hợp mặt hàng và lập hóa đơn", group: "retail", kind: "factory" },
  { scene: "coupon", label: "Phiếu giảm giá có đường cắt và tỷ lệ giảm", group: "retail", kind: "factory" },
  { scene: "quality-control", label: "Kiểm tra sản phẩm và phân loại đạt hoặc lỗi", group: "retail", kind: "factory" },
  { scene: "forklift", label: "Xe nâng dùng càng nâng kiện hàng", group: "logistics", kind: "factory" },
  { scene: "pallet", label: "Tấm kê gỗ có khe cho càng nâng", group: "logistics", kind: "factory" },
];

export const VOCAB_ASSETS: readonly VocabAsset[] = drawings.map((drawing) => ({
  ...drawing,
  word: drawing.scene === "check-in" ? drawing.scene : drawing.scene.replaceAll("-", " "),
}));

// Personal vocabulary is untouched. Only show a picture for an exact match
// to its own caption, never infer a sense from an isolated headword.
const normalize = (s: string) => s.normalize("NFC").trim().toLowerCase();
const key = (word: string, caption: string) => JSON.stringify([normalize(word), normalize(caption)]);
const byCaption = new Map(VOCAB_ASSETS.map((asset) => [key(asset.word, asset.label), asset]));

export function resolveVocabScene(word: string, meaning: string): VocabAsset | undefined {
  return byCaption.get(key(word, meaning));
}
