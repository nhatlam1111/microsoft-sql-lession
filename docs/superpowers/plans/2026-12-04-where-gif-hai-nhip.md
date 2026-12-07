# Kế hoạch đồng bộ hai nhịp WHERE trong GIF

**Mục tiêu** — Tô xanh tất cả dòng đạt và gạch ngang tất cả dòng trượt trên bảng nguồn. Giữ khung để đọc điều kiện, rồi chuyển nguyên các dòng đạt cùng lúc. Lấy dữ liệu và phạm vi trích từ `query` và `steps` của từng bài. [Quy ước §2.6a](../../quy-uoc.md#26a-ảnh-động-và-hình-tĩnh-theo-bước-thí-điểm-bài-21)

## Kiểm kê

| Phạm vi | Cách xử lý |
|---|---|
| 2.2, 2.3, 2.4 | Thay cảnh xét và chuyển từng dòng trong ba scene riêng. Trong 2.3 trực quan hóa cả hai vế của `AND` trên từng dòng và nêu hai dạng trượt. |
| 2.5, 2.7, 2.8, 2.9 | Áp dụng hai nhịp trong bộ dựng chung để giữ cả cột đầu vào và các dòng trích đã xét. |
| 3.5 | Dùng hai nhịp trên các cặp sau `LEFT JOIN`; hai dòng `MaHD NULL` cùng qua và mang đủ cột sang `SELECT`. |
| 3.1–3.3 | Đã có hai nhịp. Dựng lại khi cập nhật helper `batchWhere` để xử lý đúng cặp có mã nhân viên lặp trong 3.5. |
| 2.6 | Có `DISTINCT`; xuất lại do phụ thuộc bộ dựng chung. |
| 2.1, 3.4, 3.6 | Câu SQL minh họa dùng các thao tác khác, nằm ngoài đợt dựng. |

## Triển khai

- [x] Viết kiểm Chrome ở đầu nhịp, giữa nhịp chuyển và khi tới đích cho 2.2–2.4. Đổi `where-scene.html`, `conditions-scene.html`, `order-top-story.mts` và `order-top-scene.html` để mọi dòng đạt dùng chung tiến độ. Giữ `NV020` ở 2.2, loại `NV020` ở 2.4, và giữ `NV003`/`NV043` ở 2.3. Cập nhật mốc ảnh tĩnh ở `render-where.mts` và `render-conditions.mts`.
- [x] Viết kiểm nhóm chuyển từ các thao tác hàng sẵn có của `storyboard.mts`. Đổi `render-flow.mts` để vẽ toàn bộ quyết định ở khung đầu và vẽ các dòng đạt trong cùng nhịp ở khung sau. Giữ các nhóm `SELECT`, `DISTINCT`, `ORDER BY` và dữ liệu từng phép tính. Xuất 2.5–2.9 bằng các lệnh tương ứng trong README.
- [x] Viết kiểm 3.5 có hai cảnh ở bước `WHERE` và kiểm helper trên mẫu hai dòng có cùng khóa nhưng `MaHD` khác nhau. Dùng nguyên dòng hiển thị để đối chiếu thứ tự và giá trị vào/ra. Cho 3.5 dùng `batchWhere` ở đúng chỉ số bước, với bảng đủ năm cột xuyên từ lọc sang chọn cột. Dựng 3.1–3.3 và 3.5 bằng `render-level-three.mts`.
- [x] Cập nhật storyboard và bản xem thử WHERE trong hai bản skill. Cập nhật mô tả trong [README dựng GIF](../../../scripts/animations/README.md). Giải mã ảnh đầu, giữa, cuối nhịp và đối chiếu ảnh tĩnh, bìa, manifest. Kiểm kiểu chữ, đọc đúng nhãn `NULL`, tình trạng và điều kiện kép.
- [x] Chạy test, check, build, check:dist và mở trang preview của các bài đã dựng. Kiểm GIF thật, bảng HTML và ảnh tĩnh. Giao review tích hợp theo §4.5 cho renderer dùng chung và helper của cấp 3. Giữ hồ sơ kiểm và report gốc.

Kết quả được lưu trong [hồ sơ kiểm](../../verification/2026-12-04-where-gif-hai-nhip.md).
