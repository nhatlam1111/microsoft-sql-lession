# Kế hoạch dựng GIF JOIN trên một bảng

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan. Steps use checkbox syntax for tracking.

**Mục tiêu** — Dựng bản xem thử bài 3.5 để lần được các cặp khớp, các dòng nhận `NULL` và thao tác `WHERE` ngay trên bảng vừa kết.

**Kiến trúc** — Dùng HTML khai báo `window.prepare(unit)` và `window.draw(scene, progress)` theo bộ dựng sẵn của `sql-course-gif`. Lấy câu SQL, mẫu nguồn, hợp đồng, kết quả từng bước và số dòng từ `AnimatedFlow` của bài.

**Công cụ** — Node, Playwright/Chrome, Python và Pillow.

**Thiết kế** — [Cảnh JOIN chuyển sang một bảng](../specs/2026-12-04-join-mot-bang-design.md).

## Phạm vi và điểm kiểm

- Bản xem thử độc lập ở `temp/3-5-join-mot-bang/`. Áp dụng vào site và đồng bộ quy ước sau khi bản xem thử được duyệt.
- So ba mã hợp đồng trên ba dòng `NV021` với mẫu trong MDX. Kiểm hai dòng `NV048` và `NV047` nhận `NULL` ở nhịp riêng.
- Giữ vị trí bảng từ cuối `LEFT JOIN` qua `WHERE`, `SELECT` và `ORDER BY`. Kiểm nội dung còn hiển thị và màu đánh dấu đúng theo từng mệnh đề.
- Đọc được phạm vi trích, mã và chữ tiếng Việt khi thu ảnh xuống 720 px.

## Dựng và kiểm bản xem thử

- [x] **Viết kiểm tra cảnh.** Tạo `temp/3-5-join-mot-bang/check-scene.mjs` đọc unit `3-5-left-join` bằng `loadLessonUnits`. Kiểm hai bảng đầu, cặp khớp được tô xanh, các ô đang di chuyển ở khung giữa, ba dòng cuối nhịp khớp và hai ô `NULL` sau nhịp thiếu cặp. Kiểm vị trí bảng qua các bước, số dòng bị gạch, sự thay đổi tọa độ dòng khi thu khoảng trống và bảng cuối trùng dữ liệu `ORDER BY` trong MDX.
- [x] **Chạy kiểm tra lần đầu.** `node temp/3-5-join-mot-bang/check-scene.mjs` báo chưa có scene.
- [x] **Dựng scene.** Tạo `temp/3-5-join-mot-bang/scene.html` và triển khai hai hàm theo hợp đồng. Dùng tám cảnh `FROM`, đánh dấu `ON`, chuyển cặp khớp, thêm dòng thiếu cặp, đánh dấu `WHERE`, thu dòng, thu cột `MaHD` và sắp xếp. Các ô di chuyển từ tọa độ nguồn tới tọa độ dòng kết quả. Hiện `NULL` khi dòng thiếu cặp tới đích.
- [x] **Chạy kiểm tra với scene.** Cùng lệnh Node ở trên báo tất cả các trạng thái và tọa độ đều đạt.
- [x] **Xuất và đọc lại GIF.** Dựng `left-join-mot-bang.gif` bằng lệnh bên dưới. Giải mã ảnh, kiểm thời lượng và xem các khung trước, giữa, sau chuyển động ở 720 px. Giao GIF và đường dẫn nguồn kèm mức đã đối chiếu với MDX.

```sh
node .agents/skills/sql-course-gif/scripts/render-preview.mjs --lesson 3.5 --unit 3-5-left-join --scene temp/3-5-join-mot-bang/scene.html --out temp/3-5-join-mot-bang/left-join-mot-bang.gif
python .agents/skills/sql-course-gif/scripts/inspect-gif.py temp/3-5-join-mot-bang/left-join-mot-bang.gif
```

Mẫu đã kiểm có kích thước 1080 × 640, dài 20,4 giây, giải mã được 64 khung. Kiểm dữ liệu bước và vị trí trên Chrome, sau đó xem các khung giải mã ở 720 px. Đặt `MaHD` ở mép phải để ô từ `HopDong` đi thẳng về dòng tương ứng. Khi thu cột này, bốn cột còn lại theo đúng thứ tự trong `SELECT`.
