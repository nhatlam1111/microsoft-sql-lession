# Kết quả cập nhật cảnh SELECT trong GIF SQL Server

Đã dựng lại 12 bộ ảnh của 2.2–2.9 và 3.3–3.6 theo [kế hoạch](../superpowers/plans/2026-12-04-select-gif-dong-thoi.md) và quy ước §2.6a. Bài 2.1 là mẫu đối chiếu. Các cảnh chọn cột chuyển cả nhóm trong một nhịp. Các bài 2.7 và 2.9 có một cột sao chép trong ảnh trích và được xuất lại cùng bộ dựng 2.5–2.9.

## Kiểm nguồn và SQL

- Chrome xác nhận ở 2.2–2.4 có bốn cột được đánh dấu ở đầu cảnh và bốn lớp chuyển động trong cùng khung giữa. Các ô ở đích chỉ hiện sau khi cột tới, rồi tiêu đề được đặt bằng `AS`. Mẫu kiểm có `NV020`, `NV003`/`NV043` và cặp `NV044`/`NV040`.
- Kiểm hồi quy của 2.5–2.9 xác nhận các nhịp chuyển cột, tính từng ô và sắp xếp giữ đúng thứ tự. Kiểm 3.3–3.6 xác nhận ánh xạ cột, dòng, bí danh `SoHoSo` và dữ liệu `NV021` qua hai bước JOIN. Kiểm liên quan đạt 43/43, và bộ đầy đủ đạt 644/644 trên 71 file. Lượt này chạy nhóm kiểm liên quan trên bộ tài nguyên hoàn chỉnh; trong từng đợt đã chạy kiểm trước và sau thay đổi tương ứng qua Chrome hoặc Vitest.
- Câu truy vấn và dữ liệu trong GIF lấy từ `query` và `steps` của MDX hiện có. Lượt này đối chiếu với nguồn bài. Kiểm SQL live không thuộc phạm vi thay đổi chuyển động.

## Kiểm GIF

Pillow giải mã đủ 12 GIF, xác nhận mode lặp, kích thước, SHA-256 từng ảnh, poster ở khung đầu và 66 ảnh PNG khớp pixel với khung trong GIF. Đã đối chiếu các khung dựng trước, giữa và sau chuyển động, gồm biệt danh ở đích, kết quả tính và thứ tự dòng. Trong 3.6 đã kiểm Chrome rằng mã nhân viên, mã hợp đồng, kỳ lương và số tiền ở các bảng giữ được trên một dòng. Trọng số cột ở cảnh 3.6 được điều chỉnh để tránh ngắt các giá trị này.

## Kiểm HTML và tương tác

- `npm run check` hoàn tất với 0 lỗi, 0 cảnh báo và 8 gợi ý. `npm run build` hoàn tất 204 trang. `npm run check:dist` kiểm 286 trang và 4.411 liên kết.
- Chrome trên Astro preview tải đúng GIF và ảnh tĩnh của cả 12 trang theo SHA-256, giải mã được GIF, tự phát khi cuộn tới và dừng bằng bàn phím. Mở **Xem từng bước** bằng bàn phím, đối chiếu chỉ số bước của ảnh tĩnh và kiểm bảng kết quả HTML hiện dữ liệu.
- Khung trang ở 390 px vẫn co vùng bài, như ghi ở [lượt thí điểm 2.1](2026-12-04-select-animation.md). Ở 390 px, kiểm riêng khối ảnh 3.6 rộng 366 px. Khi bật giảm chuyển động, khối hiển thị bìa và có thể chủ động phát. Liên kết mở ảnh tĩnh gốc 1080 px và bảng HTML có thể đọc.

## Review và xử lý

Reviewer mới được cấu hình GPT-6.1 Terra, high, ngữ cảnh mới. Finding P2 về nguồn của `HoTen` và `LoaiHD` ở 3.6 được xử lý bằng cách dùng chung bảng bốn cột giữa cuối JOIN hợp đồng và đầu JOIN lương. Loại hợp đồng xuất hiện ở nguồn và đi cùng mã hợp đồng tại bước ghép. Kiểm hồi quy đã bắt lỗi cũ rồi đạt sau sửa. Hai ảnh tĩnh đối chiếu danh mục và phạm vi JOIN của 3.4 được giữ trong bộ dựng mới. [Report gốc](../reviews/2026-12-04-select-gif-dong-thoi-review.md)

## Phiên bản đã kiểm

Mốc dưới đây tính từ đầu GIF. Các mã SHA-256 cố định phiên bản ảnh và HTML tại lần kiểm. Khi nguồn dựng, dữ liệu bước hoặc phần hiển thị đổi, kiểm lại phần phụ thuộc tương ứng.

| Bộ ảnh | Khung / ms | Mốc đã trích (ms) | SHA-256 của GIF | SHA-256 của HTML |
|---|---:|---|---|---|
| 2-2-where | 57 / 17030 | 10000, 10200, 11230, 11950, 14650, 16900 | `6299bd420440a81e0fb427183d9622cc79a3a897bdff5715cc29971a886da701` | `afcf57dffa73a5e146c215d0fea9b5f7ccd7434e8fadb084e9bfd633a3b18dbc` |
| 2-3-conditions | 56 / 22750 | 15400, 15600, 16600, 17320, 20100, 22600 | `47d4c37ad5e48cf1b33500c82767e538e92a2cc164f2241fa44fb9a94bf8fac7` | `72d6152f5d1fbc1b23f2a26e0707c648ff688134c68141f3bc413a173d3b95c1` |
| 2-4-order-top | 149 / 39650 | 15700, 15800, 16850, 17570, 20330, 39500 | `d9b0dd66a3c7e4f80405c4901190a46a67559a879593354caf2fd92c7d756fb0` | `4828771c5e5b38f4a0da05399d61f4f8c5c7c00a95c1315979a6dac74ff3ba7c` |
| 2-5-null | 74 / 29900 | 11400, 12850, 13950, 14750, 15950, 17650, 18150, 19850, 23050, 29800 | `4c364df5c3c12d5ba938920fb8504bdc558136ff7175b1f85fcd6e31aa0593b3` | `d9ded684dc1654aa8b62f8542d1374e69524bfe918a3a4e1ac0ff43b3dacf807` |
| 2-6-distinct | 98 / 25600 | 2500, 3950, 5050, 5850, 25500 | `118ad2984a44b37e5457baa20804096446af0c364c3b83ea8191f0c32d9ed12f` | `706dd757b39d9898d5713d195ebb6a5f79fdb8d999beef763a8245e73f4612b4` |
| 2-7-strings | 91 / 35800 | 10100, 11550, 12350, 12850, 15150, 16850, 17350, 19650, 21350, 21850, 23550, 24050, 25750, 28950, 35700 | `9c8a95c65cab0a0a93b5152f7d592b42a142d4d1510a23786ee9003917b3ad8a` | `78fdb16a3b7f14cced0b3615b2f3b247ae032e322b6616c5104ca4a446fa086e` |
| 2-8-dates | 74 / 29100 | 12700, 14150, 15250, 16050, 17250, 18950, 19450, 21150, 29000 | `506ce0adbe912c2c3b718e33618b0118a53aa819cc49226f3298d61a3d93793d` | `d10580390507a84a4fedc6d9e7a89ca687aa7c1f972bb644dfffe7951a4b9609` |
| 2-9-case | 91 / 32800 | 11300, 12750, 13550, 14050, 15750, 16250, 17550, 19250, 19750, 21050, 22750, 25950, 32700 | `e5432e0ffd6bd29daca2353fb989d92598e09a74d07471eaa858df5f9742031c` | `659ddab8d42ef0598b8c9ea81198d5a38e1cfdb87d398a0ed05210d43522668b` |
| 3-3-having | 51 / 40300 | 26000, 30200, 31100, 31600, 33700, 40200 | `c8d4a9a76624c02783f48e1025dbb8bce9bddb348ae89648a1fc522ade5f3f81` | `26b037610412fe0be7c6b355181725dfa96e1c224a1d3fb773716216fb8f77c7` |
| 3-4-inner-join | 110 / 36050 | 7500, 20800, 21000, 21950, 22400, 35900 | `93ea350fb662a9f6f08307ea2ae4cdb15b01517ba81a79e417d2efaafd668bab` | `b989cdc6f9f9274251e9f14f17e7a1deb56a0004bdc956a18c0d2ec439df3f1e` |
| 3-5-left-join | 85 / 32600 | 16400, 23400, 23700, 24600, 25100, 32500 | `13ed70b1ee22486effcdbc0f21513ba2c7572f5d6ea19ed097d0321a31d4e2d2` | `183e4b36adf6fb44be7933942f32d23647b7f352ea0cdc1771fcc5a9f1e867fa` |
| 3-6-multi-join | 54 / 18500 | 11600, 11800, 12700, 13100, 18400 | `9e1148687811ed6ff955d251c1cc5d173ffc0b45902b4e86df6f6c8545023494` | `e42d8f68b4aa36be6b33c21ac88a8756298ba2a1659ce882d2a522df52b51deb` |
