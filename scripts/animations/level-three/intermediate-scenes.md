# Phiếu cảnh GIF 3.11–3.12

Cả hai dùng `scene.html` ở bố cục một bảng. Thanh SQL giữ nguyên phía trên, mệnh đề đang xét màu hồng. Bảng neo dưới lời dẫn, lề trái 26 px, rộng tối đa 820 px. Dòng và cột giữ khóa trong lúc đổi vị trí hoặc kích thước. Màu, viền và font lấy từ `select.css` và các font hiện có. Cảnh tĩnh có 2 vị trí. Cảnh chuyển động có 9 vị trí với 7 vị trí giữa giữ 100 ms mỗi vị trí, hình học theo `p²(3−2p)`. Các mốc bên dưới tính từ đầu GIF, đơn vị ms.

## Bài 3.11 · 3-11-derived-table

Khung 1080 × 654 px. Nguồn là 55 hợp đồng `HopDong`. Hình trích đủ thành viên của hai mã, cột `MaNV, MaHD`, khóa dòng là `MaHD`. Thứ tự mở đầu `HD2021-001, HD2015-001, HD2021-002, HD2024-005`. `NV021` có ba hợp đồng; `NV004` có một. `GROUP BY hd.MaNV` đưa ba hợp đồng của NV021 về cạnh nhau rồi gộp ô mã. Dòng đếm của mỗi nhóm có khóa là mã nhân viên và cột `MaHD` để trống. Thu bốn dòng chi tiết và cột `MaHD`; sau `AS [SoHopDong]` và `) AS t`, bảng có đúng `MaNV, SoHopDong`. Bảng neo một chỗ khi câu ngoài đọc nguồn.

| Cảnh | Giữ đầu/cuối | Kết thúc | Khung giữa và bàn giao |
|---|---:|---:|---|
| Nguồn hợp đồng | 800/1650 | 2450 | Đủ bốn hợp đồng của hai mã mẫu, trích từ 55 dòng |
| Xếp cùng mã | 600/1300 | 5050 | 3370, hai hợp đồng NV021 đang lên cạnh dòng đầu |
| Gộp ô MaNV | 600/1350 | 7700 | 5970, ô NV021 mở dọc qua ba thành viên |
| Mở cột đếm | 600/1150 | 10150 | 8620, cột đếm đang mở bên phải |
| Chèn hai dòng đếm | 600/2400 | 13850 | 11070, dòng đếm đang mở trong từng nhóm. Sau khi mở đủ, số đếm lần lượt 3 và 1 |
| Thu chi tiết | 600/1700 | 16850 | 14770, dòng và cột hợp đồng thu dần, hai giá trị tổng hợp vẫn hiện |
| Đặt SoHopDong | 600/1300 | 19450 | 17770, đổi tiêu đề của cùng một cột, giữ hai giá trị |
| Đặt tên nguồn t | 800/1550 | 21800 | Giữ hai dòng mẫu, cùng header và nhãn trích 2 trong 46 mã |
| Mở rộng phần trích | 600/2200 | 25300 | 22720, ba mã trích mới hiện dần. Bàn giao NV021, NV004, NV025, NV030, NV045, trích 5 trong 46 mã |
| Đánh dấu WHERE | 800/2200 | 28300 | Xanh bốn dòng đạt, gạch NV004 có 1 |
| Thu NV004 | 350/1800 | 31150 | 28970, NV004 mờ và thấp hơn, các dòng dưới dồn lên. Còn trích 4 trong 7 mã đạt |
| Hiện các mã đạt còn lại | 600/2000 | 34450 | 32070, NV029, NV040, NV044 hiện dần. Giữ bốn mã đang theo dõi |
| SELECT | 800/1300 | 36550 | Câu ngoài lấy đúng hai cột của t. Thứ tự trước sắp chỉ để minh họa |
| ORDER BY | 600/850 | 38700 | 37470, NV030 cùng số 3 đang lên sau NV021, các hồ sơ giữ giá trị cùng dòng |
| Giữ báo cáo | 800/3000 | 42500 | Đủ 7, theo thứ tự NV021, NV030, NV025, NV029, NV040, NV044, NV045 |

## Bài 3.12 · 3-12-cte

Khung 1080 × 862 px. `DonDaDuyetThang9` xuất đủ chín đơn đã duyệt bắt đầu trong tháng 9/2026. Cột đầu vào `MaDon, LoaiNghi, SoNgay`, khóa `MaDon`. Trước khi nhóm, thứ tự đối chiếu `DP001, DP002, DP003, DP004, DP011, DP013, DP016, DP017, DP019`. Chuyển `LoaiNghi` sang trái và giữ cùng mã đơn và số ngày. Các nhóm ở thứ tự minh họa `Nghỉ ốm` (DP002, DP011, DP017), `Việc riêng` (DP004, DP019), `Phép năm` (DP001, DP003, DP013, DP016). Sau khi gộp ô khóa, mở một dòng tổng cuối mỗi nhóm, với cột chi tiết để trống. Ba đơn `Nghỉ ốm` lần lượt góp 1, 2, 2 ngày. Thu các dòng chi tiết, đặt tên `TongNgay`, giữ `LoaiNghi, TongNgay` và các giá trị 5, 2, 9 khi câu ngoài dùng bí danh `tl`. Tất cả các bước cùng điểm neo. `ORDER BY` cuối mới xác định thứ tự báo cáo.

| Cảnh | Giữ đầu/cuối | Kết thúc | Khung giữa và bàn giao |
|---|---:|---:|---|
| CTE DonDaDuyetThang9 | 800/2600 | 3400 | Đủ 9 đơn với 3 cột. Dùng cùng tập trong bảng Kết quả bước 1 để đối chiếu câu SELECT kiểm |
| Nguồn của TongTheoLoai | 800/1150 | 5350 | Giữ nguyên tiêu đề cột, khóa đơn và phạm vi 9 đơn |
| Đưa khóa nhóm sang trái | 600/1050 | 7700 | 6270, `LoaiNghi` đang qua cột mã để sang trái, `SoNgay` giữ hàng |
| Xếp các đơn cùng loại | 600/1150 | 10150 | 8620, các đơn đang vào vị trí của nhóm, giữ mã và số ngày cùng dòng |
| Gộp ô LoaiNghi | 600/1350 | 12800 | 11070, ô khóa mở dọc qua các thành viên |
| Mở cột SUM | 600/1200 | 15300 | 13720, mở cột tổng trong bảng đang tính TongTheoLoai, ba dòng của Nghỉ ốm được đánh dấu |
| Chèn ba dòng tổng | 600/2800 | 19400 | 16220, hàng tổng đang mở; ở 18200 đọc đủ 5, 2, 9 |
| Thu đơn chi tiết | 600/1850 | 22550 | 20320, ba tổng vẫn ở đúng nhóm trong lúc chi tiết mờ và thu |
| Đặt TongNgay | 600/1750 | 25600 | 23470, đổi chữ trong cùng ô tiêu đề |
| Câu ngoài lấy nguồn tl | 800/1600 | 28000 | Đủ 3 loại nghỉ và 2 cột |
| Đánh dấu WHERE | 800/2200 | 31000 | `Nghỉ ốm = 5` đạt cùng `Phép năm = 9`; gạch `Việc riêng = 2` |
| Thu Việc riêng | 350/1800 | 33850 | 31670, dòng bị loại thu trong bảng, hai cột giữ nguyên |
| SELECT | 800/1250 | 35900 | Giữ `LoaiNghi, TongNgay` của hai loại |
| ORDER BY | 600/850 | 38050 | 36820, `Nghỉ ốm` và 5 đi cùng hàng, nhường dòng đầu cho `Phép năm` |
| Giữ báo cáo | 800/3000 | 41850 | `Phép năm = 9` rồi `Nghỉ ốm = 5` |
