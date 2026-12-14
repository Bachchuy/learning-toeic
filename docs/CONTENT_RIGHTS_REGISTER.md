# Content rights register — 2026-12-11

Release gate: partial owner evidence received 2026-12-11. Owner confirms mock questions are independently made, not copied real ETS questions. This resolves the question-origin concern on owner attestation, not independently verified media or other assets. Remaining unverified assets retain their own HOLD status. This is a technical inventory, not legal advice. The repository MIT LICENSE covers software/documentation as granted by its owner, not automatically third-party question banks, media, dictionary records or book-derived content. Names alone do not establish origin or infringement; no license evidence was established during this audit. Preserve original files; no publication, deletion, history rewrite or remote database changes authorized by this register.

| Asset / family | Measured scope | Status | Evidence required before public distribution |
|---|---:|---|---|
| src/data/mock-tests/ets-test-{1,2,3,4}.json | 4 JSON sets; owner confirms original mock questions, not real ETS questions (2026-12-11) | OWNER-ATTESTED TEXT | Record authoring provenance; separately verify any embedded third-party audio/images and avoid branding that implies official ETS authorship |
| curated-decks/ets-part5-vocab.json | 1,725 rows | HOLD | Provenance of example sentences, translations, definitions, recordings; independent authoring or license |
| curated-decks/essential-600-words.json | 615 rows | HOLD | Verify origin of list, examples, translations, audio; book purchase is not proof of redistribution rights |
| curated-decks/common-toeic-idioms.json | 115 rows | HOLD | Source/license of examples, translations, audio |
| curated-decks/it-vocab.json | 778 rows | HOLD | Source/license of definitions, examples, audio |
| Grammar lessons, extra examples/exercises | 16 topics | HOLD pending editorial and provenance review | Original authoring evidence or license; verify citations, factual correctness and allowed reuse |
| Database question/passage bank | Local fixture: 50 published questions, 2 published passages; production inventory NOT queried | HOLD | Production inventory and item-level rights verified in a separate authorized read-only review |
| Listening Studio starter corpus | 6 fictional scenarios, 14 utterances, 10 questions | Editorial review pending | Record project-generated origin, review accuracy; local voice availability and use conditions |
| Remote dictionary / audio / TTS | Free Dictionary API and Google Translate TTS, curated external URLs | HOLD | Provider terms, attribution, license per media, privacy/data-flow assessment; avoid using undocumented endpoints as production dependency without review |
| Code | MIT license present | Review dependencies separately | Keep notices, check third-party bundled assets and dependency licenses |

Total four curated deck rows: 3,233 (not necessarily unique words). Source count measured directly from repo JSON; no production DB inspection.

## Official ETS policy references (reviewed 2026-12-11)
- Permission request: https://www.ets.org/legal/permissions/how-to-request.html
- Licensing policies: https://www.ets.org/legal/permissions/licensing.html
- Trademark guidance: https://www.ets.org/content/ets-org/ca/en/legal/trademarks.html

ETS states permission is required to reproduce its copyrighted material including test questions. An independence notice and noncommercial intent are not proof of a content license. Verify applicability with qualified counsel/rights owner before public release.

## Required register fields per asset
asset ID/path; content type; source URL/reference; author/rightsholder; creation/import date; license or permission document; permitted distribution/commercial use, territory, duration; attribution requirements; media derivative rights; approval reviewer/date; disposition (approved / replace / restricted / hold).

## Release decision
No distribution of unverified assets in a public beta; if rights are unavailable, build an explicitly approved original/licensed corpus and ensure unapproved assets are excluded from served data, seed scripts, static bundles and distributed repository copies. Do not assume disabling a UI link alone excludes an asset. Owner to decide scope and obtain appropriate legal advice. No assets were deleted or changed in this pass.

## Rà soát bổ sung 14/12/2026 — học liệu và thẻ đã lưu

Mốc kiểm tra: `a4ba3f685441883492f6cb9d8ceb3d3ccef368dc`. Cả bốn bộ bên dưới tiếp tục **HOLD**. Mã băm chỉ định danh đúng bản được kiểm tra, không xác nhận quyền sử dụng hoặc chất lượng. Không đưa các bản JSON đang giữ vào gói phát hành; việc ẩn trên giao diện không thay thế kiểm tra tệp, đường nạp dữ liệu và bản triển khai.

| Tệp trong `src/data/curated-decks/` | Số dòng dữ liệu | SHA-256 |
|---|---:|---|
| `essential-600-words.json` | 615 | `7da2163913def99bcf914480130312d3930743cb48db9e6e44972285f63c1ca0` |
| `ets-part5-vocab.json` | 1.725 | `8a1ac0cfd1fccaee403c8f45e5ee1b3103a128bdb2db93d8366f249bdd6f2e99` |
| `common-toeic-idioms.json` | 115 | `b7a3c81b31f8fbecc160e46480f799b3e3e18e266fcdc90f906ac39e6a71d25f` |
| `it-vocab.json` | 778 | `6e2a547fb0928a04a125e218950f20efb9dd19df37456423b9fae14b5ab12427` |

### Hai điều kiện phải kiểm tra riêng trước khi mở lại

1. **Nguồn và quyền**: đối chiếu từng phiên bản với chứng từ, phạm vi sử dụng của văn bản, hình và âm thanh, yêu cầu ghi công, ngày duyệt và người duyệt. Chưa có chứng từ mới trong lượt này. Không suy rộng xác nhận của chủ dự án về câu hỏi thi thử sang học liệu khác.
2. **Chất lượng dạy học**: 36 trong 43 dòng Essential ghi `adv.` nhưng lại gán chính mục từ đó là `verb` trong họ từ. Ví dụ lỗi: `uniformlyment` và `uniformlyable` ở dòng 1374–1389. Soát biến thể bằng từ điển, đọc lại cụm từ trong câu hoàn chỉnh, không nối hậu tố theo mẫu. 615 dòng chỉ còn 610 khóa sau khi bỏ khoảng trắng hai đầu và chuyển chữ thường. `express` có cả nghĩa động từ lẫn tính từ; không ghép ví dụ chỉ theo chữ. Nếu không xác định được nghĩa, để trống phần bổ sung thay vì tự đoán. Không dựa vào số dòng lỗi đã phát hiện để suy ra các dòng khác đều đúng.

### Giới hạn xử lý thẻ cũ

- `src/core/curated-content-qa.ts` chỉ lọc bản sao metadata khi đọc ở sổ từ và ôn tập. Nhận biết qua cờ cũ `is_essential_600` hoặc cặp đường dẫn âm thanh và hình ảnh đúng dạng bộ nhập cũ trên `audio.tflat.vn`. Cả 615 dòng của bản được kiểm tra đều có cặp này. Tên từ, chủ đề, tên sổ hoặc một URL đơn lẻ không đủ để quy nguồn. Đây không phải phép kiểm tra bản quyền.
- Với bản ghi nhận diện được, tạm ẩn họ từ, cụm từ, đồng nghĩa, ghi chú sử dụng, ví dụ TOEIC bổ sung và nhãn Essential. Bản nhập có cặp phương tiện cũ cũng ẩn diễn giải nhập kèm. Không chuyển URL hình/âm thanh bị giữ vào giao diện ôn tập; không thay bằng tài nguyên mới. Âm thanh cá nhân khác nguồn được giữ. Luồng phát âm mặc định của ứng dụng (TTS hoặc giọng trình duyệt) được quản lý riêng, **không** vì có bộ lọc này mà được coi là ngoại tuyến hay đã cấp phép.
- Không sửa từ, nghĩa, ngữ cảnh người học, lịch FSRS hoặc bất cứ dòng CSDL nào. Bản cũ không có dấu nguồn đủ rõ, dữ liệu chính trên thẻ và bản ghi đã được chỉnh thủ công vẫn cần đối chiếu riêng. Đây không phải thao tác xóa nội dung khỏi kho hay chứng nhận đủ điều kiện phát hành.
- Kiểm tra ngoại tuyến: `npm test -- --no-cache src/core/curated-content-qa.test.ts src/features/review/actions.test.ts`. Đó là lần kiểm tra lịch sử; xem thay đổi ở ứng viên bên dưới.

## Ứng viên P1.1: tách bốn bản HOLD khỏi cây nguồn

Đối chứng ở mốc `571ad445655ea04e43a4b94d91a3a6f11c6b6356`: 4 mã SHA-256 và số dòng khớp bảng trên. [Danh sách máy đọc](../scripts/curated-hold.json) dùng cho kiểm tra; không cần 4 JSON gốc trong cây mới. Không thay đổi hồ sơ quyền, công nhận giấy phép hay sửa lịch sử. Việc lưu bản riêng, xử lý các bản đã công khai và phê duyệt phát hành vẫn chờ chủ dự án.

- 102 cặp từ–nghĩa trong danh mục minh họa cũ khớp 104 dòng của bộ bị giữ. Loại danh mục ghép nghĩa này khỏi ứng viên, giữ 100 SVG cùng chú thích do dự án tạo; không khẳng định chủ quyền đối với từ đơn lẻ. Việc tái biên soạn và duyệt nghĩa mới là nhiệm vụ riêng.
- Ba câu ví dụ trùng nguyên văn ngoài tệp dữ liệu: một câu sở hữu cách ở bài luyện và hai bảng chú thích, một câu trong kiểm thử từ loại, một câu ngắn trong kiểm thử giao diện. Ứng viên thay bằng ba câu tự soạn và cập nhật vị trí tô sáng. Đây không phải xác nhận quyền cho toàn bộ học liệu ngữ pháp; các mục HOLD khác vẫn giữ nguyên.
- Không đưa dữ liệu nguồn, bằng chứng riêng, các bản vá có nội dung đã loại hoặc bản sao kho vào gói phát hành. Xem [quy trình tách kho và phê duyệt](CURATED_RELEASE.md).
