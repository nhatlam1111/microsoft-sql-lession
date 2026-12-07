# Phiếu cảnh hàm cửa sổ · 3.13–3.14

Chạy `node scripts/animations/render-level-three.mts <mã>` với từng mã bên dưới. Cả năm dùng một bảng, chữ SQL ở trên và cùng khóa dòng qua các phép tính. Mỗi mốc giữa dưới đây tính từ đầu GIF. Các khoảng giữ cuối dùng để đọc toàn bộ bảng đã ổn định.

## 3-13-row-number

Theo `MaHD`, phân vùng theo `MaNV`. Trích đủ bốn hợp đồng đạt mốc của NV021 và NV004 trong 55 dòng thuộc 46 mã. Cảnh nguồn có `MaNV, MaHD, NgayBatDau`. Trước khi đánh số, NV021 có `HD2021-001`, `HD2024-005`, `HD2021-002`; NV004 có `HD2015-001`. Trong từng mã, thứ tự dùng để tính là ngày giảm dần rồi mã hợp đồng giảm dần. `ROW_NUMBER` thêm `SoThuTu` lên nguyên bảng. Câu ngoài giữ 46 dòng có số `1`. Bảng cuối trích hai dòng đó, thu cột `SoThuTu` và sắp `NV004`, `NV021`.

| Thao tác | Mốc trước, giữa và sau (ms) | Điều cần nhìn thấy |
|---|---|---|
| Chia nhóm và xếp trong nhóm | 0, 3 450, 6 050, 8 390 | Các hợp đồng cùng mã dịch vào cạnh nhau. `HD2024-005` lên đầu nhóm NV021. |
| Đánh số và bàn giao CTE | 8 400, 9 300, 12 090, 14 140 | Mở cột thứ tư trên bốn dòng. NV021 nhận `1, 2, 3`; NV004 bắt đầu lại từ `1`. |
| Lọc tại chỗ | 15 000, 17 800, 19 990 | Hai dòng số 1 được giữ, hai dòng số 2 và 3 bị gạch rồi thu. Cả bốn cột còn để đối chiếu. |
| Chọn cột và sắp báo cáo | 20 000, 20 900, 22 640; 22 650, 23 600, 26 500 | Thu cột số thứ tự, sau đó đổi vị trí hai dòng đã qua lọc. |

## 3-13-nv021-rank

Cùng phần trích bốn hợp đồng của NV021 và NV004 trong 55 dòng của CTE. Giữ `MaNV, MaHD, NgayBatDau`; mở cột `SoThuTu`. Câu ngoài lọc `MaNV = 'NV021'`, giữ đủ ba hợp đồng và bàn giao các số `1, 2, 3` sang `ORDER BY SoThuTu ASC`.

| Thao tác | Mốc trước, giữa và sau (ms) | Điều cần nhìn thấy |
|---|---|---|
| Mở cột số thứ tự | 0, 3 200, 5 690 | Bốn dòng vẫn còn, mỗi nhóm bắt đầu lại từ `1`. |
| Lọc theo NV021 | 6 500, 9 350, 11 540 | Thu một dòng NV004. Ba dòng NV021 giữ nguyên số. |
| Trình bày | 15 000 | Đọc rõ `HD2024-005`, `HD2021-002`, `HD2021-001` theo số `1, 2, 3`. |

## 3-13-ranking-ties

Bắt đầu ở kết quả `WHERE`: đủ bốn hợp đồng trong tập đã chọn theo `MaHD`, từ 55 hợp đồng. Giữ thứ tự `HD2024-018`, `HD2024-002`, `HD2023-104`, `HD2023-003` qua mọi phép tính và `ORDER BY` cuối. Cặp đầu cùng ngày `2024-03-01`, cặp sau cùng ngày `2023-06-01`. Bảng nguồn có `MaHD, MaNV, NgayBatDau`. Bốn cột mở lần lượt là `SoThuTu`, `Hang`, `HangLienTuc`, `Nhom`.

| Thao tác | Mốc trước, giữa và sau (ms) | Điều cần nhìn thấy |
|---|---|---|
| `ROW_NUMBER()` | 2 550, 3 450, 6 190 | SQL tô cả hai khóa sắp. Bốn hợp đồng có số `1, 2, 3, 4`. |
| `RANK()` | 6 200, 7 100, 10 090 | SQL chỉ tô khóa ngày cho hàm đang tính. Hai ô ngày bao hai cặp và hạng là `1, 1, 3, 3`. |
| `DENSE_RANK()` | 10 100, 11 000, 13 790 | Cùng hai cặp. Hạng liên tục là `1, 1, 2, 2`. |
| `NTILE(3)` và bảng trả về | 13 800, 14 700, 17 890, 21 300 | SQL tô lại khóa phụ. Nhóm `1, 1, 2, 3` chia cặp cùng ngày 2023 thành hai nhóm. Bảng cuối vẫn có bốn dòng. |

## 3-14-window-offsets

Ghim khóa dòng `MaNV/KyLuong`. Trích bảy trong 86 dòng `BangLuong`, gồm hai kỳ của mỗi NV001, NV002, NV032 và tháng 8 của NV041. `WHERE` thu hai dòng NV002, bàn giao đủ năm dòng. `PARTITION BY MaNV` chia ba nhóm với kích thước `2, 2, 1`; thứ tự trong nhóm là `KyLuong ASC`. `NgayCongThucTe` là cột nguồn. Bốn cột đích hiện lần lượt `CongKyTruoc`, `CongKySau`, `CongKyDau`, `CongKyCuoi`.

| Thao tác | Mốc trước, giữa và sau (ms) | Điều cần nhìn thấy |
|---|---|---|
| Lọc, chia nhóm, mở cột | 3 200, 6 150, 8 340; 9 250, 12 250, 13 940 | Thu đúng NV002. Ô MaNV bao các kỳ trong cùng nhóm. Cả năm khóa đủ trước phép tính. |
| `LAG` | 13 950, 14 700, 17 640 | Ghim NV001 tháng 9, nối 21 từ tháng 8 đến ô kỳ trước. |
| `LEAD` | 17 650, 18 400, 21 340 | Ghim NV001 tháng 8, nối 19 từ tháng 9 đến ô kỳ sau. |
| `FIRST_VALUE` | 21 350, 22 100, 25 040 | Tô hai biên của khung đầy đủ của NV001, đưa 21 từ biên đầu đến ô tháng 9. |
| `LAST_VALUE` | 25 050, 25 800, 28 740 | Cùng khung, đưa 19 từ biên cuối đến ô tháng 8. |
| Nhóm chỉ có một dòng và bàn giao | 32 540, 36 500 | NV041 tháng 8 có trước/sau `NULL`, đầu/cuối `10`. Bảng cuối hiện đủ 5 dòng và 7 cột. |

## 3-14-filter-after-lead

`CongTheoKy` giữ đủ năm dòng của hai kỳ sau bộ lọc kỳ và mã ở câu trong. Giữ `MaNV, KyLuong, NgayCongThucTe`, xếp theo kỳ trong từng mã rồi mở `CongKySau`. Tháng 9 của NV001 và NV032 cung cấp `19` cho tháng 8 của từng mã. Mã NV041 không có kỳ sau. `WHERE` ngoài thu cả hai dòng tháng 9 tại chỗ, bàn giao ba dòng tháng 8 cho `ORDER BY MaNV ASC`.

| Thao tác | Mốc trước, giữa và sau (ms) | Điều cần nhìn thấy |
|---|---|---|
| Chuẩn bị hai kỳ và mở ô kết quả | 0, 3 450, 5 540 | Năm khóa còn ở nguyên vị trí. Bốn cột gồm cột kỳ sau đang trống. |
| Đưa giá trị kỳ sau về dòng hiện tại | 5 550, 6 450, 9 340 | Hai giá trị 19 đi từ dòng tháng 9 về đúng ô tháng 8 trong từng mã. NV041 giữ `NULL`. |
| Lọc câu ngoài và trình bày | 10 500, 13 000, 15 190, 18 700 | Thu hai dòng tháng 9. NV001 và NV032 giữ 19, NV041 giữ `NULL`. |
