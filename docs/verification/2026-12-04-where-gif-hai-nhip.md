# Kết quả dựng GIF WHERE theo hai nhịp

## Kiểm kê

Rà 15 GIF gắn trong bài. Trong 11 GIF có bước `WHERE`, 8 cảnh cần đổi cách chuyển dòng gồm 2.2–2.5, 2.7–2.9 và 3.5. Bài 3.1–3.3 đã dùng hai nhịp và được xuất lại sau thay đổi helper. Bài 2.6 được xuất lại từ bộ dựng dùng chung. Phân công theo [kế hoạch](../superpowers/plans/2026-12-04-where-gif-hai-nhip.md).

## Kiểm source và ảnh

- Chrome kiểm đầu, giữa và cuối của ba scene riêng. 2.2 chuyển `NV002`, `NV003`, `NV020`; 2.3 chuyển `NV003`, `NV043`; 2.4 chuyển sáu hồ sơ đang làm. Nhịp đầu tô các dòng đạt, gạch các dòng trượt. Bảng đích giữ đủ cột và hiện các dòng cùng lúc.
- 2.3 giữ dấu đánh giá trên cả ô mã phòng và ô ngày. Nhịp đánh dấu nêu `NV002` trượt ngày, `NV030` trượt mã phòng. Nhịp chuyển vẫn hiện số đạt từng điều kiện và số đạt cả hai.
- Bộ dựng chung gom các thao tác hàng đạt thành một nhịp. Các thao tác chuyển cột, tính ô và sắp xếp đi theo cảnh đang có. Kiểm hồi quy bao phủ bốn bài dùng bộ lọc chung, trường hợp mã lặp và bảng sau `WHERE` của 3.5.
- Bài 3.5 lấy cặp trích từ MDX. `NV048` và `NV047` có `MaHD NULL`, giữ cả năm cột khi chuyển. Chrome xác nhận cả mười giá trị đang trượt ở khung giữa đều nằm trên một dòng. Việc nới và thu cột chỉ thuộc bố cục cảnh 3.5.
- Giải mã đủ 12 GIF, kiểm kích thước, lặp, hash và 65 ảnh PNG. Mỗi PNG trùng pixel với khung GIF tương ứng và poster trùng khung đầu. Xem khung đánh dấu, đang chuyển, đã tới và bước tiếp theo. Bản xem thử đi kèm skill 720 × 410 xuất 8,7 giây và đã đối chiếu hai bản source cùng hash.
- SQL và dữ liệu lấy từ `query` và `steps` trong MDX. Lượt này kiểm ở nguồn bài và ảnh dựng. SQL live nằm ngoài phạm vi thay đổi.

## Review tích hợp

Reviewer được cấu hình GPT-6.1 Terra, effort high và ngữ cảnh mới. Report giữ kết quả độc lập và giới hạn kiểm. [Report gốc](../reviews/2026-12-04-where-gif-hai-nhip-review.md)

Trong report gốc có một chỗ đọc nhầm `NV030` trượt cả hai điều kiện. Đối chiếu bảng `checks` và khung đánh dấu trong Chrome xác nhận `NV030` đạt khoảng ngày, trượt mã phòng và bị loại bởi `AND`. [Dữ liệu bước WHERE](../../src/content/lessons/2-3-and-or-in-between-like.mdx)

## Kiểm HTML và tương tác

- `npm test` đạt 650/650 trên 71 file. `npm run check` đạt với 0 lỗi, 0 cảnh báo, 7 gợi ý. `npm run build` tạo 204 trang và `npm run check:dist` kiểm 286 trang cùng 4.411 liên kết.
- Chrome preview xác nhận 12 trang tự phát, dừng bằng bàn phím, mở phần từng bước và hiển thị bảng kết quả. GIF và ảnh tĩnh từ trang có SHA-256 trùng với file trong repo.
- Ở 390 px, khung trang hiện có vẫn co vùng minh họa. Khi thử riêng khối ảnh 3.5 rộng 366 px, mở được bảng HTML và ảnh gốc 1080 px. Chế độ giảm chuyển động giữ ảnh bìa và cho phép chủ động phát.

## Phiên bản đã kiểm

Thời gian tính bằng mili giây từ đầu GIF. Hash HTML là bản Astro preview đã kiểm.

| Bộ ảnh | Khung / ms | Mốc đã trích | SHA-256 của GIF | SHA-256 của HTML |
|---|---:|---|---|---|
| 2-2-where | 40 / 14550 | 1900, 2100, 5600, 6600, 12400, 14450 | `b12a4c474921f8cecfbd3deb8e9f6746c3918e6d5b940bfe52803a5fc5ebe763` | `afcf57dffa73a5e146c215d0fea9b5f7ccd7434e8fadb084e9bfd633a3b18dbc` |
| 2-3-conditions | 40 / 15400 | 2050, 2150, 6100, 7000, 13200, 15300 | `ceca28265d20886a3d81a9b5e3ff0e0a396d667c6e44a044741e38798ffabc46` | `72d6152f5d1fbc1b23f2a26e0707c648ff688134c68141f3bc413a173d3b95c1` |
| 2-4-order-top | 102 / 31850 | 2250, 2350, 5900, 6600, 13000, 31750 | `44a653bb565831fce9d4314041c63579753ef66b6d84f15d926c8d4a7c669f1a` | `4828771c5e5b38f4a0da05399d61f4f8c5c7c00a95c1315979a6dac74ff3ba7c` |
| 2-5-null | 63 / 27100 | 2450, 3000, 5600, 6250, 10000, 27000 | `c95134cb9172941fce16f051dfd6208244510207d970b187fe5644903ff9233b` | `d9ded684dc1654aa8b62f8542d1374e69524bfe918a3a4e1ac0ff43b3dacf807` |
| 2-6-distinct | 98 / 25600 | 2450, 5050, 5850, 12800, 25500 | `118ad2984a44b37e5457baa20804096446af0c364c3b83ea8191f0c32d9ed12f` | `706dd757b39d9898d5713d195ebb6a5f79fdb8d999beef763a8245e73f4612b4` |
| 2-7-strings | 81 / 34300 | 2450, 3000, 5600, 6250, 10000, 34200 | `6830292e6e8ad1573313da087e696f49c6b33f4fe20a7484832a3fcc6758d994` | `78fdb16a3b7f14cced0b3615b2f3b247ae032e322b6616c5104ca4a446fa086e` |
| 2-8-dates | 62 / 25000 | 2450, 3000, 5600, 6250, 10000, 24900 | `6663423e9c6813a8a7dceea2a26d47a5d07b4cb3976fcc3b47083c86be18535b` | `d10580390507a84a4fedc6d9e7a89ca687aa7c1f972bb644dfffe7951a4b9609` |
| 2-9-case | 71 / 30100 | 2450, 3000, 5600, 6250, 10000, 30000 | `ec25897ecd87f6ba3db5d750f3f26ea7c4bc9f8b271e824fcf32e9eb90e55001` | `659ddab8d42ef0598b8c9ea81198d5a38e1cfdb87d398a0ed05210d43522668b` |
| 3-1-aggregate | 114 / 51600 | 2250, 2350, 5800, 6300, 11000, 51500 | `339dab2f5201ededec42a5369da4ab34ce1184b525c049c3738e6b4799abd63a` | `325ad49cb518cafee79718e642dcdbc945550a66b93f30b6c1b2e09199edcceb` |
| 3-2-group-by | 67 / 33200 | 1450, 1550, 5000, 5450, 10000, 33100 | `27d9cbf7a52261cf56000198d278a096525bf2fba5c63d57f6ceffed39d197e1` | `4f97934432f4f7e08cd84d0ba419921a439c1805aede3c71509c77de02297b11` |
| 3-3-having | 51 / 40300 | 3250, 3350, 6800, 7250, 15700, 40200 | `c8d4a9a76624c02783f48e1025dbb8bce9bddb348ae89648a1fc522ade5f3f81` | `26b037610412fe0be7c6b355181725dfa96e1c224a1d3fb773716216fb8f77c7` |
| 3-5-left-join | 76 / 31500 | 16400, 16600, 20000, 20500, 24000, 31400 | `b8daa8c76ea6dc7e937614b68e5a41c1f6446330b5f6442452b48f41059584af` | `8bb66db185ad44b7722863deab1b8771dc342db4e6046a628d875216e8451813` |

## Chuyển nguyên bảng ở bài 2.2

Lượt áp dụng quy ước §2.6a bổ sung nhịp chuyển bảng giữa `WHERE` và `SELECT` trong [scene bài 2.2](../../scripts/animations/where-scene.html). Bảng `Sau WHERE` trượt từ phải sang trái cùng tiêu đề, nhãn phạm vi, ba dòng và năm cột. Ví dụ dùng cùng một phần trích ở hai bước. `SELECT` bắt đầu sau khi bảng tới vị trí đầu vào.

- **Mã dựng và GIF.** Chrome kiểm vị trí đầu, giữa, cuối và đối chiếu toàn bộ ô dữ liệu. GIF xuất ở 1080 × 540, lặp, 54 khung trong 16.800 ms. Đã xem khung 8.640 ms ở bề rộng 720 px và đối chiếu các ảnh tĩnh tại 0, 6.600 và 14.650 ms với GIF đã mã hóa.
- **HTML và tương tác.** 38 test liên quan đạt. Build và `check:dist` đạt. Chrome preview tải đúng byte của GIF mới, phát và dừng bằng bàn phím, mở đủ ba bước và ảnh tĩnh, hỗ trợ giảm chuyển động, phần đọc khi tắt JavaScript và thử lại khi GIF tải lỗi. Ở 390 px, khung trang vẫn co vùng bài. Khi kiểm riêng khối minh họa, bảng HTML và liên kết ảnh gốc đọc được.
- **Phiên bản hiện tại của 2.2.** SHA-256 GIF `62ccaea1579bb01e4445f3a45fc1e0829ffe8f43f10ae52576d6e1f16bf8ad64`, manifest `277c52fdd8aac6feced912dd9d5e91fb2ab7fc077efbde8dd4e439b0aaab0fb2`, HTML đã kiểm `336e91edff443a940ccb6ced7a9f03990bbbc6fdc6f6b14e99a1878b5b5f3bea`. Dòng 2.2 ở bảng trên ghi phiên bản trước khi thêm nhịp chuyển bảng.
