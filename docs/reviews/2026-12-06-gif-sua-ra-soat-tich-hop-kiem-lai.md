# Kiểm lại ba finding JOIN tích hợp

Chỉ kiểm ba finding 3.4, 3.6 và 3.15 trong report gốc; không kiểm lại bộ dựng, SQL, HTML hoặc UI. GIF ở `temp/gif-fix/integration/recheck`, `temp/gif-fix/join/round-two` và `public/lesson-animations` có cùng SHA-256 theo từng bài:

| Bài | SHA-256 GIF |
|---|---|
| 3.4 | `ffa1e2aaa1de9d3429849cd9b02cdb4ddd609725b16ae3a44da70d6e41d8399f` |
| 3.6 | `640e1860af30564bf2f1d4ed35173c69a7797b4eaa44679ab1e99f56479fa2a5` |
| 3.15 | `ba1dfda966fd93caf4d831a66adad6596d51ba67b70a6a1ba1c541210cf1bdeb` |

## Kết quả

**Đã xử lý phần chồng nhiều cặp; còn che khuất cặp đang di chuyển.** Source nay có một cảnh cho mỗi cặp, ghi mã và tên tương ứng; các khung 720 px đại diện cho thấy từng cặp tách biệt. Ví dụ: 3.4 tại 8.680 ms là NV005/KT/Kế toán; 3.6 tại 7.700 ms là NV021/HD2024-005 và tại 17.490 ms là cùng hợp đồng với lương kỳ 2026-09; 3.15 tại 7.610 và 8.760 ms lần lượt là NV001 kỳ 09 và 08 cùng phòng KT. Các hàng đến đích trong các khung dừng đã xem giữ đúng dữ liệu và nhãn số cặp; 3.15 cho thấy đủ tám cặp ở khung dừng.

Tuy nhiên yêu cầu theo dõi liên tục vẫn chưa đạt: tự giải mã các GIF mới và xem ở 720 px cho thấy ở 3.4 **8.980 ms**, NV005, KT và Kế toán mất dưới vùng tiêu đề/header khi bảng đích còn trống; ở 3.6 **17.790 ms**, các token NV021, HD2024-005 và lương kỳ 09 cũng biến mất dưới header trước khi hiện tại hàng đích; ở 3.15 **13.930 ms**, token NV039, kỳ và IT gần như bị header che trong khi nhãn vẫn ghi 7/8 cặp. Source `scene.html` đặt header/ô kết quả ở lớp trên `.token`, giải thích hiện tượng; đây là lỗi còn lại về khả năng thấy đường đi, không phải chứng cứ sai dữ liệu cuối. Đề nghị điều chỉnh đường đi/lớp hoặc chuyển động để các giá trị chính vẫn phân biệt được qua các frame trung gian mà vẫn bảo vệ nhãn, rồi kiểm lại toàn bộ frame của các nhịp liên quan.

## Bằng chứng và giới hạn

Đã đọc ba story hiện tại và `scene.html`, tự xem 12 khung mẫu trong `round-two` cùng ba khung giải mã trực tiếp từ GIF candidate tại các mốc nêu trên; đọc thêm geometry do tác giả cung cấp để chọn mốc, không coi geometry là phép kiểm độc lập. Đã tự tính hash GIF ở ba vị trí. Hash source lúc kiểm: `scene.html` `2dcf82f3572ca854db2c8daa4735a28b2f7fab1825e6e064ec916a36b6afe1ca`; 3.4 `f19bf8418af0d5513305dcae9a9d0c5a414437028a8069b4201279fb9c07e63e`; 3.6 `37b7c8e1541bb70620cdd0a5476b7221b3497e7e91d61b937596d5967f58ec20`; 3.15 `27a252808011b0b7ff8f3207d0221db7be2a2a2ca48db735d4f412d450f2d0dd`.

Không tự dựng lại hoặc xác minh mọi frame, truy vấn live, thiết bị 390 px hay tương tác. Kết luận chỉ áp dụng GIF và source có hash trên; cần kiểm lại sau sửa.

## Kiểm lại sau sửa lớp và nhãn

Đã tự giải mã GIF mới trong `temp/gif-fix/join/round-three` ở đúng ba mốc bị che: 3.4 tại 8.980 ms đọc được NV005, KT và Kế toán; 3.6 tại 17.790 ms đọc được NV021, HD2024-005, kỳ 2026-09 và 16457000; 3.15 tại 13.930 ms đọc được IT, NV039, kỳ 2026-09 và 15693000. Tiêu đề và số cặp trong từng khung hiện phía trên SQL và đọc được. Các khung đến tương ứng 9.180, 17.990 và 14.430 ms cho thấy giá trị vào đúng hàng và nhãn đổi số chính xác. Không còn finding che token tại ba mốc đã nêu.

SHA-256 GIF đã xem: 3.4 `5b4acd44d9f3cf4c0f986b289fe421ba37c1a33787e766526e2d0d622d3f0635`; 3.6 `a174f2dce0cf20585364ac3f8fc4c2229d248fca5daf079b946a660ec2094bad`; 3.15 `cfc2111df585bf39ae7b7451b23fc5498c336f4e892da4b254a6f9ec0d74199c`. SHA-256 `scene.html`: `9851a88bebb68d5d6f53cf96c57da278c7aedd408b6c1ff1f14df7fca23b3362`. `scene.html` đã bỏ lớp trên của ô đích và chuyển nhãn ra trên SQL ở cảnh có chuyển vào bảng.

Đã tính hash cả ba GIF trong `temp/gif-fix/integration/final-stage`: từng tệp khớp SHA-256 preview tương ứng ở trên. Phạm vi kết luận là sáu khung tự xem và source nêu trên; geometry 182 frame do tác giả cung cấp không phải kiểm độc lập, không dùng kết luận này thay kiểm toàn timeline hay UI.
