# Phiếu cảnh JOIN 3.4–3.7

Mỗi cảnh lấy cột và giá trị từ `query`, `steps` hoặc bảng ví dụ của bài. `ON` đối chiếu hai bảng ở hàng trên. Các ô có nguồn bay về cùng dòng ở bảng kết bên dưới. Khi sang thao tác kế tiếp, cả bảng kết đi lên vùng làm việc cùng tiêu đề và số liệu. Các đoạn chưa có `ORDER BY` dùng thứ tự minh họa. Mốc bên dưới tính bằng mili giây từ đầu GIF.

Khung xem thử 720 px của 3.5 và 3.7 nằm trong `temp/gif-fix/join/after`. Sau khi tách nhịp ở 3.4 và 3.6, dùng mốc mới bên dưới và khung trong `temp/gif-fix/join/round-two`.

## 3.4 · INNER JOIN

- Nguồn `NhanVien AS nv` gồm `MaNV`, `HoTen`, `MaPB`, trích `NV005`, `NV004`, `NV003`, `NV002`, `NV001` trong 48 hồ sơ. Bảng `PhongBan AS pb` trích `BGD`, `KD`, `KT` trong 6 phòng với `MaPB`, `TenPB`.
- Cặp khóa `nv.MaPB = pb.MaPB` lấy `TenPB` của đúng phòng. Tập trung `NV001` bỏ qua `KD`, khớp `KT`, lấy `Kế toán`. `NV005` cũng lấy tên từ dòng `KT`. Năm cặp có năm khóa dòng `MaNV` trong tổng số 48 cặp.
- Bảng kết `MaNV`, `HoTen`, `MaPB`, `TenPB` đi nguyên vẹn vào `SELECT`, giữ đủ bốn cột. `ORDER BY nv.MaNV ASC` đưa `NV001` đến `NV005` vào thứ tự tăng dần.

| Khoảng | Trước, giữa và sau |
|---|---|
| 0–8300 | Hồ sơ gốc → NV001 so với KD → hai mã hồ sơ cùng nối tới KT. |
| 8300–14670 | Từng hồ sơ sang cùng mã và tên phòng. Xem NV005 nhận Kế toán tại 8680 và NV001 nhận Kế toán tại 13120. |
| 14670–17580 | Đưa nguyên bảng kết lên vùng làm việc. |
| 17580–31280 | Giữ bốn cột → nhấc nguyên các dòng NV001 đến NV004 lên → giữ hình đọc năm dòng đã xếp. |

## 3.5 · LEFT JOIN, WHERE và NULL

- Dựa trên [thiết kế JOIN](../../../docs/superpowers/specs/2026-12-04-join-mot-bang-design.md) và bản xem thử `temp/3-5-join-mot-bang/scene.html`. Bảng `NhanVien AS nv` trích `NV021`, `NV048`, `NV047` trong 48 hồ sơ với `MaNV`, `HoTen`, `MaPB`, `NgayVaoLam`. Bảng `HopDong AS hd` có khóa trích `(MaNV, MaHD)` và hiện đủ 3 hợp đồng của NV021 trong 55 hợp đồng.
- `hd.MaNV = nv.MaNV` đánh dấu một hồ sơ và ba hợp đồng. `NV048`, `NV047` giữ màu trung tính trong khung đối chiếu. Bảng kết dùng cột `MaNV`, `HoTen`, `MaHD`, `MaPB`, `NgayVaoLam` và khóa dòng `(MaNV, MaHD)`. Ba cặp NV021 mang `HD2021-001`, `HD2021-002`, `HD2024-005` nối tiếp; hai hồ sơ còn lại đến riêng, lúc tới mới hiện `NULL` trong `MaHD`. Năm dòng này thuộc 57 dòng kết trên toàn bảng.
- Bỏ đánh dấu `ON` trước khi `WHERE` dùng đúng bảng vừa kết. Hai dòng đạt dồn lên ngay trong bảng, vẫn giữ `MaHD` và thứ tự `NV048`, `NV047`. `SELECT` thu `MaHD`, giữ bốn cột của hồ sơ. `ORDER BY nv.MaNV ASC` đưa `NV047` lên trước `NV048`.

| Khoảng | Trước, giữa và sau |
|---|---|
| 0–5700 | Ba hồ sơ → hiện nguồn hợp đồng → nối ba cặp NV021. |
| 5700–10220 | Ba cặp NV021 vào theo thứ tự HD2021-001, HD2021-002, HD2024-005. Giữa ba lần đến xem ở 6240, 7580 và 8750. Nhãn cập nhật khi từng dòng tới. |
| 10220–15400 | Đã có ba cặp. NV048 và NV047 lần lượt đi vào, xem lúc đang chuyển ở 10960 và 13700. Hai ô `MaHD` nhận `NULL` khi dòng tới ở 11360 và 13950. |
| 15400–21310 | Bàn giao nguyên bảng kết 5 dòng → đánh dấu hai dòng đạt, gạch ba dòng trượt. |
| 21310–24160 | Ba dòng trượt thu và mờ → hai dòng đạt cùng dồn lên → hai dòng, năm cột. |
| 24160–32810 | Thu `MaHD` nhưng giữ thứ tự dòng → nhấc NV047 lên trước NV048 → xem đủ hai dòng, bốn cột. |

## 3.6 · Hai INNER JOIN

- Nguồn trích bốn hồ sơ `NV041`, `NV047`, `NV021`, `NV001` trong 48, gồm `MaNV`, `HoTen`. Phía `HopDong AS hd` trích 5 / 55 dòng gồm `MaNV`, `MaHD`, `NgayBatDau`, `NgayKetThuc`, `LoaiHD`. Giữ cặp `(MaNV, MaHD)` để phân biệt ba hợp đồng của NV021. Với mốc `20260930`, `HD2021-001` hết hạn `2021-08-31` và `HD2021-002` hết hạn `2024-08-31`. `HD2024-005` bắt đầu `2024-09-01`, kết thúc `NULL`, nên đi tiếp. `NV047` không có hợp đồng.
- Kết thứ nhất hiện `MaNV`, `HoTen`, `MaHD`, `LoaiHD`, 4 / 6 cột của các cặp `NV041`, `NV021`, `NV001`, trong 45 cặp. Chính bảng đó làm đầu vào cho kết với `BangLuong AS bl`. Phía lương giữ `(MaNV, KyLuong)` và `ThucLinh` trong 5 / 86 dòng. `NV021` có `2026-08` và `2026-09`, chỉ kỳ `2026-09` đi cùng `HD2024-005`, nhận `16457000`. `NV041` chỉ có kỳ 08 và không qua bước kết.
- Kết thứ hai có 43 dòng, trích `NV021`, `NV001` cùng 6 cột `MaNV`, `HoTen`, `MaHD`, `LoaiHD`, `KyLuong`, `ThucLinh`. `SELECT` bỏ `KyLuong`. `ORDER BY bl.MaNV ASC, hd.MaHD ASC` đưa NV001 lên trước NV021 trong phần trích không liền kề. Hai dòng trích khác mã nhân viên nên chưa cần so mã hợp đồng để phân thứ tự.

| Khoảng | Trước, giữa và sau |
|---|---|
| 0–6000 | Bốn hồ sơ → năm ứng viên phía hợp đồng → đánh dấu cả điều kiện ngày, gạch hai hợp đồng cũ. |
| 6000–10460 | Lần lượt đưa NV041, NV021 và NV001 vào bảng cùng đúng mã hợp đồng. Xem NV021 và HD2024-005 cùng chuyển ở 7700. |
| 10460–13370 | Bàn giao nguyên bảng trích 3 / 45 sang lương. |
| 13370–17070 | Đối chiếu MaNV và KyLuong → đánh dấu kỳ 09 đúng mã → gạch các dòng kỳ 08 và NV041. |
| 17070–20450 | NV021 giữ HD2024-005 và nhận lương 16457000 ở 17490. Tiếp theo NV001 giữ HD2024-018 và nhận 13285000 ở 19050. Cả hai nhận đúng kỳ 2026-09. |
| 20450–23360 | Bàn giao bảng trích 2 / 43, giữ mã hợp đồng và kỳ cho bước SELECT. |
| 23360–32010 | Thu kỳ lương → chuyển nguyên dòng NV001 → giữ ảnh kết quả đã xếp. |

## 3.7 · Self join, hai vai trò

- Cùng bảng `NhanVien` đọc dưới hai bí danh. `nv` trích ba hồ sơ `NV005`, `NV004`, `NV001` trong 48 hồ sơ, gồm `MaNV`, `HoTen`, `MaQuanLy`. `ql` trích `MaNV`, `HoTen` của ba hồ sơ ấy. Điều kiện là `ql.MaNV = nv.MaQuanLy`. Ở NV005, dùng giá trị `NV004` từ `nv.MaQuanLy` để dò `ql.MaNV`, đọc `Hoàng Minh Tuấn` từ `ql.HoTen`. Ở NV004, `nv.MaQuanLy` là `NULL`, `LEFT JOIN` vẫn giữ hồ sơ.
- Bảng trích 3 / 48 dòng kết có `MaNV`, `HoTen`, `MaQuanLy`, `MaNVPhiaQL`, `HoTenPhiaQL`. Hai cột phía `ql` hiện `NULL` khi NV004 tới. `SELECT` giữ cột tên từ `ql`, thu `MaNVPhiaQL` rồi `AS` đổi tiêu đề `HoTenPhiaQL` thành `QuanLyTrucTiep`. `ORDER BY` xếp theo `nv.MaNV` thành NV001, NV004, NV005 trong phần trích không liền kề.

| Khoảng | Trước, giữa và sau |
|---|---|
| 0–9000 | Vai trò hồ sơ → hai vai trò có bí danh → theo NV005 dò NV004, rồi hiện thêm đường NV001 dò NV005 qua đúng hai cột khóa. |
| 9000–11790 | NV005 vào cùng tên Hoàng Minh Tuấn từ dòng ql mang mã NV004, rồi NV001 vào cùng tên Vũ Thị Lan từ dòng ql mang mã NV005. |
| 11790–17820 | NV004 giữ mã quản lý trống → vào bảng → hai ô ql nhận NULL, bảng đi lên với đủ ba hồ sơ trích. |
| 17820–23770 | Thu mã phía ql → giữ tên ql và đổi tiêu đề trong cùng cột. |
| 23770–31170 | Nhấc NV001 rồi NV004 lên → giữ thứ tự cuối và hai giá trị quản lý NULL của NV004. |
