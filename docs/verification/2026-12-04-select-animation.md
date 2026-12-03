# Nhịp chọn cột trong GIF bài 2.1

Giữ `AnimatedFlow` để học viên theo dõi ba cột từ bảng `NhanVien` tới danh sách gửi Kế toán. Tô sáng đồng thời ba cột, cho chúng trượt vào đúng vị trí đích trong cùng một nhịp, rồi đổi tiêu đề bằng `AS`. Áp dụng cho GIF bài 2.1 trong lượt này.

```sql
SELECT MaNV AS [Mã nhân viên], HoTen AS [Họ tên], NgayVaoLam AS [Ngày vào làm]
FROM NhanVien;
```

Quy tắc nằm ở [mục 2.6a](../quy-uoc.md#26a-ảnh-động-và-hình-tĩnh-theo-bước-thí-điểm-bài-21). Hai bản hướng dẫn `sql-course-gif` đã đồng bộ. SQL và dữ liệu bước lấy từ bài 2.1 hiện có.

## Kết quả kiểm

| Nội dung | Bằng chứng và giới hạn |
|---|---|
| Mã dựng | Chrome kiểm đầu, giữa và cuối nhịp `SELECT`. Khung giữa có đúng ba cột đang trượt, thẳng hàng và đúng thứ tự. Các ô ở bảng đích xuất hiện cùng lúc. Cảnh `AS` dùng đúng ba tiêu đề từ MDX và giữ các ô dữ liệu. |
| GIF và ảnh tĩnh | `npm run render:select-gif` xuất GIF 1080 × 532, lặp, 27 khung giải mã trong 9.450 ms. Đã xem các khung trước, trong và sau lúc chuyển, gồm khung 3.200 ms ở kích thước 720 px. Ảnh tĩnh chọn cột và bí danh khớp từng pixel với GIF tại 4.300 và 8.000 ms. Bìa trùng ảnh `FROM`. |
| HTML và tích hợp | `npm test -- tests/animated-flow.test.ts tests/content-level-2.test.ts` đạt 23 kiểm tra. `npm run build` và `npm run check:dist` đạt. Bản build tải đúng GIF và ảnh tĩnh theo SHA-256. |
| Tương tác thực tế | Chrome trên Astro preview tự phát GIF và cho dừng, mở **Xem từng bước** bằng bàn phím. Khung trang đầy đủ ở 390 px vẫn co vùng bài, như đã ghi trong [lượt thí điểm](2026-11-15-select-animation.md). Kiểm riêng khối ảnh ở 390 px cho thấy chế độ giảm chuyển động dùng bìa, nút phát tải được GIF và liên kết mở được ảnh tĩnh gốc 1080 px. |
| SQL | Mã bài và dữ liệu bước giữ nguyên. Lượt này đối chiếu dữ liệu trình bày với MDX, chưa chạy truy vấn live. |

SHA-256 của [GIF](../../public/lesson-animations/2-1-select/animation.gif) là `a76e668b53103d2124db63ff1121de5db1c4d9cb6c9fd8d6cd345517520b10aa`. SHA-256 của [manifest](../../public/lesson-animations/2-1-select/manifest.json) là `1a138de34b299d11ef862d37aed3d4c13e92a2a2757b4b4192e20a59a84aeaab`. Trang HTML đã kiểm có SHA-256 `8cdbdc2e96564a9e9a6073fc1c04c51a2c50a1be13ee04766f93558df1722167`. Kiểm lại các bước tương ứng khi nguồn dựng, SQL hoặc phần hiển thị thay đổi.
