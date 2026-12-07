# Phiếu cảnh GIF 3.8–3.10

Cả bốn unit rộng 1080 px, dùng `select.css` cho nền tím, hồng đánh dấu mệnh đề đang xét và xanh ngọc cho đường đối chiếu. SQL và lời dẫn neo ở trên bảng. Bảng dùng Be Vietnam Pro, các mã và SQL dùng JetBrains Mono. Vùng nội dung bắt đầu cách mép trái 26 px. Tiến độ biến đổi dòng/cột đi theo khóa, với hàm hòa trộn `p²(3−2p)`. Cảnh tĩnh có 2 vị trí, cảnh chuyển động có 9 vị trí, 7 vị trí giữa giữ 100 ms mỗi vị trí. Mốc kết thúc bên dưới tính theo GIF đã xuất, đơn vị ms.

## 3.8 · Hai nhánh UNION và UNION ALL

Hai unit dùng cùng SQL nhánh và cột `MaNV`. Đơn đã duyệt trong tháng 9/2026 có 9 dòng, trích theo thứ tự minh họa `NV013, NV005, NV012`. Chấm công cùng tháng với giờ vào sau 08:00 có 76 dòng, trích `NV001, NV005, NV017, NV017`. `NV005` đến từ mỗi nhánh một lần. `NV017` đến riêng 19 lần từ chấm công. Cảnh giữ hai trong 19 lần để biểu diễn việc giữ/bỏ lặp. Bảng HTML gốc của UNION giữ 10 mã đã kiểm từ trước, nên không chứa `NV017`; GIF dùng hai dòng đã kiểm từ tập nhánh đầy đủ. Các bản lặp trong cảnh có khóa riêng gồm nhánh và vị trí phần trích.

Khung cao 720 px. Bảng đơn và chấm công neo hai bên, mỗi bên rộng 252 px. Vùng đích nằm giữa. Dòng bay xanh từ nguồn đơn và tím từ nguồn chấm công, vào đúng vị trí của phần trích `NV013, NV005, NV012, NV001, NV005, NV017, NV017`. Bảng đích giữ vị trí khi các nhánh rời khung. Chỉ cảnh có `ORDER BY` cam kết thứ tự. Ảnh cuối của mỗi unit hiển thị một phần trích theo mã, không nêu đây là các dòng đầu của toàn bảng.

| Unit và cảnh | Giữ đầu/cuối | Kết thúc | Bàn giao và mốc giữa |
|---|---:|---:|---|
| Cả hai · SELECT đơn | 800/1300 | 2100 | 3 trong 9 dòng, giữ nguyên sang nhánh chấm công |
| Cả hai · SELECT chấm công | 800/1700 | 4600 | Hai bảng nguồn độc lập, 4 trong 76 dòng ở nhánh phải |
| Cả hai · Chồng phần trích | 600/1500 | 7400 | Tại 5520, 7 bản ghi di chuyển từ hai hướng. Khi tất cả vào đích, nhãn đích hiện 7 trong 85 dòng |
| UNION · Gạch bản lặp | 800/1550 | 9750 | Gạch `NV005` nhánh chấm công và bản trích thứ hai của `NV017` |
| UNION · Thu bản lặp | 600/1200 | 12250 | Tại 10670, bản lặp còn một phần chiều cao và `NV017` giữ lại dồn lên. Bàn giao `NV013, NV005, NV012, NV001, NV017`, trích 5 trong 41 mã |
| UNION · ORDER BY | 600/2600 | 16150 | Tại 13170, `NV001` đang lên đầu. Cuối cảnh `NV001, NV005, NV012, NV013, NV017` |
| UNION ALL · Giữ bản lặp | 800/700 | 8900 | Giữ đúng 7 dòng trích và 85 dòng thật |
| UNION ALL · ORDER BY | 600/2600 | 12800 | Tại 9820, `NV001` và một `NV005` đang đổi chỗ. Kết thúc `NV001, NV005, NV005, NV012, NV013, NV017, NV017` |

## 3.9 · IN lấy mã từ DonNghiPhep

Khung cao 615 px. Bảng ngoài neo bên trái, rộng 620 px và giữ ba cột `MaNV, HoTen, MaPB`. Bảng hồ sơ trích 5 trong 48 dòng theo thứ tự minh họa `NV001, NV012, NV005, NV013, NV047`, giữ thứ tự tương đối khi lọc. Vùng phải có đủ 9 mã từ câu con, trình bày dạng lưới để đọc gọn `NV005, NV012, NV013, NV016, NV022, NV024, NV027, NV032, NV037`. Phép kiểm nối các ô mã bằng nhau, tô xanh đồng thời cả dòng đạt và gạch dòng trượt. Không kéo bản ghi từ câu con sang bảng hồ sơ. Trường hợp `EXISTS` vẫn ở phần vận dụng.

| Cảnh | Giữ đầu/cuối | Kết thúc | Bàn giao và mốc giữa |
|---|---:|---:|---|
| FROM hồ sơ | 800/1100 | 1900 | Giữ điểm neo, 5 trong 48 hồ sơ |
| WHERE · Dựng tập mã | 800/1350 | 4050 | Làm nổi SQL câu con và hiện đủ 9 mã ở bên phải |
| WHERE · Soi IN | 600/1500 | 6850 | Tại 4970 thấy đường đối chiếu của `NV005`, `NV012`, `NV013`. `NV001` và `NV047` bị gạch |
| WHERE · Thu dòng trượt | 600/950 | 9100 | Tại 7770 dòng trượt còn mờ và thấp hơn, dòng đạt dồn lên. Giữ `NV012, NV005, NV013`, trích 3 trong 9 hồ sơ |
| SELECT | 800/700 | 10600 | Ba cột giữ nguyên, xóa dấu kiểm |
| ORDER BY | 600/2650 | 14550 | Tại 11520, họ tên và mã phòng đi cùng khóa. Kết thúc `NV005, NV012, NV013` |

## 3.10 · Câu con tương quan trong SELECT

Khung cao 550 px. Bảng ngoài neo trái, rộng 620 px, trích `NV047, NV021` từ 48 hồ sơ với `MaNV, HoTen, MaPB` trong 12 cột nguồn. Ở đây đặt `NV047` lên trước để thấy phép sắp cuối thay đổi vị trí. Cột mới mở ở bên phải. Đầu vào phải hiện `MaHD, MaNV` của đúng người được ghim. `NV021` có đủ `HD2021-001, HD2021-002, HD2024-005`. `NV047` có bảng rỗng với tiêu đề cột. Đường nối từ khung đầu vào có tên hàm `COUNT(hd.MaHD)`. Giá trị chuyển trong khe 150 px trước khi vào cùng đường cơ sở của hàng đích. Thu `MaPB` khi cả hai ô đã có giá trị. Sau đó đổi tên và sắp hai dòng.

| Cảnh | Giữ đầu/cuối | Kết thúc | Bàn giao và mốc giữa |
|---|---:|---:|---|
| FROM | 800/900 | 1700 | Hồ sơ giữ hàng và khóa |
| SELECT · Mở ô đếm | 600/350 | 3350 | Tại 2620 cột COUNT đang mở, giữ cả `MaPB` |
| SELECT · Ghim NV021 | 800/1150 | 5300 | Ba hợp đồng cùng mã ở vùng nguồn |
| SELECT · Đếm 3 | 600/1250 | 7850 | Tại 6220, số `3` ở ngoài bảng trên đường cơ sở NV021. Tới đích rồi mới hiện số trong ô |
| SELECT · Ghim NV047 | 800/1150 | 9800 | Giữ `3` ở NV021. Bảng hợp đồng của NV047 rỗng |
| SELECT · Đếm 0 | 600/1250 | 12350 | Tại 10720, số `0` đang đi tới ô NV047. Hai ô có đủ số sau pha này |
| SELECT · Thu MaPB | 600/800 | 14450 | Tại 13270, `MaPB` đang hẹp dần và cả hai số vẫn đúng hàng |
| SELECT · AS | 600/350 | 16100 | Tại 15370 đang giao chữ trên cùng ô tiêu đề. Bàn giao `MaNV, HoTen, SoHopDong` |
| ORDER BY | 600/2650 | 20050 | Tại 17020, `NV021` đang lên đầu với tên và số `3`. Sau đó đến `NV047 → 0` |
