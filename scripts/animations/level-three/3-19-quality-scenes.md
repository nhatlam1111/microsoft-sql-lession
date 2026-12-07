# Phiếu cảnh bài 3.19

Ba câu `SELECT` trong mục **Câu lệnh cho tình huống** của [bài 3.19](../../../src/content/lessons/3-19-soi-chat-luong-du-lieu.mdx) có ba player. Có thể dựng lại từng bộ bằng `node scripts/animations/render-level-three.mts <mã>` từ gốc kho. Dữ liệu trong `steps` cung cấp các bảng HTML và các hàng cho ảnh. [Bằng chứng SQL chỉ đọc](../../../docs/verification/2026-12-06-gif-dot-10b-evidence.json) ghi cột, tổng và khóa mẫu đã đối chiếu.

Các cảnh dùng canvas nền tối rộng 1080 px, Be Vietnam Pro cho lời dẫn, JetBrains Mono cho SQL và ô bảng. SQL nằm ở trên, ghi chú ở giữa SQL và bảng. Góc trái của thẻ bảng giữ nguyên qua các cảnh. Các dòng cao 34 px, thanh tiêu đề cột cao 34 px. Khi đổi thứ tự, các ô trên cùng dòng đi cùng nhau. Khi lọc, giữ vệt gạch trên dòng bị loại cho đến khi dòng thu hết. Mốc dưới đây tính từ đầu ảnh đã mã hóa, khoảng kết thúc tính đến mốc kế tiếp. Chuyển động lấy chín vị trí và nội suy theo `3p² − 2p³`. Các cảnh tĩnh giữ cùng một vị trí. Nền, font và bộ dựng dùng chung của cấp 3.

## `3-19-duplicate-ids`

Canvas 1080 × 590. Nguồn `NhanVien` có 48 hồ sơ, mọi trạng thái. Trích `NV015`, `NV016`, `NV038` theo thứ tự đó. MaNV là khóa di chuyển. CCCD che tám chữ số đầu trong ảnh và ba bảng HTML đầu. `GROUP BY` và `HAVING` luôn dùng số đầy đủ. Có đủ thành viên của hai nhóm minh họa. Một nhóm có `NV015` và `NV038`, một nhóm chỉ có `NV016`. Dòng `[… còn 45 nhóm khác]` đứng ngay dưới phần trích. Cả 46 nhóm đơn có số đếm 1. Hai cột bảng HTML cuối giữ nguyên kết quả SQL đã có trong bài.

| Khoảng (ms) | Trạng thái, hành động và bàn giao |
|---|---|
| 0–2500 | `FROM NhanVien` giữ cố định ba hồ sơ với `MaNV`, `SoCCCD`. |
| 2500–5100 | `GROUP BY SoCCCD` đưa khóa qua trái. 3500 ms là khung cột đang đổi chỗ. Giữ cả ba hồ sơ và giá trị. |
| 5100–7800 | `NV038` tiến lên cạnh `NV015`, mang theo cả khóa và mã. 6100 ms thấy dòng đang đi. Thứ tự mới là `NV015`, `NV038`, `NV016`. |
| 7800–10850 | Gộp ô khóa ở 8800 ms. Hai hồ sơ cùng số vẫn hiện riêng cạnh khóa chung. |
| 10850–13650 | Mở cột `COUNT(*)`, đánh dấu `+1` trên ba mã. Giữ hai nhóm và ba dòng chi tiết. |
| 13650–17250 | Chèn dòng tính dưới từng nhóm. 14650 ms còn thấy cả thành viên và dòng tính đang mở, với ô khóa gộp giãn theo. Đến 16400 ms đọc rõ số 2 và 1. |
| 17250–20050 | Thu dòng hồ sơ và cột `MaNV`. 18250 ms vẫn trông thấy chi tiết đang mờ đi. Giữ hai dòng nhóm để xét. |
| 20050–23050 | `HAVING COUNT(*) > 1` tô nhóm đếm được 2, gạch nhóm đếm được 1. Giữ đủ lâu để đọc phép so sánh. |
| 23050–25900 | Thu nhóm bị gạch. 23750 ms nhóm đó còn một phần chiều cao. Nhãn chuyển thành một nhóm trong 47. |
| 25900–28900 | `AS [SoHoSo]` đổi tên cột, giữ nguyên giá trị 2 và vị trí dòng. |
| 28900–32600 | `ORDER BY SoCCCD ASC` giữ vị trí của dòng duy nhất. Đọc `SoCCCD`, `SoHoSo`, 1 nhóm và 2 hồ sơ ở lần giữ cuối. |

## `3-19-missing-email`

Canvas 1080 × 530. `NhanVien` có 48 hồ sơ. Trích theo thứ tự minh họa `NV043`, `NV045`, `NV046`, `NV044`; cả 46 email có chữ được che nếu hiện trên bảng. `NV045` (`KD`) và `NV044` (`VH`) thực sự là `NULL`. Hai hồ sơ đối chứng có nội dung. Từ đầu đến cuối giữ khóa `MaNV`, `MaPB` và dữ kiện `Email` thật của các hồ sơ được giữ. Các cột phụ `IS NULL`, `TRIM = ''`, `OR` chỉ hiện lúc soi. Không thêm dòng rỗng hoặc dòng toàn dấu cách vào dữ liệu thật.

| Khoảng (ms) | Trạng thái, hành động và bàn giao |
|---|---|
| 0–2650 | `FROM NhanVien` hiện bốn hàng và ba cột. |
| 2650–5950 | Mở `IS NULL`. 3650 ms cho thấy cột đang hiện bên các hàng, hai trường hợp `NULL` nhận Đúng. |
| 5950–9350 | Mở `TRIM = ''`. 6950 ms thấy `UNKNOWN` cho hai `NULL`; hai email có chữ là Sai. |
| 9350–12500 | Thêm `OR` ở 10350 ms. Các kết quả `Đúng OR UNKNOWN` cho Đúng. |
| 12500–15500 | Tô hai dòng đạt, gạch hai dòng bị loại. Đọc cả ba cột điều kiện ở 14900 ms. |
| 15500–18350 | Thu `NV043`, `NV046` tại chỗ. 16250 ms thấy hai dòng bị gạch đang mờ và `NV045`, `NV044` dồn lên, kèm mã phòng và `NULL`. |
| 18350–20950 | 19350 ms ba cột soi đang thu. Bàn giao ba cột dữ liệu cho `SELECT`, thứ tự giữ nguyên. |
| 20950–23050 | `SELECT MaNV, MaPB, Email` giữ cả ba cột trên các dòng đã lọc. |
| 23050–27250 | `ORDER BY MaNV ASC` đưa nguyên `NV044` lên trước `NV045`. 24050 ms thấy cả ba ô trên cùng dòng đang đi. Khung cuối có hai hồ sơ, cả hai `NULL`. |

## `3-19-date-order`

Canvas 1080 × 483. `HopDong` có 55 hợp đồng, mọi trạng thái. Trích `HD2015-001` (kết thúc `NULL`), `HD2021-001` (kết thúc sau ngày bắt đầu) và `HD2025-003` (đảo ngày) theo thứ tự đó. Khóa `MaHD` gắn với `MaNV` và hai ngày. Tỉ lệ cột 1,15 / 1 / 1,15 / 1,25 giữ nguyên qua cả bốn bước. Câu lệnh dùng dấu `<`. Trường hợp hai ngày bằng nhau được giải thích trong bài và kiểm bằng fixture.

| Khoảng (ms) | Trạng thái, hành động và bàn giao |
|---|---|
| 0–2700 | `FROM HopDong` hiện `MaHD`, `MaNV`, `NgayBatDau`, `NgayKetThuc` của ba hợp đồng. |
| 2700–5450 | `WHERE` chỉ cột ngày kết thúc và giải thích `NULL` cho `UNKNOWN`. Cả ba dòng đứng yên. |
| 5450–8450 | Tô `HD2025-003`, gạch hai dòng đối chứng. 7850 ms thấy mốc 28/02 trước 01/03 trên cùng dòng. |
| 8450–11300 | Thu hai dòng bị gạch. 9150 ms còn vết hai dòng cũ, hợp đồng đạt đang dồn lên trong bảng. |
| 11300–13650 | `SELECT` giữ đủ bốn cột của `HD2025-003`. |
| 13650–17350 | `ORDER BY MaHD ASC` giữ vị trí. Khung cuối có một hợp đồng, cùng `MaNV` và hai ngày gốc. |
