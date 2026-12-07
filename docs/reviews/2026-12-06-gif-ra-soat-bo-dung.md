# Rà soát độc lập: bộ dựng GIF chương 2–3

## Phạm vi và phiên bản

Kiểm hợp đồng nguồn dựng/manifest, font, thời gian và một số ảnh giải mã từ `9d81ff1344bb9fd860162c3868d90b813e007f67` cùng working diff và file chưa theo dõi đang có ngày 06/12/2026. Không dùng kết luận review trước. Review này tách khỏi kiểm kiến thức từng bài, SQL live và UI. Công cụ không cung cấp bằng chứng model thực tế hay effort đã thực thi; không tự nhận đã xác minh chúng.

## Phát hiện

1. **Token màu chương 2 bị tách khỏi nguồn chuẩn, không được báo lỗi thời khi token chuẩn đổi.** Quy ước §2.6a chỉ `scripts/animations/select.css` làm nơi đặt token và yêu cầu build/test báo ảnh lỗi thời khi đầu vào đổi. Nhưng `scripts/animations/single-table-scene.css:22` tự khai `--panel`, `--grid`, `--rule`, `--muted`, `--pink`, `--cyan`; các HTML chương 2 nạp stylesheet này, không nạp `select.css`. Chín manifest 2.1–2.9 đều khai `single-table-scene.css`, không khai `scripts/animations/select.css`. Trong khi `level-three/scene.html:5` và renderer chương 3 dùng `select.css`. Ví dụ `--rule` là `#403b61` ở chương 2, `--animation-rule` là `#303050` ở nguồn chuẩn. Thay token chuẩn sẽ cập nhật dấu vân tay chương 3 nhưng không làm dấu vân tay chín bộ chương 2 đổi: sửa theme tập trung có thể để hai chương lệch mà kiểm lỗi thời không chỉ ra. Không khẳng định ảnh hiện tại không đọc được chỉ từ khác biệt màu.

   **Nghiệm thu đề xuất:** thống nhất nguồn token thật được các scene dùng; trong bản sao cô lập, thay token nguồn dùng chung rồi chạy kiểm manifest với ít nhất 2.1, 2.9 và một unit chương 3: tất cả bộ chịu tác động phải báo cũ, sau dựng lại mới qua. Kiểm màu ảnh giải mã và khả năng đọc, không chỉ kiểm hash.

2. **Chờ font chưa chứng minh font đã được dùng.** `render-preview.mjs:52–59` chỉ chờ `document.fonts.ready`, vốn có thể hoàn tất sau khi tải font thất bại; không kiểm trạng thái từng font/subset đã sử dụng. Renderer khóa hash bốn file WOFF, nhưng hash xác nhận file trên đĩa, không xác nhận Chrome đã nạp glyph tương ứng vào cảnh. Nếu font lỗi khi tải, ảnh có thể dùng font thay thế và vẫn được xuất/đóng manifest. Đây là thiếu kiểm bảo vệ, chưa có bằng chứng ảnh hiện tại bị thay font.

   **Nghiệm thu đề xuất:** trong bản sao cô lập, khiến một font tiếng Việt hoặc mã thất bại khi tải; renderer phải dừng và chỉ rõ font lỗi, không tạo bộ xuất được coi là hợp lệ. Với font hợp lệ, kiểm cả UI/Code và glyph Latin/Việt được nạp trước khi chụp; xem ảnh giải mã để xác nhận dấu, dấu nháy và chữ số.

3. **Các mốc ảnh tĩnh 2.1–2.3 cứng theo mili giây, dễ mất đồng bộ khi sửa nhịp.** Ví dụ `render-select.mts:31–35` lấy `select.png` tại 3450 ms, `aliases.png` tại 7000 ms; `render-where.mts:29–33` lấy `where.png` tại 6250 ms và `select.png` tại 11750 ms. Mốc không được suy từ danh tính trạng thái trong scene; nếu đổi thời lượng nguồn mà không cập nhật mốc, ảnh tĩnh và alt vẫn được hash hợp lệ dù có thể trỏ sai trạng thái. Ảnh 2.1 hiện tại `select.png` đã xem cho thấy ba cột trước đổi bí danh đúng với alt; chưa chứng minh lỗi thực tế ở bộ hiện tại.

   **Nghiệm thu đề xuất:** đổi thời gian một cảnh trong bản sao cô lập mà không thay ý nghĩa trạng thái; ảnh tĩnh vẫn phải trỏ đúng trạng thái, hoặc renderer phải từ chối và báo mốc sai. Đối chiếu ảnh tĩnh với khung giải mã và lời alt, gồm cảnh thêm trong cùng bước SELECT; không chỉ so hash file.

## Bằng chứng và điều giữ được

- Đọc trực tiếp source, manifest và hướng dẫn dựng. Script Pillow chỉ đọc đủ 36 GIF: tất cả rộng 1080 px, có thời lượng dương cho từng khung và thời lượng khung cuối dương. Điều này không chứng minh các cảnh chính giữ đủ lâu hay nội dung chính xác.
- Trích khung cuối đã giải mã và thu về 720 px cho 3.3, 3.15 và 3.18 CASE tại `temp/gif-audit-pipeline/`; các ảnh tôi xem hiện SQL và bảng cuối trong khung, số cuối có thể đọc trên ảnh 720 px. Tôi cũng xem `2-1-select/select.png`. Đây chỉ là bốn mẫu tĩnh, không phải kiểm một vòng hoặc khung giữa mỗi thao tác.
- Manifest có hash ảnh và danh sách nguồn; `readAnimation` so fingerprint, hash các file khai báo, và yêu cầu mỗi bước có ảnh tĩnh. Đây là bảo vệ hữu ích trong giới hạn các đầu vào đã khai.
- Node `v24.18.1`, Pillow `13.0.0` trên máy kiểm. Phiên bản môi trường không được khóa trong manifest; không suy ra render trên máy khác giống bit hoặc pixel. Chưa chạy tái dựng, build, test, trình duyệt, SQL/API; chưa xác minh toàn bộ cảnh, màn hẹp, bàn phím, lỗi tải ảnh hay giảm chuyển động. Không sửa sản phẩm.

## Kiểm chứng bổ sung trong bản sao cô lập

Dùng `temp/gif-audit-pipeline/probe.mjs` và Chrome/Playwright, đọc unit 2.1 thật, sao chép scene/CSS/JS sang `temp/`, giữ nguyên file nguồn. Đây là kiểm renderer và khung PNG, không phải dựng GIF hoàn chỉnh hoặc kiểm UI site.

- **Font:** bản đối chứng báo cả bốn font face `loaded`. Khi route chặn `be-vietnam-pro-vietnamese-400-normal.woff`, chính face UI Vietnamese báo `error`, nhưng cùng trình tự `draw → document.fonts.ready → images.decode → kiểm tràn` của `render-preview.mjs` vẫn hoàn tất và chụp được `font-blocked-3450.png`. Đã xác nhận lỗ hổng fail-open; chưa kiểm mọi nguyên nhân tải lỗi hay tính dễ đọc của font thay thế. Quy ước yêu cầu font và khả năng đọc đúng; cách bắt buộc fail-fast là đề xuất phòng ngừa để thực hiện yêu cầu đó.
- **Mốc tĩnh:** bản đối chứng tại 3450 ms có cue “Giữ các cột được chọn theo đúng thứ tự trong SELECT.” và ba cột `MaNV, HoTen, NgayVaoLam`. Chỉ tăng hold của nhịp FROM từ 600 lên 2600 ms trong bản sao JS; cùng thuật toán thời lượng/mốc cho 3450 ms rơi vào FROM với `MaNV, HoTen, GioiTinh, NgayVaoLam` và cue “Chọn bảng NhanVien làm nguồn.” Nếu áp cùng sửa nhịp vào nguồn thật rồi dựng, `render-select.mts` vẫn gán mốc ấy cho `select.png` và alt nói GioiTinh đã thu. Đây là kịch bản tái hiện có chủ ý, không phải bằng chứng sai trong ảnh hiện tại. Quy ước yêu cầu ảnh tĩnh khớp bước; tự suy mốc hoặc thêm kiểm bảo vệ là phương án, không phải quy định bắt buộc một cách triển khai.
- **Token:** `select.css` là file đã track và không có diff so với HEAD; `single-table-scene.css` là file mới chưa track. Quét 36 manifest hiện tại: 0/9 bộ chương 2 và 27/27 bộ chương 3 khai đúng đường dẫn `scripts/animations/select.css`. Do đó phát hiện là quan hệ phụ thuộc/token hiện tại, không phải khẳng định token chuẩn đã bị sửa trong diff này. Chưa chạy build sau khi thay token; kết luận phạm vi ảnh hưởng dựa trực tiếp trên danh sách nguồn và hàm hash.
