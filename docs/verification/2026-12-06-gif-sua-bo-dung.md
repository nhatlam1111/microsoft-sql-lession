# Kiểm bộ dựng và ảnh tĩnh chương 2

Đợt 2 của [kế hoạch sửa GIF sau rà soát](../superpowers/plans/2026-12-06-gif-chuong-2-3-sua-sau-ra-soat.md), đối chiếu với [báo cáo gốc](../reviews/2026-12-06-gif-ra-soat-bo-dung.md). Dùng Node 24.18.1, Chrome 158.0.8127.108 và Pillow 13.0.0. Các phép thử tái hiện và dựng lại chạy trong thư mục cô lập.

| Kiểm | Trước sửa | Sau sửa |
|---|---|---|
| Nạp font | Playwright chặn `be-vietnam-pro-vietnamese-400-normal.woff`. Bộ dựng chụp 20 khung và xuất GIF 2.1. | Cùng phép chặn qua lệnh dựng 2.1 dừng với mã thoát 1. Thông báo nêu UI (Be Vietnam Pro) và bản Vietnamese. Không có lần gọi chụp và không có thư mục bộ xuất. Bỏ chặn, cả ba đường dựng 2.1, 2.9 và 3.1 xuất thành công. Ví dụ độc lập của skill 2.2 vẫn dựng được 30 khung, 10.000 ms. |
| Màu và dấu vân tay | Đổi màu nền panel trong `select.css` ở bản sao. Chỉ 3.1 báo lỗi thời trong ba bộ 2.1, 2.9 và 3.1. | Đổi token `--animation-panel` từ `#15142d` thành `#244151` trong palette dùng chung. `readAnimation` báo cả ba bộ lỗi thời, rồi chấp nhận cả ba bộ sau khi dựng lại. Pixel RGB (40, 40) trong khung mở của GIF giải mã đổi từ (20, 19, 44) ở 2.1 và (21, 20, 45) ở 2.9, 3.1 thành (36, 65, 81) ở cả ba. |
| Ảnh tĩnh theo trạng thái | Tăng nhịp giữ FROM từ 600 lên 2.600 ms. Mốc cũ 3.450 ms rơi vào bảng FROM còn `GioiTinh`. | Với cùng thay đổi thời lượng, chín ảnh bước của 2.1–2.3 khớp pixel với các ảnh ở thời lượng gốc và với đúng khung giải mã trong GIF dài hơn. Bìa khớp khung mở, alt của từng ảnh giữ nguyên. |

Trong bản kéo dài FROM, 2.1 chụp SELECT ở 5.050 ms với `MaNV`, `HoTen`, `NgayVaoLam` và chụp AS ở 6.750 ms với ba bí danh tiếng Việt. Cột thứ ba lấy theo MDX và alt của bài. Ảnh WHERE 2.2 ở 7.400 ms còn NV002, NV003 và NV020 cùng mã KD. Ảnh WHERE 2.3 ở 10.200 ms còn NV003 và NV043. Ở ảnh giải mã 720 px, đọc được dấu trong `Đã nghỉ`, `Ngày vào làm`, dấu nháy SQL quanh `'KD'` và chữ số cuối trong `2023-02-06`.

Ba lệnh `node scripts/animations/check-single-table-scene.mts`, `node scripts/animations/check-table-flow-scene.mts` và `node scripts/animations/check-expression-table-scene.mts` qua kiểm trên Chrome. Probe lỗi font, probe đổi token, ảnh 720 px và kiểm pixel lưu trong `temp/gif-audit-pipeline/` và `temp/gif-fix/wave-2-*` trên máy kiểm. Đợt này kiểm renderer, GIF và nội dung bảng cảnh. Kết quả kiểm SQL live, HTML đã build và giao diện site thuộc lượt tích hợp.

SHA-256 các nguồn tại lúc kiểm:

| Nguồn | SHA-256 |
|---|---|
| `animation-palette.css` | `c1215c103b29b32e16c66c31e714ded7eda59046a087f8be1a6a22fa5380ccf6` |
| `single-table-scene.mjs` | `b539cd59c1c8ed1fe7025b2a316e56aea94c25e4d4647b717f9f1e76116ae54b` |
| `render-single-table.mts` | `e1be74a214a4d606dc7cbb0d4cf9991ce9e7fbb58fec547695e1fa6c15f9cd38` |
| `render-preview.mjs` ở cả hai bản skill | `3d0df06ea56d11daf13e00e21cb63783bff8cd8e18c8c64fb455de9abc0a7620` |
