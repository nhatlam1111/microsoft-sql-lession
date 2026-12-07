# Review tích hợp GIF đợt 2 — 2.4–2.6

Phạm vi: base `9d81ff1` và source/tài nguyên chưa commit được giao; tập trung quan hệ giữa dữ liệu bước, bộ dựng chung và hình. Đây không phải review lại toàn bộ nội dung hay bài tập từng bài. Reviewer được giao cấu hình `gpt-6.1-terra`, effort `high`, ngữ cảnh mới; không có bằng chứng độc lập về model thực tế từ công cụ.

## Finding

**P2 — Manifest không khóa các lệnh dựng đầu vào.** Tại `scripts/animations/render-table-flow.mts:26`, danh sách `sources` chứa bộ dựng chung nhưng không chứa `render-order-top.mts`, `render-null.mts` hoặc `render-distinct.mts`. Ba file này quyết định bài và unit truyền vào bộ dựng; file chung còn cho phép truyền builder và phụ thuộc tùy chọn. `readAnimation` chỉ băm các đường dẫn được ghi trong manifest, nên thay lệnh dựng có thể thay sản phẩm ở lần dựng sau mà tài nguyên đang có vẫn được coi là chưa lỗi thời. Điều này làm yếu cam kết ở §2.6a rằng nguồn dựng được khóa và thay đầu vào phải báo dựng lại. Đề xuất đưa đúng file lệnh dựng tương ứng vào `sources` rồi xuất lại manifest và tài nguyên phụ thuộc; kiểm trường hợp thay entrypoint làm kiểm tài nguyên báo lỗi thời.

## Những gì tự kiểm

- **Source:** đọc kịch bản, bộ dựng chung, lớp hiển thị, test cảnh và manifest. 2.4 dựng giả định NV040 cùng ngày NV044, đổi thứ tự theo `MaNV ASC`, sau đó khôi phục bảng ngày thật trước `TOP`. 2.5 tính kết quả trên từng hàng trước khi thu cột; 2.6 giữ danh tính hai bản sao và xét đủ hai ô. Đây là đối chiếu source, không phải chạy test.
- **Ảnh đã giải mã:** xem ba ảnh ghép 720 px được giao. Trong các khung được cung cấp, 2.4 trở lại NV044 `2025-08-04` thứ năm và NV040 `2025-05-05` thứ sáu trước TOP; 2.5 giữ `(chưa có)` ở NV044 và email ở NV008 trước phép thu cột; 2.6 bỏ một bản KD/CV, giữ KD/CVC và hiện trích 4/19. Các nhãn giả định, phạm vi trích và kết quả chính đọc được. Ảnh ghép không thay cho tự xem toàn bộ vòng GIF hoặc kiểm từng khung chuyển động.
- **HTML/UI:** chưa tự kiểm HTML build hay tương tác. Không mở browser theo phạm vi giao.
- **SQL live:** không chạy SQL/API. Các số 45/48, 8/48, 19 cặp và giá trị nguồn chỉ được đối chiếu nội bộ giữa source và ảnh; chưa tự xác minh database.

## Bằng chứng tác giả và giới hạn

Hồ sơ `docs/verification/2026-12-04-gif-dot-2.md` báo đã chạy kiểm cảnh, test, build, check:dist và UI; dùng lại SQL đọc ngày 16/11 sau khi đối chiếu. Những kết quả này là báo cáo của tác giả, không phải kiểm tự thực hiện ở lượt review này. Hồ sơ cũng ghi vùng bài toàn trang bị co ở 390 px; chưa tự xác định mức ảnh hưởng hay nguyên nhân. Không suy kết luận phát hành, quyền push hoặc trạng thái Ready từ hồ sơ đó.

Các đề và tiền đề từng đề không nằm trong phạm vi review tích hợp bộ dựng được giao; chưa đánh giá chúng ở lượt này. Chưa tự so hash ảnh/HTML hay xác minh ảnh ghép đúng phiên bản GIF hiện tại. Source dùng chung hoặc tài nguyên thay sau lượt này cần được kiểm lại theo phụ thuộc.
