# Phiếu cảnh tổng hợp cửa sổ và lũy kế · 3.15–3.16

Chạy `node scripts/animations/render-level-three.mts <mã>` cho mỗi unit. Khung rộng 1080 px, giữ SQL và mệnh đề đang đọc ở phía trên. Bảng đổi tại cùng vị trí bên dưới, riêng hai nguồn của JOIN có hai bảng và cùng chuyển vào bảng ghép. Dùng token trong `select.css` và nguồn dựng hiện hành. Các mốc giữa và cuối tính từ đầu GIF, đo trên bản đã mã hóa. [Bằng chứng](../../../docs/verification/2026-12-06-gif-dot-9-evidence.json).

## 3-15-window-aggregate

Khung 1080 × 950. Nguồn `BangLuong` có `MaNV, KyLuong, ThucLinh` và khóa `MaNV/KyLuong`. Phần trích 8 trong 86 dòng đi theo thứ tự `NV007/09`, `NV001/09`, `NV001/08`, `NV004/09`, `NV004/08`, `NV046/09`, `NV043/09`, `NV039/09`. `NhanVien` có `MaNV, MaPB`; hai kỳ của một mã cùng trỏ về một hồ sơ. Bảng ghép có `MaPB, MaNV, KyLuong, ThucLinh` và trích 8 trong 86 cặp. Bước lọc giữ nguyên thứ tự tương đối của 5 khóa đạt. Trước phép cửa sổ, thêm 11 khóa đạt còn lại, để IT đủ 9 dòng và KT đủ 7 dòng. Bảng cuối xếp `MaPB`, rồi `MaNV`, với `MaPB, MaNV, ThucLinh, TongThucLinhPhong, SoDongLuongPhong`.

| Cảnh | Giữa thao tác / hết cảnh (ms) | Dấu cần theo dõi |
|---|---:|---|
| Ghép hai nguồn | 3 550, 6 360, 7 510, 8 660, 16 000 / 17 990 | Các cặp đi vào từng dòng để theo cả mã nhân viên và kỳ. `NV007/2026-09` nhận `IT`; hai kỳ `NV001` lần lượt nhận `KT` từ cùng hồ sơ. Bảng ghép trở thành nguồn của WHERE. Khung chuyển động 720 px của tám cặp nằm trong `temp/gif-fix/join/round-two/3-15-window-aggregate`. |
| Lọc và mở rộng | 21 630, 24 880 / 27 240 | `NV001/08`, `NV004/09`, `NV004/08` bị gạch rồi thu. Giữ `NV007/09` khi 11 dòng đạt đi vào và nhãn chuyển thành đủ 16. |
| Chia vùng và mở ô | 28 280, 30 780, 33 430 / 34 990 | Đưa IT về liền nhau, gộp dọc ô `MaPB`; cả hai cột chỉ tiêu trống. |
| Ghi tổng và số dòng | 35 930, 39 330, 42 730, 46 130 / 48 590 | Mỗi cảnh lần đủ một phân vùng. `ThucLinh` đóng góp vào tổng, mỗi `MaNV` đại diện một dòng đóng góp vào `COUNT(*)`. Giá trị đi về dòng làm mốc rồi hiện trên các dòng cùng phòng. IT nhận `153745000` và `9`; KT nhận `110206000` và `7`. |
| Chọn cột và xếp báo cáo | 49 630, 54 230 / 57 590 | Thu `KyLuong` sau khi đã tính xong. Mỗi dòng lại hiện `MaPB` riêng. Đổi vị trí nguyên dòng theo `MaNV` trong phòng rồi giữ đủ 16 dòng. |

## 3-16-monthly-input

Khung 1080 × 1040. Nguồn có đủ 20 đơn với `MaDon, TuNgay, SoNgay`, theo `TuNgay, MaDon` để xem. Tháng 8 gồm `DP007, DP012, DP005, DP006, DP018`; tháng 9 gồm `DP011, DP001, DP017, DP004, DP019, DP016, DP002, DP013, DP003, DP014, DP010`; tháng 10 gồm `DP008, DP020, DP009, DP015`. Tất cả qua khoảng ngày, mọi trạng thái. Dòng tổng dùng khóa ngày cuối tháng. Kết quả để dùng tiếp là `Thang, TongNgay`, lần lượt `2026-08-31 / 14`, `2026-09-30 / 20`, `2026-10-31 / 11`.

| Cảnh | Giữa thao tác / hết cảnh (ms) | Dấu cần theo dõi |
|---|---:|---|
| Đọc và lọc ngày | 3 650 / 5 800 | Cả 20 dòng sáng lên vì đều nằm trong khoảng. Ba cột nguồn còn nguyên. |
| Mở khóa tháng và gộp | 6 860, 9 940 / 11 750 | Thêm `Thang` ở mé trái, gộp dọc các ô giống nhau. `DP018` nằm trong tháng 8. |
| Chèn tổng | 12 800, 15 440 / 18 500 | Mở cột `SUM(SoNgay)`. Dòng tổng mở ngay dưới từng nhóm, ô `Thang` kéo dài cùng dòng mới. Tháng 8 cộng `2 + 2 + 5 + 2 + 3`. Hai tháng sau nhận `20` và `11`. |
| Thu chi tiết, đổi bí danh | 19 550, 22 250 / 24 200 | Dòng chi tiết mờ và thu lại, giữ các dòng tổng. `SUM(SoNgay)` đổi thành `TongNgay`. |
| Câu ngoài và bảng đầu vào | 26 600 / 30 950 | Đọc hai cột CTE, giữ nguyên ba tháng đã xếp. Cảnh đầu của unit sau đọc lại đúng dữ liệu này. |

## 3-16-running-total

Khung 1080 × 740. Ba khóa `Thang` trên đi tiếp theo thứ tự tháng tăng dần. Mở `LuyKe` trước rồi mới mở `KyTruoc`. `SoSanh` bàn giao `Thang, TongNgay, LuyKe, KyTruoc` sang câu ngoài. Câu ngoài mở `ChenhLech`. Ví dụ tháng thiếu ở lời giảng có giả định riêng, ngoài ba dòng của hình.

| Cảnh | Giữa thao tác / hết cảnh (ms) | Dấu cần theo dõi |
|---|---:|---|
| Ba dòng vào SoSanh | 4 250, 6 850 / 8 550 | Ban đầu chỉ có `Thang, TongNgay`. Mở cột `LuyKe` với ba ô trống. |
| Khung ROWS | 9 450, 13 000, 16 500 / 19 050 | Cạnh đầu ghim tháng 8. Cạnh dưới dừng lần lượt ở tháng 8, 9 và 10. Các tổng đi vào đúng ô kỳ hiện tại dưới dạng `14`, `34`, `45`. |
| Dòng trước cho LAG | 20 150, 25 200, 28 500 / 33 200 | Mở `KyTruoc`. Dòng đầu hiện `NULL`; đường nối đưa `14` từ tháng 8 đến tháng 9 rồi đưa `20` từ tháng 9 đến tháng 10. |
| Câu ngoài | 34 300, 37 100, 42 700 / 49 500 | `FROM` giữ ba dòng bốn cột. `SELECT` mở `ChenhLech` và lấy hai ô cùng dòng, cho `NULL`, `6`, `-9`. `ORDER BY` trình bày đủ ba tháng năm cột. |
