# Xử lý review chương Arcade Trung cấp 3-1

- Report gốc: [2026-12-03-arcade-chuong-3-1-review.md](2026-12-03-arcade-chuong-3-1-review.md), giữ nguyên.
- Reviewer: agent ngữ cảnh mới, cấu hình Claude Sonnet, effort high; chỉ đọc source tại commit `f22e931`. Không xác minh được model thực tế ngoài cấu hình.
- Bản sửa: commit sau `7601469` trên nhánh `feat/arcade-trung-cap`.

| # | Phát hiện | Xử lý | Căn cứ |
|---|---|---|---|
| 1 | `tien-do-tuyen-ke-toan`: chưa bài nào cho thấy `MIN`/`MAX` bọc `DATEDIFF`, hay `DATEDIFF` với `NULL` | Không làm theo | Reviewer cũng đề xuất giữ. Hàm tổng hợp bọc biểu thức và bỏ `NULL` đều ở 3.1; ghép hai ý là phần thách đố của bài Khó. Học viên thêm `WHERE NgayPhongVan IS NOT NULL` sẽ trượt unit test 1 ngay. |
| 2 | `quyet-toan-cong-tac-q3`: so sánh hai cột và `COALESCE` quanh `SUM` chưa có ví dụ | Không làm theo | `<` dạy ở 3.1; `SUM(CASE … ELSE 0 END)` đã dạy và qua hết hidden test, nên luôn có đường làm trong tiền đề. |
| 3 | `bao-hiem-con-hieu-luc`: phải ghép `IS NULL OR …` trong ngoặc | Không làm theo | Ghép 2.3 và 2.5 đúng yêu cầu phối ba kiến thức của bài Khó; đề nói điều kiện bằng lời. |
| 4 | "Không có … thì ghi 0" gồm cả phạm vi rỗng, khi đó đáp án ra `NULL` | Làm theo | Sửa chữ thành "Trong các laptop đó không có máy nào đang cấp…" và "Trong các đăng ký còn hiệu lực không có gói “Gia đình” nào…". Không thêm test phạm vi rỗng. |
| 5 | "Để trống" chưa nói rõ `NULL` hay chuỗi rỗng | Làm theo, mở rộng | Viết "để trống (NULL)" ở mọi đề có cụm này: `kiem-ke-laptop`, `phieu-danh-gia-lop`, `quyet-toan-cong-tac-q3`, `tien-do-tuyen-ke-toan` (hai cột), `bao-hiem-con-hieu-luc`. |
| 6a | Ba hidden test cùng kiểu `LIKE '…%'` thay `=` | Làm một phần | Giữ `kiem-ke-laptop` test 4 (loại “Laptop cũ” là dữ liệu thật hay gặp); bỏ test này ở `phieu-danh-gia-lop` và `tien-do-tuyen-ke-toan`, đánh số lại. Mỗi bài còn 3 hidden test, bài Khó còn ít nhất hai bẫy khác nhau. |
| 6b | `phieu-danh-gia-lop` test 4 bắt lỗi đề đã cấm bằng chữ | Không làm theo | Đó là cách kiểm học viên áp đúng điều kiện đề nêu; coi ô trống là 0 là hiểu nhầm thật về mẫu số của `AVG` mà 3.1 giảng. Chưa có bẫy thay thế công bằng hơn: bộ dữ liệu toàn `NULL` không có câu sai nào riêng. |
| 6c | `bao-hiem-con-hieu-luc` test 5 gộp hai bẫy | Làm theo | Bỏ dòng hết hạn đúng 01/11 khỏi test 5; thêm test 7 với `catches` dùng `NgayHetHan > '20261101'`, đối xứng với bẫy `NgayHieuLuc < '20261101'` ở test 4. |
| 7 | "Lấy hai chữ số" chưa nói làm tròn hay cắt | Làm theo | Viết "làm tròn đến hai chữ số sau dấu thập phân" ở `phieu-danh-gia-lop` và `bao-hiem-con-hieu-luc`, khớp cách bài 3.1 nói về `CAST`. |

## Mục "Chưa xác minh" của reviewer

- Kiểu trả về của `AVG` và các `expected` có phần lẻ: đã chạy `npm --prefix api run check:arcade -- 3-1` trên database `arcade` (transaction hoàn tác); mọi đáp án khớp `expected`, mọi `catches` qua hết unit test và trượt đúng hidden test.
- Không trùng 18 bài tập của bài 3.1–3.5: tác giả đối chiếu tên và đề các bài tập trong `src/content/exercises/3-1…3-5`; Arcade 3-1 không dùng đơn nghỉ, hồ sơ theo phòng/chức danh, hợp đồng hay kỳ lương.
- `npm test` chặn từ khóa cấm và kiểm schema: `tests/arcade-content.test.ts` đạt, gồm test tự kiểm của regex từ khóa.
- Hiển thị trên bản build: đã kiểm trên site chạy ở máy, xem `docs/verification/2026-12-03-arcade-trung-cap-dot-1.md`.

## Kiểm lại sau khi sửa

- `npm --prefix api run check:arcade -- 3-1 --write`, đọc lại `expected` của các test bị đổi (bảo hiểm test 5, test 7), rồi chạy lại không có `--write`: 6/6 đạt.
- `npm test`: 648/648 đạt. `npm run build` và `npm run check:dist`: đạt.
