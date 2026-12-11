# Review độc lập: chương 2 — lọc và đồng hạng

Phạm vi: source bài 2.3–2.5, thay đổi bài 2.8, đề và đáp án YAML 2.3, 2.5, 2.8, 2.9; đối chiếu diff với `24f85a2860465b599255ab4750ca31186d26beeb` và kịch bản minh họa mới. Vai trò: người học chỉ có tiền đề khóa học. Công cụ không xác nhận model/effort thực tế của reviewer.

## Finding theo tác động

1. **Ghi nhớ 2.4 có thể dạy sai cách giới hạn số dòng.** `src/content/lessons/2-4-sap-xep-va-top.mdx:306`: hàng “Nếu cần giới hạn đúng số dòng khi trùng ngày” chỉ ghi `ORDER BY NgayVaoLam DESC, MaNV ASC`. `ORDER BY` chỉ sắp thứ tự, tự nó không giới hạn số dòng; ngay cả khi thêm `TOP (5)`, kết quả chỉ có tối đa năm dòng nếu đầu vào ít hơn năm. Người ôn riêng bảng ghi nhớ có thể bỏ `TOP` hoặc hiểu sai điều kiện bảo đảm đủ năm. **Đề xuất:** nêu cả `TOP (5)` lẫn thứ tự hai tiêu chí và đổi “đúng số dòng” thành “tối đa năm dòng, phân thứ tự khi trùng ngày”. Phần giảng chính ở dòng 49–51 đã giải thích đúng.

## Tiền đề từng đề

| Đề | Cách suy ra từ kiến thức đã học |
|---|---|
| 2-3-1 | 2.3: nhóm `OR`/`IN`, nối trạng thái bằng `AND`. |
| 2-3-2 | 2.3: `IN` và `BETWEEN` gồm hai đầu; 2.1 chọn cột. |
| 2-3-3, 2-3-4 | 2.3: `LIKE`, `%`, `_` và tiền tố `N`; bài nói rõ so chuỗi, không tách từ. |
| 2-3-5 | 2.3: `NOT IN` loại hai mã, kết hợp trạng thái bằng `AND`; bài nêu `MaPB` có giá trị trong bộ mẫu. |
| 2-5-1, 2-5-2 | 2.5: `IS NOT NULL`; kết hợp điều kiện phòng từ 2.3. |
| 2-5-3 | 2.5: `COALESCE` giữ giá trị có sẵn, thay `NULL` bằng nhãn Unicode. |
| 2-5-4 | 2.5 dòng 179–184: so khác kết hợp `OR ... IS NULL`, giữ nguyên cột ở `SELECT`. |
| 2-8-1 | 2.8: `DATEADD`, `MONTH`, ngày chốt cố định. |
| 2-8-2 | 2.8 dòng 186: ngày vào làm không sau ngày chốt và mốc cộng một năm lớn hơn ngày chốt; chọn mốc trong `SELECT`, sắp hai tiêu chí theo 2.4. |
| 2-8-3 | 2.8: `EOMONTH`, điều kiện biên và `DATEDIFF(day, ...)`. |
| 2-9-1 | 2.9: `CASE`, `WHEN`/`ELSE`, mốc `DATEADD` và tính cả ngày kỷ niệm; lọc và sắp như các bài trước. |
| 2-9-2 | 2.9: thứ tự các nhánh từ mốc ba năm xuống một năm; đề nói rõ phạm vi và cách tính. |
| 2-9-3 | 2.9 dòng 213: một nhánh kiểm mốc, bỏ `ELSE` thì nhãn còn lại là `NULL` mà dòng vẫn được giữ. |

Năm đề mới hoặc đổi lời được tự suy ra từ prompt trước khi xem đáp án; đối chiếu sau đó cho thấy đáp án theo cùng các điều kiện cần, không thấy thiếu tiền đề. Đây là kiểm logic trên source, không chứng minh bộ chấm chấp nhận mọi cách viết tương đương.

## Phần giữ được và giới hạn

- Bài 2.3 giải thích `<>`, `NOT IN`, giữ khoảng ngày của tình huống; phân biệt phạm vi bộ mẫu và dẫn sang bài `NULL`. Bài 2.5 cho thấy vì sao phải thêm `IS NULL`, đặt ngoặc đúng với điều kiện phòng, và chỉ ra hệ quả của `NULL` trong danh sách `NOT IN`.
- Bài 2.4 giải thích đồng hạng theo toàn bộ `ORDER BY`, minh họa rõ dữ liệu NV040 giả lập và phân biệt kết quả chạy trên dữ liệu thật. Bài 2.8 phân biệt đổi chuỗi thành ngày với tạo ngày từ từng thành phần và đưa liên kết đọc thêm.
- Các kịch bản nguồn giữ ví dụ cũ và bổ sung luồng riêng sát SQL; có số tổng, phạm vi trích và chú thích giả lập. Tôi không tự xác minh dữ liệu live hoặc chạy SQL theo phạm vi được giao, cũng không chạy browser/tương tác, kiểm phát GIF, từng khung hình, khả năng đọc trên màn hẹp, tính sẵn có liên kết hoặc kiểm build HTML đầy đủ. Vì vậy không kết luận các kiểm đó đã đạt; số liệu chỉ được đối chiếu nội bộ từ source và kịch bản.
