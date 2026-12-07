# Thiết kế cảnh JOIN chuyển sang một bảng

Người học cần theo được một dòng ở bảng sau `JOIN` về các ô nguồn và thấy `WHERE` xét chính các dòng vừa tạo. Dùng bài [3.5 · LEFT JOIN](../../../src/content/lessons/3-5-left-join.mdx) làm mẫu xem thử riêng, dựa trên SQL và dữ liệu bước trong bài. Việc áp dụng vào GIF trên site và đồng bộ quy ước dùng chung thực hiện sau khi mẫu được duyệt.

## Cách chuyển đã chọn

- **Chuyển các cặp khớp trước, rồi thêm dòng thiếu cặp trong một nhịp riêng.** Nhịp riêng cho thấy `LEFT JOIN` vẫn giữ hồ sơ bên trái và phần hợp đồng nhận `NULL`. Cách này dài hơn một nhịp và phù hợp với mục tiêu bài 3.5.
- **Chuyển cả hai loại dòng cùng lúc.** Bảng kết xuất hiện nhanh hơn. Người xem phải theo dõi đồng thời đường đi của các cặp khớp và sự xuất hiện của `NULL`.

## Diễn biến mẫu 3.5

1. **Nguồn.** Hiện riêng `NhanVien AS nv` và `HopDong AS hd`, có cột `MaNV` ở cả hai bảng. Trích ba hồ sơ `NV021`, `NV047`, `NV048` và ba hợp đồng của `NV021`. Ghi phạm vi trích.
2. **Đối chiếu ON.** Làm nổi `hd.MaNV = nv.MaNV`. Tô xanh dòng nhân viên `NV021` và ba dòng hợp đồng khớp. Hiện quan hệ từ một hồ sơ sang ba hợp đồng để mỗi cặp có thể lần được theo `MaHD`. Hai hồ sơ thiếu cặp giữ màu trung tính.
3. **Kết bảng.** Cho các ô tham gia di chuyển từ hai bảng nguồn về chung một bảng, mỗi cặp tạo một dòng. Ba dòng `NV021` mang ba mã hợp đồng tương ứng. Trong nhịp riêng kế tiếp, cho `NV047` và `NV048` vào chính bảng đang hình thành và hiện `NULL` ở `MaHD` khi mỗi dòng tới vị trí. Giữ đủ thời gian đọc năm dòng trích sau `LEFT JOIN`.
4. **Lọc trên bảng đã kết.** Bỏ dấu của `ON` và chuyển điểm nhấn SQL sang `WHERE hd.MaHD IS NULL`. Tô xanh hai dòng có `MaHD` là `NULL`, gạch ba dòng có hợp đồng, rồi làm mờ và thu các dòng bị loại để hai dòng đạt dồn lên. `SELECT` thu cột `MaHD` trên cùng bảng. `ORDER BY` xếp `NV047` trước `NV048`. Các thao tác từ `WHERE` theo [quy ước §2.6a](../../quy-uoc.md#26a-ảnh-động-và-hình-tĩnh-theo-bước-thí-điểm-bài-21).

Với `INNER JOIN`, bảng chỉ nhận các cặp khớp. Với nhiều `JOIN`, kết quả của từng lần kết được dùng làm đầu vào cho lần kết tiếp theo cùng bảng mới, rồi bảng cuối đi vào `WHERE` nếu câu có lọc. Chi tiết đường đi và thời gian giữ của từng cảnh sẽ được chọn khi dựng để các cặp và trạng thái `NULL` đọc được ở 720 px.

Kiểm bản xem thử ở trước, giữa và sau chuyển động. Khung giữa phải thấy các ô đang đi về cùng bảng, ô `NULL` xuất hiện trong nhịp riêng và các dòng đạt dồn lên ngay khi dòng trượt bị thu. Đối chiếu từng mã hợp đồng và hai dòng kết quả với dữ liệu bước trong MDX.
