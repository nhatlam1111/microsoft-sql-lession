# Review tích hợp WHERE hai nhịp — 04/12/2026

## Finding

Không phát hiện lỗi có thể chứng minh trong phạm vi kiểm độc lập dưới đây. Kết luận này không thay kiểm GIF ở khung giữa, UI hoặc SQL live.

## Phạm vi và phiên bản

Review độc lập diff working tree trên HEAD `507b2aefac38c4846c0c2df22ee9bae65b0c2761`, theo kế hoạch `docs/superpowers/plans/2026-12-04-where-gif-hai-nhip.md` và quy ước §2.6a, §4.5. Đây là review tích hợp ảnh động, không review lại nội dung từng bài hoặc từng đề: không có diff dưới `src/content/lessons` và `src/content/exercises`. Cấu hình reviewer được giao là `gpt-6.1-terra`, effort `high`, ngữ cảnh mới; công cụ trong phiên không cung cấp bằng chứng để xác nhận model thực tế.

Để nhận diện snapshot đang đọc, SHA-256: `where-scene.html` 1f7fdc70f65934fe33c410f13d81f3cb6461a464f4258352caef57de2d14dfa0; `conditions-scene.html` 3ad408c934afaf03bfa9de2c90040bde5941da1ca2a2c1de4ece3886dc94b006; `order-top-scene.html` f6332cfaf516757b46ec03851dd70298541cc19422031dce20827e3c3aa288ab; `render-flow.mts` 9cf305d700560ede2d97230cced430e9799b7a736e9537f1dc443612370877af; `filter-scenes.mts` e1549b40f5c62a79cb32814bdc4249fbde51777fef229b494c55f692c2093924; `3-5-left-join.mts` fe6b457599a0e34fcfff0e2937dcd8b11305176e091d2412bfd01dfa6455fedc; `animated-flow.test.ts` 56ec3b4c5f8dc30584c6336f68f303574815518805ca90d3b678dca1fce5762a. Các file khác xác định theo diff working tree tại thời điểm review; thay đổi sau đó cần kiểm lại phần phụ thuộc.

## Điều tự kiểm được

- Source ba scene 2.2–2.4 đánh dấu đồng thời trước khi chuyển; dòng đạt dùng chung tiến độ, đích chưa hiện dữ liệu trước khi hoàn tất. Cảnh 2.3 tô riêng hai ô điều kiện theo kết quả kiểm, và ghi lý do trượt; ảnh `where.png` thể hiện NV002 sai ngày, NV030 sai cả phòng và ngày, NV003/NV043 đạt cả hai. Ảnh tĩnh 2.4 giữ sáu dòng và loại NV020.
- `storyboard.mts` gom các dòng WHERE đạt thành một nhóm; `render-flow.mts` đánh dấu cả dòng đạt/trượt ở đầu và chuyển nhóm đạt cùng tiến độ, không hiện nội dung đích trước khi xong. Đã xem ảnh `where.png` của 2.5, 2.7, 2.8, 2.9: số cột và dòng trích trong ảnh đích khớp ảnh nguồn tại các cảnh đó.
- `batchWhere` đối chiếu toàn dòng theo thứ tự, không chỉ theo MaNV; test source có mẫu khóa lặp với MaHD khác nhau. Ở 3.5, hai dòng NV048/NV047 giữ `MaHD = NULL` cùng các cột đầu vào trong WHERE; `step-3.png` và `step-4.png` đã xem giữ dữ liệu qua SELECT và bỏ cột MaHD khi chọn bốn cột.
- Ba cặp file skill preview/reference thay đổi ở `.agents` và `.claude` có SHA-256 trùng nhau theo từng cặp. `git diff --stat` cho thấy 2.6 và 3.1–3.3 chỉ đổi manifest, không đổi ảnh; điều đó phù hợp khả năng renderer/helper đổi nhưng ảnh xuất vẫn cùng byte, chưa tự chứng minh đã dựng lại.
- Tự đọc GIF bằng Pillow và so pixel ảnh tĩnh với khung trong GIF: tất cả still của 2.2, 2.3, 2.4 và 3.5 đều có khung trùng. Riêng WHERE và SELECT: 2.2 khớp lần đầu tại 6200/12150 ms; 2.3 tại 6700/12700 ms; 2.4 tại 6500/12500 ms; 3.5 tại 20400/23800 ms. Đây là thời điểm khung tương ứng bắt đầu, không phải đo thời lượng đọc thực tế.
- Tự tính SHA-256 các file ghi trong 12 manifest của 2.2–2.9 và 3.1–3.3, 3.5: đều khớp các file hiện có. Kiểm này không tính lại fingerprint từ toàn bộ đầu vào và không chứng minh đã chạy kiểm stale asset.

## Giới hạn và kiểm còn cần bằng chứng

Chưa xem trực tiếp khung đầu/giữa của GIF đã mã hóa cho tất cả bài, chưa đối chiếu toàn bộ các cảnh hoặc kiểm 720 px/màn hình hẹp. Chưa chạy test, build, check:dist, kiểm HTML đã build, tương tác UI, bàn phím, giảm chuyển động, lỗi tải ảnh hay SQL/API theo giới hạn giao việc. Chưa kiểm toàn bộ đề và tiền đề từng đề vì lesson source/bài tập không đổi và đây là review tích hợp renderer. Những phần này không được suy ra từ việc đọc source, ảnh tĩnh hay hash; cần bằng chứng riêng trước khi nhận đã kiểm.
