# Phiếu cảnh 3.18 · Chuẩn bị nguồn và xoay theo tháng

Bài có ba câu hoàn chỉnh, mỗi câu có một GIF. Khung rộng 1080 px, nền tím dùng `select.css`. Đoạn SQL đang xét được đánh dấu phía trên. Câu xem nguồn dùng bộ dựng bảng tại chỗ có sẵn. Hai câu ma trận dùng cùng bảng nguồn bên trái và bảng tháng bên phải. Mỗi ô nhận có viền xanh, khóa tháng bên trái và đầu cột được tô hồng. Đường chuyển đi dưới bảng tháng để người xem đọc khóa và các ô đã tính. Trong hai câu ma trận, bộ dựng giữ vị trí bảng đích cố định.

## Phạm vi, khóa và thứ tự

- Đủ 20 đơn bắt đầu từ 01/08 đến trước 01/11/2026 ở mọi trạng thái. Các bước HTML trích tối đa 10 dòng nguồn. GIF phép tính lần lượt hiển thị đủ 5, 11, 4 dòng của tháng đang xét.
- Trong GIF nguồn, mỗi dòng bám theo ngày bắt đầu duy nhất trong phần dữ liệu đã kiểm của bài. Dòng 17/08 có 5 ngày đi cùng khóa 31/08. Hai đơn Phép năm tháng 8 cùng có 2 ngày vẫn là hai dòng. Khóa dòng đích là `Thang`, khóa ô đích là cặp `Thang` và `LoaiNghi`.
- Nguồn dùng đúng ba cột `Thang`, `LoaiNghi`, `SoNgay`. Tháng, loại rồi số ngày giảm dần là thứ tự cam kết ở câu xem nguồn. Hai ma trận dùng thứ tự tháng 8, 9, 10 để theo dõi trước khi `ORDER BY` bảo đảm thứ tự của báo cáo.
- `FROM` của câu PIVOT nhận `Nguon` và cho bảng `p` với cột `Thang`, `Phép năm`, `Nghỉ ốm`, `Việc riêng`. `SELECT` ngoài đổi sang `Thang`, `NgayPhepNam`, `NgayNghiOm`, `NgayViecRieng`. Câu CASE dùng tên báo cáo ngay ở `SELECT`.
- Ở câu CASE, cột bên cạnh `SoNgay` cho thấy biểu thức đang xét trả số hay `NULL` trên từng đơn. Bảng đích giữ các ô đã tính. Mỗi tổng có một đường tới đúng nơi giao giữa tháng và loại. Hai tổ hợp vắng hiện `NULL` khi đến lượt tính và không có số chạy vào ô.

| Khóa tháng | Phép năm | Nghỉ ốm | Việc riêng |
|---|---|---|---|
| 2026-08-31 | 5 + 3 + 2 + 2 = 12 | 2 | NULL |
| 2026-09-30 | 3 + 3 + 3 + 2 + 1 = 12 | 2 + 2 + 1 = 5 | 1 + 1 + 1 = 3 |
| 2026-10-31 | 5 + 3 + 2 = 10 | NULL | 1 |

## Bàn giao giữa các cảnh

Đơn vị thời gian là ms tính từ bìa. Cảnh chuyển động có 9 vị trí, gồm 7 vị trí giữa giữ 100 ms mỗi vị trí. Ba cột mốc ghi thời điểm bắt đầu cảnh, giữa chuyển động và bắt đầu giữ trạng thái đã xong.

| Câu xem nguồn | Bắt đầu | Giữa | Đã xong | Bàn giao |
|---|---:|---:|---:|---|
| CTE · Phạm vi | 0 | | 800 | Đủ 20 dòng theo thứ tự ngày để lần theo từng đơn |
| CTE · EOMONTH | 3000 | 3920 | 4300 | Mở cột Thang cạnh TuNgay, LoaiNghi và SoNgay |
| CTE · Ba cột nguồn | 6700 | 7620 | 8000 | Thu TuNgay, đưa Thang sang trái, giữ LoaiNghi và SoNgay |
| FROM → SELECT ngoài | 10100 | | 13300 | 20 dòng đi tiếp nguyên giá trị và thứ tự minh họa |
| ORDER BY | 14800 | 15720 | 16100 | Di chuyển nguyên dòng. Khép vòng tại 19400 ms |

| Câu CASE | Khoảng | Mốc giữa CASE | Mốc giữa SUM | Bàn giao |
|---|---:|---:|---:|---|
| CTE → FROM → GROUP BY → SELECT | 0–11000 | | | Từ đủ 20 dòng, tạo ba khóa tháng và khung ba cột chỉ tiêu |
| Tháng 8 · Phép năm | 11000–17050 | 11920 | 14620 | Bốn hàng đúng loại góp 5, 3, 2, 2. Ô nhận 12 |
| Tháng 8 · Nghỉ ốm | 17050–22400 | 17970 | 20670 | Ô nhận 2 |
| Tháng 8 · Việc riêng | 22400–27950 | 23320 | | Cả năm CASE trả NULL. Ô thiếu hiện NULL từ 25900 |
| Tháng 9 · Phép năm | 27950–32750 | 28870 | 31020 | Ô nhận 12 |
| Tháng 9 · Nghỉ ốm | 32750–37550 | 33670 | 35820 | Ô nhận 5 |
| Tháng 9 · Việc riêng | 37550–42350 | 38470 | 40620 | Ô nhận 3 |
| Tháng 10 · Phép năm | 42350–47150 | 43270 | 45420 | Ô nhận 10 |
| Tháng 10 · Nghỉ ốm | 47150–52150 | 48070 | | Cả bốn CASE trả NULL. Ô thiếu hiện NULL từ 50100 |
| Tháng 10 · Việc riêng | 52150–56950 | 53070 | 55220 | Ô nhận 1 |
| ORDER BY | 56950–60850 | | | Bảng kết quả giữ đủ ba khóa tháng và chín ô |

| Câu PIVOT | Khoảng | Mốc giữa | Bàn giao |
|---|---:|---:|---|
| CTE → FROM | 0–5900 | | Ba cột nguồn tạo ba hàng và ba cột ngày của nguồn `p` |
| Phép năm tháng 8 · Số thứ nhất | 5900–8550 | 6820 | Dòng 5 ngày đi vào ô, ô đang cộng có 5 |
| Phép năm tháng 8 · Số thứ hai | 8550–11200 | 9470 | Dòng 3 ngày đến cùng ô đã có 5, ô đang cộng có 8 |
| Phép năm tháng 8 · Đủ bốn dòng | 11200–14550 | 12120 | Ô nhận tổng 12 từ đủ nhóm Phép năm |
| Nghỉ ốm tháng 8 | 14550–17200 | 15470 | Ô nhận 2 |
| Việc riêng tháng 8 | 17200–20050 | | Ô hiện NULL từ 18000 |
| Phép năm tháng 9 | 20050–22700 | 20970 | Ô nhận 12 |
| Nghỉ ốm tháng 9 | 22700–25350 | 23620 | Ô nhận 5 |
| Việc riêng tháng 9 | 25350–28000 | 26270 | Ô nhận 3 |
| Phép năm tháng 10 | 28000–30650 | 28920 | Ô nhận 10 |
| Nghỉ ốm tháng 10 | 30650–33500 | | Ô hiện NULL từ 31450 |
| Việc riêng tháng 10 | 33500–36150 | 34420 | Ô nhận 1. Nguồn `p` đã có đủ chín ô |
| SELECT ngoài | 36150–39400 | 37070 | Đổi tiêu đề ba cột trên cùng bảng, giữ nguyên tháng và số |
| ORDER BY | 39400–43300 | | Bảng kết quả khớp từng ô với câu CASE |

Tái dựng từ gốc repo bằng `node scripts/animations/render-level-three.mts <mã>`, với `3-18-pivot-input`, `3-18-pivot-case` hoặc `3-18-pivot-sum`. Có thể thêm đường dẫn trong `temp/` làm đối số cuối để dựng bản xem thử.
