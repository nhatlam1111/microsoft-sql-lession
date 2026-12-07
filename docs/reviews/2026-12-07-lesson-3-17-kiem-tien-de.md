# Review độc lập bài 3.17 — kiểm tiền đề

## Phạm vi và phiên bản

- HEAD: `9d81ff1344bb9fd860162c3868d90b813e007f67`.
- SHA-256 MDX: `4BD48D633CD1D4E27611FBE4AE02C358B6F6E69B773E69184077604AA46F5055`.
- SHA-256 YAML: `26035426125E904BF032204B5148408B71D91D491357CB99EC9A3ABC57913F6F`.
- Lượt đầu chỉ đọc key đề YAML và bài với thân ba details ẩn; lập bảng này trước khi đọc đáp án. Reviewer được giao cấu hình gpt-6.1-terra/high, ngữ cảnh mới; không có bằng chứng độc lập xác minh model thực tế.

## Bảng tiền đề và cách tự làm trước khi xem đáp án

| Đề/câu tự kiểm | Cách tự làm từ đề; tiền đề và heading đã đọc | Đánh giá |
|---|---|---|
| 3-17-1 — Vị trí của mỗi mức thực lĩnh trong kỳ | Lọc kỳ 2026-09, bỏ danh sách mã; giữ từng dòng, tính hai hàm theo tiền tăng dần, đặt bí danh và sắp cuối theo tiền rồi mã. Nguồn: 3.17 **Cấu trúc mới trong bài**, **Đọc câu SQL qua các bước**, **Vận dụng trên cùng tình huống**, **Hay nhầm ở đâu**; 3.13 đoạn RANK đồng hạng. | Đủ tiền đề. |
| 3-17-2 — Hai ngưỡng P75 của kỳ tháng 8 | Đổi kỳ sang 2026-08, bỏ danh sách mã, dùng hai hàm phân vị trên cả tập qua lọc, đặt cột và sắp theo đề. Nguồn: 3.17 **Cấu trúc mới trong bài**, **Đọc câu SQL qua các bước**, **Vận dụng trên cùng tình huống**. | Đủ tiền đề. |
| 3-17-3 — Hai ngưỡng P75 theo phòng | Kết bảng theo mã, lọc kỳ và phòng hiện lưu IT/KT, chia cửa sổ theo mã phòng cho cả hai hàm, giữ chi tiết và sắp theo đề. Nguồn: 3.17 **Vận dụng trên cùng tình huống**, **Cấu trúc mới trong bài**; 3.15 **Cấu trúc mới trong bài** và câu SQL của tình huống. | Đủ tiền đề, có tham chiếu cụ thể đến bài trước. |
| Tự kiểm — Vì sao NV017 và NV039 cùng 0,75 và 1/3? | Hai mức bằng nhau, có ba trong bốn dòng không cao hơn và cùng hạng 2; áp dụng công thức cho tập bốn dòng. Nguồn: **Cấu trúc mới trong bài**, **Đọc câu SQL qua các bước**; 3.13 đoạn RANK. | Đủ tiền đề. |
| Tự kiểm — Ngưỡng P75 nào có sẵn trong bảng nguồn của mẫu? | Ngưỡng rời rạc 15.693.000 là một mức trong mẫu; ngưỡng liên tục 16.086.250 nằm giữa hai mức. Nguồn: **Cấu trúc mới trong bài**, **Hay nhầm ở đâu**. | Đủ tiền đề. |
| Tự kiểm — Vì sao hai ngưỡng lặp cạnh từng mã? | Hai phân vị dùng cùng bốn dòng sau lọc vì cửa sổ chung, mỗi dòng nhận kết quả của cùng tập. Nguồn: **Cấu trúc mới trong bài**, **Đọc câu SQL qua các bước**. | Đủ tiền đề. |

## Đối chiếu sau khi mở đáp án

Ba answer phù hợp cách làm đã ghi: đúng phạm vi kỳ hoặc phòng, phép tính, cột và thứ tự yêu cầu. Ba thân details giải thích thống nhất với bảng tiền đề. Đối chiếu tĩnh không chứng minh câu lệnh chạy được hay kết quả thật của dữ liệu.

## Finding

Không phát hiện lỗi có đủ căn cứ trong phạm vi source được giao; không có finding buộc sửa. Số tổng ở `WHERE` (`43`, `7`, `4`) là dữ liệu khai báo trong source, chưa có bằng chứng để khẳng định cả ba tổng đúng với database.

## Phần giữ được

- **Cấu trúc mới trong bài**, dòng 33–42: phân biệt tỷ lệ đếm các dòng không cao hơn với vị trí từ hạng; ví dụ đồng hạng được nối với bài 3.13. P75 được gắn với dãy tăng và được làm rõ bằng hai quy tắc cụ thể, bao gồm phép nội suy và ngưỡng lấy từ dữ liệu; không khẳng định cả hai ngưỡng nhất thiết trùng nhau.
- **Đọc câu SQL qua các bước**, dòng 46–125: thứ tự cấu trúc mới → SQL đầy đủ → minh họa → tóm tắt nguyên nhân → Result → trả lời đúng yêu cầu. Bốn giá trị mẫu tự nhất quán với các phép tính và bảng kết quả; nhận xét chỉ NV035 vượt cả hai ngưỡng được giới hạn trong mẫu.
- **WHERE**, dòng 81–92: source bảng soi chứa cả hai điều kiện kỳ/mã, ba dòng đúng cả hai và hai dòng bị loại vì các lý do khác nhau. Năm nhãn trong checks khớp năm dòng đầu của danh sách đầu vào source; NV035 được nêu là ngoài năm dòng xem trước, có trong đầu ra. Chưa kiểm bảng hiển thị thực tế.
- **Vận dụng trên cùng tình huống**, dòng 127–129: chỉ rõ khi mở rộng cả kỳ phải bỏ điều kiện mã; phân phòng dùng phòng hiện lưu và thay cửa sổ ở cả hai hàm. Đây là phần bắt buộc trên trang, nối được với kiến thức chia phòng ở bài 3.15.

## Giới hạn

Chỉ review source và đối chiếu tĩnh; không đọc report cũ, seed/secret; không chạy SQL/API, không kiểm HTML, tương tác UI, ảnh/GIF đã giải mã, tính đúng đắn số liệu live hay build thực tế. Build tương ứng với bản MDX được giao là thông tin trong gói giao, chưa tự xác minh. Không dùng kết quả review này để suy ra quyền push/deploy hoặc tình trạng phát hành.
