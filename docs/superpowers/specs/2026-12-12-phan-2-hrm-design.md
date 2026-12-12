# Phần 2 • Truy vấn một bảng cho BA/PM dự án HRM

Ngày 12/12/2026 · Mốc khảo sát `e667e02` · Chờ duyệt thiết kế

## Mục tiêu và lựa chọn

Học viên biết Excel cơ bản và đã học phần 1. Sau phần 2, họ có thể nhận yêu cầu HR, xác định một dòng đại diện cho gì, chọn một bảng, viết SELECT và giải thích vì sao một hồ sơ được giữ, bị loại hoặc cần xác minh. Họ biết kiểm tra một phép tính trên từng dòng và phát hiện điều kiện lọc sai khi UAT.

Người làm khóa học đã chọn **B, 12 bài**. A giữ 10 bài và tiết kiệm thời lượng nhưng để chuyển kiểu ở phụ lục và gom nhiều mốc ngày vào một bài. B tách chuyển kiểu, tính toán và hai bài ngày tháng, lồng thực hành vào các bài. C thêm bài tổng hợp thứ 13 để đánh giá riêng nhưng kéo dài lộ trình. Các tình huống và tiêu chí dưới đây là đề xuất.

## Nhóm A • Lấy đúng danh sách

| Bài | Đầu ra và tình huống kiểm tra |
|---|---|
| 2.1 SELECT, AS | Chọn đúng cột, thứ tự và tiêu đề cho danh sách HR. Đổi tiêu đề kết quả vẫn giữ nguyên tên cột nguồn. |
| 2.2 WHERE | Tra một mã, trạng thái hoặc mốc ngày. Dự đoán một hồ sơ qua lọc và một hồ sơ bị loại. |
| 2.3 AND, OR, IN, BETWEEN, LIKE | Lấy người đang làm thuộc một trong hai phòng. Sửa điều kiện thiếu ngoặc làm lọt người đã nghỉ. |
| 2.4 ORDER BY, TOP | Lấy tối đa N người mới vào, dùng mã phân định khi trùng ngày. |
| 2.5 NULL, IS NULL, COALESCE | Phân biệt thiếu ngày nghỉ việc với thiếu email. Minh họa NULL, chuỗi rỗng và 0. Giữ nguyên ý nghĩa dữ liệu khi ghi nhãn. |
| 2.6 DISTINCT | Lấy mỗi cặp phòng và chức danh một lần. Giải thích vì sao thêm mã nhân viên làm thay đổi kết quả. |

## Nhóm B • Xử lý và tính toán trên từng dòng

| Bài | Đầu ra và tình huống kiểm tra |
|---|---|
| 2.7 Chuỗi và tiếng Việt | Giữ dấu, tìm tên theo yêu cầu, bỏ khoảng trắng đầu cuối và nhận ra email chỉ có khoảng trắng. Giữ mã gốc cạnh giá trị đã xử lý. |
| 2.8 Chuyển kiểu dữ liệu | Đọc CAST và CONVERT, dùng TRY_CONVERT với ngày văn bản theo định dạng đã chốt. Tách dữ liệu thiếu khỏi giá trị có chữ nhưng sai định dạng. Giữ mã có số 0 đầu ở dạng chuỗi. |
| 2.9 Tính toán, tỷ lệ và làm tròn | Từ từng dòng lương tháng 9/2026, tính chênh lệch công thực tế trừ công chuẩn và phần trăm công thực tế so với chuẩn. Luyện phép toán, ngoặc, chia thập phân, NULLIF và ROUND. |
| 2.10 Hàm ngày tháng | Dùng DATEADD, DATEDIFF, MONTH và EOMONTH. Xác định ngày đầu tháng và đầu tháng kế tiếp, lọc từ đầu kỳ đến trước đầu kỳ sau. Giải thích vì sao số lần qua mốc năm có thể khác số năm tròn. |
| 2.11 Mốc thời gian trong HR | Lọc hợp đồng sắp hết hạn theo ngày chốt, tìm sinh nhật theo tháng và kiểm tra đủ thâm niên bằng ngày kỷ niệm. Mỗi yêu cầu dùng riêng một bảng. Thử ngay trước, đúng và sau mốc. |
| 2.12 CASE WHEN | Gắn nhãn theo thứ tự điều kiện và giải thích ELSE. Kết thúc bằng bài thực hành một bảng bên dưới. |

Giữ nội dung còn phù hợp của 2.1–2.7. Khi giảm phần hàm lồng nhau ở 2.7, kiểm lại tiền đề của từng đề cũ. Tách 2.8 cũ thành 2.10–2.11 và chuyển 2.9 cũ sang 2.12. Chỉ dạy cấu trúc mới ở bài đầu tiên cần dùng. Phụ lục 2–6 dành cho tra cứu sâu.

## Tình huống kiểm chứng

- 2.7–2.8 dùng ví dụ SELECT với giá trị giả lập khi bảng gốc không có dữ liệu bẩn. Với ngày dạng ngày/tháng/năm, thử 03/04/2026, 31/02/2026, NULL và chuỗi trắng. Chuẩn hóa đầu vào trống trước khi chuyển kiểu, giữ cột nguồn để phân biệt nguyên nhân. Nếu dùng NULLIF ở đây, giảng tác dụng ngay tại 2.8 rồi vận dụng lại ở 2.9. Không yêu cầu CASE trước 2.12.
- 2.9 lấy 20 ngày chuẩn theo hồ sơ công ty cho riêng tháng 9, ghi rõ đó là tham số nghiệp vụ cho ví dụ. Với 19 ngày, chênh lệch là −1 và tỷ lệ là 95%. Ví dụ riêng với chuẩn bằng 0 phải trả NULL, còn 0 ngày thực tế trên 20 ngày chuẩn là 0%. Chênh lệch với chuẩn chưa đủ để kết luận sai lương.
- 2.12 giao yêu cầu không gợi ý cú pháp. Tại 21/10/2026, HR cần danh sách hợp đồng đã bắt đầu, kèm mã hợp đồng, mã nhân viên, ngày kết thúc và nhãn để rà soát. Ưu tiên ngày kết thúc trước ngày bắt đầu, sau đó xét ngày kết thúc trống, đã hết hạn, hết hạn từ ngày chốt đến hết 30 ngày sau và còn lại. Ngày kết thúc là ngày hiệu lực cuối. Sắp theo mã nhân viên rồi mã hợp đồng. Giữ mọi hợp đồng đủ điều kiện. Học viên giải thích một ca biên và sửa một câu đặt nhánh hết hạn trước nhánh ngày sai. Chấm kết quả truy vấn theo cơ chế sẵn có, phần giải thích có tự kiểm. Không tạo bài 2.13.

## Liên kết và nghiệm thu

- Phần 3 chịu trách nhiệm đếm và tổng hợp nhóm, nối bảng, chọn hợp đồng tại ngày chốt, kiểm chồng lấn và xác định mẫu số KPI. Cập nhật tham chiếu theo nội dung thực tế, gồm 3.1 dùng CASE và các bài dùng EOMONTH. Thiết kế này độc lập với việc duyệt bản phần 3. Nếu cả hai được triển khai, bài tỷ lệ nhân sự vận dụng lại phép chia ở 2.9.
- Rà mục lục, tiền đề, liên kết từ phần 1 đến phụ lục, slug, YAML, mã đề, tài nguyên, test và lịch sử di chuyển bài. Không gán tiến độ, bài giải hay nháp cũ cho hai bài mới chỉ vì trùng số. Giữ đề tương đương theo đúng nội dung. Với bài ngày tách đôi, chỉ công nhận phần đã hoàn thành có thể xác định được.
- Kiểm từng đề có đủ tiền đề trong phần bắt buộc. Người biên soạn chọn ví dụ, thời lượng và mã hồ sơ sau khi đối chiếu dữ liệu. Tách ví dụ giả lập với kết quả thật. Không cần thêm bảng, nhập Excel thật hay đổi database chung.
- Khi triển khai, áp dụng docs/bien-soan.md và docs/quy-uoc.md mục 4–5. Kiểm riêng source, build, HTML, UI, SQL, dữ liệu và hồi quy liên kết, nháp, tiến độ. Review độc lập các bài mới hoặc sửa đáng kể và review tích hợp theo tác động. Chưa chạy các kiểm tra triển khai ở bước thiết kế. Không push hay deploy.
