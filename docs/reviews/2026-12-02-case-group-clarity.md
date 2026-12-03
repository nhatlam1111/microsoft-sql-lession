# Review source: cách lần CASE và GROUP BY — 02/12/2026

Phạm vi: hai bài 3.1, 3.3, YAML tương ứng và source kịch bản ảnh được giao; đọc thêm bài 3.2 để kiểm tiền đề nhóm theo cặp. Review độc lập theo góc nhìn người học biết Excel cơ bản. Cấu hình được giao: `gpt-6.1-terra`, effort `high`, ngữ cảnh mới; không có bằng chứng riêng xác minh model thực tế. Đọc đề YAML đã loại `answer`, tự xác định cách giải từng đề rồi mới đối chiếu đáp án. Không chép đáp án trong report.

## Bài 3.1 — COUNT, SUM, AVG và CASE

Không phát hiện lỗi source có căn cứ trong phạm vi đã kiểm. Bảng chín đơn cho thấy từng giá trị đưa vào cả hai phép tổng hợp; điều kiện đạt và không đạt, lý do `COUNT` bỏ `NULL` nhưng đếm `0`, và phép cộng đủ chín đóng góp được nối tới kết quả 5 đơn và 12 ngày. Câu chữ phân biệt phạm vi chung `WHERE` với phần chọn riêng của `CASE`, kể cả khi không còn dòng. Bốn câu tự kiểm có tiền đề ở phần bắt buộc; câu 2, NULL, 0 là minh họa, không gán vào cột mẫu NOT NULL.

| Đề | Cách giải tự xác định và tiền đề |
|---|---|
| 3-1-1 | Lọc trạng thái, đếm dòng và giá trị email khác NULL; bài 3.1 giải thích hai cách đếm, chuỗi rỗng và phạm vi chung. |
| 3-1-2 | Lọc trạng thái và hai cận ngày, tính năm hàm; cấu trúc và cách giữ AVG gốc có trong bài 3.1. |
| 3-1-3 | Lọc hai cận ngày rồi tính năm hàm không nhóm; bài 3.1 nêu kết quả khi phạm vi rỗng. |
| 3-1-4 | Đếm hai CASE theo trạng thái trên mọi dòng cùng COUNT dòng; bài 3.1 dạy CASE trong COUNT và điều kiện bằng cho trạng thái. |
| 3-1-5 | Lọc hai kỳ bằng IN, đếm dòng và SUM CASE theo ngưỡng; bài 3.1 dạy phạm vi chung, IN, SUM CASE và ELSE 0. |
| 3-1-6 | Lọc ba mã bằng IN, đếm CASE theo IS NULL/IS NOT NULL và đếm dòng; bài 3.1 nhắc điều kiện NULL, cách đếm và chuỗi rỗng. |

Các cách giải trên tương thích đáp án sau khi đối chiếu bằng source; chưa chạy SQL hoặc kiểm dữ liệu thực tế.

## Bài 3.3 — HAVING

Không phát hiện lỗi source có căn cứ trong phạm vi đã kiểm. Kịch bản nhóm trích bốn hồ sơ KD/IT bên trái, có dấu chỉ các hồ sơ còn lại; bảng bên phải có đủ sáu nhóm, tổng 45 hồ sơ trước HAVING. KD 13 qua ngưỡng, IT 10 bị loại; bốn nhóm còn lại cũng dưới ngưỡng. Lời giảng phân biệt bảng trích với toàn bộ nhóm, lọc nhóm với xóa dữ liệu nguồn, và thứ tự logic với thực thi vật lý. Ba câu tự kiểm có tiền đề trong phần bắt buộc và bước GROUP BY/HAVING.

| Đề | Cách giải tự xác định và tiền đề |
|---|---|
| 3-3-1 | Lọc trạng thái, nhóm phòng, kết hợp hai điều kiện đếm trong HAVING, sắp theo số đếm rồi mã; bài 3.3 dạy hai cận và AND, câu chính dạy sắp. |
| 3-3-2 | Lọc trạng thái và ngày, nhóm loại nghỉ, chọn đếm và tổng, lọc theo SUM rồi sắp; bài 3.1 dạy phạm vi và SUM, bài 3.2 nhiều chỉ tiêu, bài 3.3 chuyển ngưỡng sang tổng. |
| 3-3-3 | Lọc trạng thái, nhóm theo cặp phòng/chức danh, lọc số đếm từ 3, sắp hai mã; bài 3.2 dạy nhóm theo cặp và bài 3.3 giải thích độ chi tiết của cặp. |

Các cách giải trên tương thích đáp án sau khi đối chiếu bằng source; chưa chạy SQL hoặc kiểm dữ liệu thực tế.

## Phiên bản và giới hạn

SHA-256 tại lúc đọc: bài 3.1 `9B6C13C9459D686B8177A1638C06B1EB166DD71B6D554FC4D5D11FBC8BD1BB92`; YAML 3.1 `74C47B64645B3B1C752DEDDD3BA7E0973A79AAF2F30B9F9FDF214D6CF3611738`; script 3.1 `DAE7F84B857508776582A0069DE17EC749F2DAF2D208AC1C9CFA870478A7CCAE`. Bài 3.3 `FCCE9C40733109D9CF1712917BBF4E7ACE918315E8E2D86B781F286B3BB4656A`; YAML 3.3 `86864914EBD2802821F1DFC965FBC3834FB9A1E14E1FD7AEFC4EAD988E227A0F`; script 3.3 `BEC4EE4685016B6EBA731F4E6E2B9739ABFC5CDF46AE2889AE2026A4F80EB228`. Bốn source bài/script có diff chưa commit; hai YAML không có diff tại lúc kiểm.

Chỉ kiểm source và logic nội dung; chưa xem ảnh xuất, HTML, UI, build, SQL live, schema hay dữ liệu live. Không dùng kết quả này thay các kiểm đó; không kết luận tài nguyên ảnh đã đồng bộ hoặc dễ đọc trên màn hình thực tế.
