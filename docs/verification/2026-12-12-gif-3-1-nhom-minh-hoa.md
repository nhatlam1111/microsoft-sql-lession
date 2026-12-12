# Bài 3.1 · GIF tổng hợp trên một nhóm minh họa

Người học lần cả chín đơn qua `WHERE` tới một dòng bảy chỉ tiêu. Hình diễn giải phép tổng hợp toàn tập bằng một nhóm duy nhất. Phạm vi sửa gồm kịch bản, bộ ảnh, chú thích trong manifest và kiểm hồi quy của 3.1. [Bài học](../../src/content/lessons/3-1-count-sum-avg.mdx) · [Kịch bản](../../scripts/animations/level-three/3-1-aggregate.mts) · [GIF](../../public/lesson-animations/3-1-aggregate/animation.gif)

Ở đầu vòng, bảng trích 12 trong 20 đơn và thu ba dòng trượt. `SELECT` gom đủ chín đơn trong cùng bảng, mở dòng tổng hợp bên dưới và kéo dài ô nhóm. `DP001` góp `1` cho `COUNT` và `2.0` cho `SUM` qua `CASE`. `DP002` góp `NULL` và `0.0` tương ứng. Hai đơn đều được tính vào các chỉ tiêu chung. Bảy kết quả giữ lại khi chi tiết thu dần, rồi tiêu đề đổi sang các bí danh trong câu SQL.

| Mốc giải mã | Thời gian từ đầu vòng |
|---|---:|
| Đang thu ba dòng trượt | 5,95 s |
| Ô nhóm đang mở, đủ chín đơn | 9,15 s |
| Dòng tổng hợp đang mở | 15,75 s |
| Bình quân đã hiện | 26,50 s |
| Đang nối từ `SoNgay` tới `CASE` đếm và cộng | 32,55 s và 50,50 s |
| Hai kết quả có điều kiện đã hiện | 60,35 s |
| Đang thu chi tiết | 61,45 s |
| Một dòng bảy bí danh | 71,75 s |

## Kiểm bản xuất

- **Nguồn.** Base `ba089351a36ecf1db776412fcd334f2491b3d3b8` cộng diff của lượt này. Dựng bằng `node scripts/animations/render-level-three.mts 3-1-aggregate`. 54 test trong `tests/animated-flow.test.ts` và `tests/content-3-1.test.ts` đạt. Test kiểm dòng tổng hợp, bảy giá trị, phép nối `CASE` và tên cột cuối. MDX và YAML 3.1 khớp `HEAD`. [Manifest và hash tệp](../../public/lesson-animations/3-1-aggregate/manifest.json)
- **Số liệu.** Tính lại bảy ô từ chín dòng trong `steps`, lần lượt `9`, `16.0`, `1.78`, `1.0`, `3.0`, `5`, `12.0`. Đối chiếu ba câu SQL và số dòng với log chỉ đọc `temp/recheck-3-1-3-3-sql.json` của ngày 03/12. Lượt này dùng dữ liệu bước đã có để kiểm ảnh. [Lần kiểm SQL chỉ đọc](2026-12-02-gif-3-1-3-6.md#lượt-0312--giữ-mã-hồ-sơ-và-nối-cả-tập-với-kết-quả)
- **Ảnh.** Pillow giải mã 119 khung ở 1080 × 750 px, lặp vô hạn mỗi 71,85 giây, giữ khung cuối 4,10 giây. Poster và sáu ảnh tĩnh khớp từng pixel với các khung đã mã hóa. Đã đọc các khung trước, giữa và sau ở 720 px và chạy đủ một vòng ở kích thước đó trên Chrome. Ảnh ghép trong `temp/gif-3-1-mot-nhom/contact-sheet.png`.
- **HTML và tương tác.** `npm run build` và `npm run check:dist` đạt. Kiểm hash ảnh phục vụ, đầu vào và bảng kết quả HTML theo `steps`, phát và dừng bằng bàn phím, phát lại, chế độ giảm chuyển động, ảnh bìa khi tải lỗi và drawer khi tắt JavaScript. Ở viewport 390 px, bố cục trang có cuộn ngang. Đã cuộn đến ô `12.0` trong bảng HTML và mở được ảnh gốc. HTML có SHA-256 `2a9f25b95285a983332f0a5a8bf60fc327fbef42f5cd86affb4b1d2ee8400792`.

## Review và xử lý

Reviewer ngữ cảnh mới cấu hình `gpt-6.1-terra`, effort `high`. Sáu đề và bốn câu tự kiểm có tiền đề trong bài và các bài đã học. Lời cảnh `WHERE` đã đổi để giới hạn mô tả trong bảng minh họa. Đã dùng nét nối và hiện kết quả `CASE` cuối nhịp để người đọc vẫn thấy số ngày nguồn trong lúc chuyển động. Cùng reviewer đã xác nhận hai thay đổi trên nguồn và ảnh 720 px. [Report gốc](../reviews/2026-12-12-gif-3-1-nhom-minh-hoa.md)


## Kiểm trên nhánh pull request

Nhánh dựa trên `main` tại `fea025c3fcacf17497d5787bd4d6aee98d6f9fc3`. Test kiểm kê phần 3 ghi nhận `3-1-aggregate` là GIF được chủ động dựng lại. Các tập ảnh thêm mới, đã bỏ và giữ nguyên vẫn được đối chiếu theo snapshot gốc. Đã chạy `npm test` với 744 test đạt, `npm run check` với 0 lỗi, `npm run build` và `npm run check:dist` với 338 trang được kiểm. GIF có cùng SHA-256 với bản đã xem ở 720 px. HTML 3.1 trên nhánh có SHA-256 `f2a941fda9fae8183bc87141357181541b8589504312352351a7147ed0c3e4bc`.
