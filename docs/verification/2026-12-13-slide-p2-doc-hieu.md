# Hồ sơ lượt: slide Phần 2 dạy cấu trúc hàm và đề đọc hiểu SQL

Ngày 13/12/2026. Nhánh `claude/slide-phan-2` trong worktree `E:/Projects/SQL-Lession-wt/slide-phan-2`, tách từ main `e2af289`. Chưa push.

- Thiết kế đã duyệt: [spec](../superpowers/specs/2026-12-13-slide-phan-2-doc-hieu-design.md). Kế hoạch: [plan](../superpowers/plans/2026-12-13-slide-phan-2-doc-hieu.md).
- Report gốc: [review nội dung](../reviews/2026-12-13-slide-p2-doc-hieu.md). Review tích hợp bị dừng trước khi ghi report (xem mục Review và xử lý).

## Phạm vi và mục tiêu

Người làm khóa học muốn học viên đọc hiểu câu SQL sau buổi tổng hợp Phần 2. Bộ `co-ban.mdx` giữ 24 slide, ID và alias cũ. Thay đổi gồm:

- Slide cấu trúc của bài 2.5 và 2.7–2.12 dạy cú pháp hàm (thẻ `syntax` của `SqlFlow`) thay cho câu SELECT–FROM–WHERE đầy đủ.
- 17 tình huống thực hành hiện câu SQL ngay ở trạng thái đề, hỏi "câu này trả gì" trên bảng trích; đáp án và GIF mở theo bước.
- Sơ đồ ví dụ 2.5, 2.8, 2.10, 2.11 dùng giá trị khác của bài nguồn để không lộ đáp án đề kế tiếp.

Không đổi: thời lượng (2 phút mỗi slide), GIF, bài 2.1–2.12, bộ `lam-quen`, database.

## Quyết định trong lúc làm

Ghi đủ trong sổ tiến độ của lượt; tóm tắt các quyết định ảnh hưởng nội dung:

1. Thẻ 2.8 bỏ dòng `CAST` cho vừa khung; sơ đồ 2.8 vẫn có ví dụ `CAST`. Câu SQL của đề 2.8 không dùng `CAST`.
2. Tham số thứ hai của `TRY_CONVERT` ghi `giá_trị_nguồn` theo bài 2.8.
3. Câu SQL trên đề là câu của bài nguồn, chỉ xuống dòng khác để không gãy giữa biểu thức. Test `shows each lesson query on the practice slide, only re-wrapped` giữ điều này (đã thử đổi `ASC` thành `DESC`: test báo lỗi).
4. Bỏ đoạn giải thích (slot) ở 15 `QueryFigure`; dòng đáp án nêu lý do. Đáp án mở thì ẩn câu hỏi, giữ câu SQL và đáp án.
5. Đề WITH TIES chỉ trích 6 trong 8 dòng của GIF (bỏ NV020 đã nghỉ và NV029 vào làm sớm hơn) vì 8 dòng cộng giả định không vừa khung. Tình huống TOP ngay trước vẫn có NV020 để luyện WHERE.
6. Bố cục đề: cột SQL rộng theo dòng dài nhất (tối đa 600px, tối thiểu 380px), code 18px; ô bảng trích đệm 5px, chữ giữ 25px. Thẻ cấu trúc hàm code 19px.

## Đối chiếu bảng trích với GIF

Khung đầu của các GIF chương 2 là `from.png` (kế hoạch ghi nhầm `step-1.png`). Bảng trích lấy đúng các dòng ở khung đầu; đáp án khớp `manifest.json`.

| Tình huống | Scene | Dòng trích | Đáp án khớp manifest |
|---|---|---|---|
| 2.1 | 2-1-select | NV001, NV002, NV003, NV033 | 3 cột, 48 hồ sơ |
| 2.2 | 2-2-where | NV001, NV002, NV003, NV020 | NV020 còn, 14 hồ sơ |
| 2.3 IN | 2-3-conditions | NV002, NV003, NV030, NV043 | NV003, NV043; 2 hồ sơ |
| 2.3 NOT IN | 2-3-exclusion | NV001, NV003, NV030, NV043 | NV030 |
| 2.4 TOP | 2-4-order-top | 7 dòng của `from.png` | NV044 thứ 5, NV040 thứ 6 |
| 2.4 WITH TIES | 2-4-top-with-ties | 6/8 dòng (quyết định 5) | 6 dòng theo giả định |
| 2.5 COALESCE | 2-5-null | NV008, NV033, NV044, NV045 | NV044 nhận nhãn, 8 hồ sơ |
| 2.5 OR IS NULL | 2-5-exclusion-null | NV033, NV041, NV044, NV045 | NV041, NV044; 9 dòng |
| 2.6 | 2-6-distinct | NV001, NV002, NV003, NV004, NV013 | 19 cặp |
| 2.7 | 2-7-strings | NV003, NV007, NV011 | 011 - LÝ MINH KHOA, 12 |
| 2.8 | 2-8-convert | 001–004 | 002–004 ra NULL |
| 2.9 | 2-9-ratio | NV003, NV001, NV002, NV004, NV005 | 95, 100, 90 |
| 2.10 | 2-10-month | 5 hợp đồng của `from.png` | 13/11 rồi 14/11 |
| 2.11 | 2-8-dates | 6 hợp đồng của `from.png` | 10, 23, 24 ngày |
| 2.12 | 2-9-case | NV003, NV020, NV045, NV025 | NV003, NV025, NV045; NV020 loại |

Tiền đề 2.4 kiểm trên database bằng một câu `SELECT` (không ghi): các hồ sơ có `NgayVaoLam >= 2025-03-01` là NV048, NV047, NV046, NV045, NV044, NV040, NV029, đều đang làm. Caption "có mọi người vào làm từ 05/05/2025" đúng.

## Bằng chứng

| Nội dung đã kiểm | Lệnh và kết quả | Phiên bản | Giới hạn |
|---|---|---|---|
| Test | `npm test`: 81 file, 772 test đạt | HEAD `efb3a4c` | Cần `api/node_modules` (junction tới thư mục chính) cho test arcade |
| Kiểu | `npm run check`: 0 errors, 0 warnings, 9 hints | `efb3a4c` | Lần đầu báo 5 lỗi ở script arcade khi thiếu `api/node_modules`, hết sau khi liên kết |
| Build | `npm run build`: 232 trang | `efb3a4c` | |
| Link | `npm run check:dist`: OK, 333 trang, 5586 link | `efb3a4c` | |
| Vừa khung | `node scripts/check-presentation-fit.mts`: 46 trạng thái vừa 1280×720; bản không JS 12/12 đạt | `efb3a4c`, dev server cổng 4325 | Đo bằng Chrome headless; lần chạy đầu bắt được 5 slide tràn đã sửa |
| Tương tác | Trang người giảng, slide `nhan` khi mở lời giải: dừng/phát, phóng to, "SQL từng bước" hoạt động, vẫn vừa khung | Dev server | Chưa thử đồng bộ hai cửa sổ thật (khung trình duyệt của app chặn mở cửa sổ mới) |

SHA-256 (16 ký tự đầu) tại `efb3a4c`: `co-ban.mdx` b4c55e620a5f5c0b; `SqlCode.astro` d91b1cc502f57b3c; `SqlFlow.astro` 537278488a232dd4; `QueryFigure.astro` 63a02f9cbb7b3a3d; `FunctionDiagram.astro` 1a7f641f807ef4ad; `Practice.astro` 28adf9d036f3c7ff; `check-presentation-fit.mts` fd2c151f8a809c65; HTML lớp add22e2473fb13a3; HTML người giảng 307943cca03d064b. Sửa source hoặc component sau mốc này thì phải chạy lại bộ kiểm và script vừa khung.

## Review và xử lý

Hai reviewer ngữ cảnh mới, cấu hình Sonnet effort high; công cụ không xác nhận model thực tế.

- **Review nội dung:** đã xong. Kết luận: 17 đáp án đúng với câu SQL, bảng trích và GIF; thẻ cấu trúc hàm đúng cú pháp và khớp bài nguồn. Có 1 finding cần sửa (F1: không slide nào định nghĩa WITH TIES), 5 finding nên sửa (F2–F6), 3 finding về ghi chú người giảng (F7–F9) và vài mục biên tập nhỏ.
- **Review tích hợp:** dừng giữa chừng, chưa có report.
- **Xử lý:** ngày 13/12/2026 người làm khóa học quyết định bỏ phần review, commit và mở PR ngay. Chưa sửa finding nào; danh sách nằm nguyên trong report gốc.

## Bàn giao

- Đã xong: Task 1–6 của plan, bộ kiểm phát hành, review nội dung.
- Còn mở: F1–F9 và các mục biên tập nhỏ của review nội dung; review tích hợp; thử đồng bộ hai cửa sổ thật.
- Bước tiếp theo, nếu người làm khóa học muốn: sửa F1 (thêm định nghĩa WITH TIES) trước tiên, chạy lại test và `check-presentation-fit`.
