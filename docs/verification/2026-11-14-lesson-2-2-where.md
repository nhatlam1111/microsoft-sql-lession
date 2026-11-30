# Bàn giao bài 2.2 — WHERE lọc như AutoFilter

## Phạm vi và quyết định

- [Bài 2.2](../../src/content/lessons/2-2-where-loc-nhu-autofilter.mdx) giúp người học biết Excel cơ bản tự viết một điều kiện theo mã phòng, trạng thái hoặc mốc ngày và giải thích dòng được giữ. Tình huống đối chiếu phòng `KD` cùng [ba đề và đáp án](../../src/content/exercises/2-2-where-loc-nhu-autofilter.yaml) giữ nguyên.
- Phải hiểu để làm bài gồm cách đặt và đọc `WHERE`, tên cột nguồn và giá trị trong nháy đơn, chọn cột theo thứ tự đề yêu cầu, tiền tố `N` cho chữ có dấu và mốc `yyyymmdd` với `>=`. Bài 2.1 cung cấp `SELECT`, `FROM`, thứ tự cột và bí danh. Bài 1.3 cung cấp Unicode, kiểu ngày và chuyển kiểu ngầm.
- Phần hiện trên trang giải thích cấu trúc trước câu đầy đủ, lần từ `NV001` bị loại và `NV020` được giữ tới bảng kết quả. Drawer chứa chi tiết từng bước. Thứ tự logic, bí danh và thứ tự dòng ở mức nhận biết. Các biến thể trạng thái và ngày nằm trong mục Vận dụng hiển thị trên trang. Lọc nhiều điều kiện, sắp xếp, `NULL` và so chữ dẫn tới bài riêng.

| Đề | Tiền đề dùng để tự làm |
|---|---|
| 2.2.1 | Bài 2.1 dạy liệt kê cột đầu ra theo thứ tự. Khuôn và lời giải thích ở 2.2 dạy đặt `WHERE` sau nguồn, lấy mã cần so từ đề và đặt trong nháy đơn. |
| 2.2.2 | Vận dụng dạy thay điều kiện bằng so sánh `TrangThai` với chuỗi Unicode. Cột `NgayNghiViec` cần lấy theo đề, còn điều kiện chọn hồ sơ xét trạng thái. |
| 2.2.3 | Vận dụng dạy chuyển yêu cầu từ ngày mốc thành `>=`, viết ngày trong nháy đơn theo `yyyymmdd` và giải thích so sánh ngày. Đề chỉ cho mốc đầu và thứ tự ba cột đầu ra. |

## Review và xử lý

[Report gốc](../reviews/2026-11-14-lesson-2-2-where.md) từ reviewer cấu hình `gpt-6.1-terra`, effort `high`, `fork_turns: none` ghi cách tự giải từng đề trước khi xem đáp án. Công cụ xác nhận tạo agent với cấu hình đã gửi, không cung cấp bằng chứng về model thực tế. Reviewer đọc source và HTML trước hai chỉnh sửa dưới đây.

- **Làm theo** nhận xét về hình Excel. Ghi rõ đây là hình minh họa và giữ đúng số dòng cùng ô đánh dấu.
- **Làm theo** gợi ý giúp tìm tiền đề. Đặt liên kết Vận dụng ở mục Bài tập, nơi người học quay lại khi viết lọc trạng thái hoặc ngày. Đã mở liên kết trên bản local và xác minh đích đúng heading.
- Đã tự rà lại các đoạn sửa, nội dung Vận dụng và đường dẫn tới cả ba đề. Không còn finding mở trong phạm vi review.

## Bằng chứng và giới hạn

| Phạm vi | Kết quả |
|---|---|
| Source | Đối chiếu với `455456116077839099d41941984e5184f8780b97` và diff cuối. Câu chạy được, SQL của các bước, dữ liệu RunFlow, Result, YAML và seed giống bản trước. `npm test` đạt 599/599 trên 70 file. `npm run check` kiểm 314 file, có 0 lỗi, 0 cảnh báo và 7 hint về API deprecated ở các component hiện có. |
| HTML | `npm run build` tạo 198 trang. `npm run check:dist` đạt 280 trang và 4.142 liên kết. Đối chiếu HTML bài 2.2 theo thứ tự khuôn → SQL → RunFlow → tóm tắt → Result → trả lời → Vận dụng. Khuôn không có nút sao chép, nháy SQL thẳng, Result trích sáu dòng và đánh dấu `NV020`. |
| UI | Playwright với Chrome headless và browser context riêng trên Astro preview local. Đóng hộp Lộ trình, mở liên kết Vận dụng, mở drawer `WHERE` và đối chiếu `NV001` Sai, `NV020` Đúng. Phím Esc đóng drawer và trả focus về thẻ. Nút Sao chép báo Đã chép, thao tác dán vào editor bài tập giữ nguyên câu SQL, xuống dòng và tab. Không nộp bài. |
| SQL / dữ liệu | Đối chiếu literal trong `database/HRM_Demo.sql` và schema source. Có 48 hồ sơ, 14 mã `KD` gồm một hồ sơ đã nghỉ `NV020`, 7 mã `KT`, 3 hồ sơ đã nghỉ và hai hồ sơ vào làm từ mốc `2026-10-01` gồm `NV047` đúng mốc và `NV048` sau mốc. Phiên này không có kết nối MCP `azure-sql`. Chưa chạy lại trên SQL Server dùng chung, kể cả thông báo lỗi alias và chuyển kiểu thực tế. Các kết quả ở đây là đối chiếu source, không phải bằng chứng SQL live. |

SHA-256 cuối lượt. Dùng lại bằng chứng chỉ khi source, công cụ kiểm và các phụ thuộc tương ứng khớp.

| Đối tượng | SHA-256 |
|---|---|
| MDX 2.2 | `900D8F0F123F635FC86BD54FB3399F253A316C9585E46E9EE2AC0AF22E5DA6D1` |
| YAML 2.2 | `EA6D87C86445A15FED27DDEC81609F5AE41ADC81DE92B81C62D588FB40578BE0` |
| HTML 2.2 trong `dist` | `95170E56435083AA221EFA3DFF4858EB544992D470D500CFC3167AC946A5C767` |
| `database/HRM_Demo.sql` | `07CDDEC81AC719F3E63081555E349F1FD6CEA1DAD48C2545133E24D98764F4F2` |
| `RunFlow.astro` | `8E0D2A64C432ED42AFC9441BF4DE7000103C3A19A643F47BC2D69EF34022EEEB` |
| `Sql.astro` | `18977601D216F3198C3EFA12CE64504BC29D2D469A4658EAF3D53006F700AE05` |

Tác giả theo model và effort của phiên, reviewer cấu hình như trên. Có một lượt review độc lập và một đợt sửa theo report. Thiếu log tách riêng input/cache/output, số lần gọi model, số lượt đọc tài liệu và chi phí theo giai đoạn.

## Cập nhật chuyển động ảnh bài 2.2 ngày 15/11/2026

Dùng `AnimatedFlow` để người học theo được cùng một hồ sơ qua các bước. `NV020` đi từ bảng `NhanVien` sang bảng lọc vì `MaPB = 'KD'`, giữ cả `TrangThai = 'Đã nghỉ'`. Sau bước lọc, `SELECT` giữ giá trị của bốn cột được hỏi và đặt tiêu đề. Minh họa trích thêm `GioiTinh` trong 5/12 cột nguồn để có một cột cụ thể biến mất ở `SELECT`. SQL, dữ liệu bước, bài tập và component dùng chung giữ nguyên trong lần sửa chuyển động. Câu kiểm và lệnh dựng xem [hướng dẫn](../../scripts/animations/README.md).

| Phạm vi | Kết quả và giới hạn |
|---|---|
| GIF và hình tĩnh | Giải mã bằng Pillow, 1080 × 824, lặp, tổng đúng 15.000 ms. Encoder gộp các khung giống nhau, còn 57 khung. Tại 2,8 giây, `NV001` chỉ được đánh dấu ở bảng trái. Kiểm giữa lượt và lúc đến tại 4,0/4,6, 5,2/5,8 và 6,4/7,0 giây. Bảng phải lần lượt thêm `NV002`, `NV003`, `NV020`. Cảnh 8,3 giây ghi tổng 14 dòng và 12 cột, cảnh 10,6 giây đang thu cột `GioiTinh`, cảnh 13,2 giây giữ cùng ba dòng trích và đủ bốn tiêu đề. Đã xem khung giải mã ở 720 và 390 px. GIF SHA-256 `2a95c1a716788b97fc7f81c5a734fae0696823d603159464057a55753b647eb6`. |
| SQL live | Dùng [kết quả đã chạy](2026-11-15-where-animation-sql.json) vì hash `query`/ `steps` hiện tại trùng `2642af867532e91d2a65061815d6d0cf022e881ca4ee6d92af3d2e8b3b5ba273`. Đã kiểm 48 dòng/12 cột, 14 dòng/12 cột, 14 dòng/4 cột và các hồ sơ trích, gồm `GioiTinh` trong hai bước đầu. Lượt chỉnh ảnh này không chạy lại SQL. |
| Kiểm và build | `npm test` đạt 620/620. `npm run check` có 0 lỗi, 0 cảnh báo và 7 hint hiện có. Build tạo 204 trang, `check:dist` đạt 286 trang và 4.250 liên kết. Manifest khóa nguồn dựng, ảnh và dữ liệu bước. |
| Trình duyệt | [Bằng chứng của lần dựng này](2026-11-15-where-animation/row-motion-browser.json) ghi hash và kết quả phát/dừng bằng bàn phím, ba ảnh tĩnh, giảm chuyển động, tắt JavaScript và lỗi tải GIF. Chữ trong GIF nhỏ ở 390 px và khung trang desktop hiện tại bóp hẹp vùng nội dung. Khi tách component ở chiều rộng đó, bảng HTML và liên kết mở ảnh gốc vẫn có thể dùng. |
| Review | [Report chuyển động](../reviews/2026-11-15-lesson-2-2-row-motion.md) không ghi lỗi về ảnh hoặc source. Dùng [review tiền đề từng đề](../reviews/2026-11-15-lesson-2-2-animation.md#tiền-đề-từng-đề) cho phần bài tập vì hash MDX và YAML khớp chính xác. Reviewer lượt này đã thấy đáp án khi đọc đề nên kết quả lượt này không thay thế kiểm tiền đề trước khi đọc đáp án. |

Tác giả dùng model của phiên. Cấu hình reviewer `gpt-6.1-terra`, `high`, `fork_turns: none`. Không có bằng chứng về model thực tế hoặc log chi phí theo giai đoạn.

## Dựng lại ảnh động ngày 24/11/2026

`AnimatedFlow` giúp người học trả lời từ hình vì sao `NV001` bị loại còn `NV020` vẫn xuất hiện với trạng thái `Đã nghỉ`. `FROM` hiện mẫu bốn hồ sơ, `WHERE` khoanh ô `MaPB` rồi đưa từng dòng đạt sang phải. `SELECT` chuyển bốn cột, để lại `GioiTinh` và đặt tiêu đề tiếng Việt. Hình trích năm trong mười hai cột của bảng nguồn. Toàn bộ dữ liệu bước, SQL và đề vẫn lấy từ phiên bản trong bài. [Nguồn dựng](../../scripts/animations/where-scene.html) · [Lệnh dựng](../../scripts/animations/README.md#dựng-lại-gif-bài-2129)

| Phạm vi | Kiểm tra |
|---|---|
| Ảnh và chuyển động | `npm run render:where-gif` xuất GIF 1080 × 540, bìa, ba PNG theo bước và manifest. Pillow giải mã 53 khung, lặp vô hạn, một vòng 15.830 ms. Đã xem ở 720 px. Tại 3.300 ms, `NV001` bị gạch và bảng phải còn trống. Tại 8.280 ms, cả dòng `NV020` đang di chuyển, ô đích chưa có dữ liệu. Tại 9.200 ms, bảng lọc trích ba trong 14 dòng. Tại 11.330 ms, bốn cột đang chuyển. Tại 14.500 ms, giữ đủ ba hồ sơ trích và bốn tiêu đề để đọc. Dựng lại cùng môi trường cho cùng SHA-256 `de39d3803b40c929011bf460ee927c2d30c4888079465b6b5eaf97739c5153a6`. [Manifest](../../public/lesson-animations/2-2-where/manifest.json) |
| SQL và dữ liệu | Đối chiếu trực tiếp câu SQL, số dòng, tiêu đề và mẫu ở cả ba bước với bản ghi SQL live ngày 15/11. SHA-256 `query`/`steps` trùng `2642af867532e91d2a65061815d6d0cf022e881ca4ee6d92af3d2e8b3b5ba273`. Lượt này dùng kết quả đã ghi, chưa truy vấn lại database chung. [Kết quả SQL](2026-11-15-where-animation-sql.json) |
| Source và HTML | `npm test` đạt 625/625, `npm run check` có 0 lỗi, 0 cảnh báo và 7 hint hiện có. Build 204 trang và `check:dist` đạt 286 trang, 4.327 liên kết. Ảnh trong `dist` khớp byte với tệp được manifest khai báo. HTML bài 2.2 có SHA-256 `afcf57dffa73a5e146c215d0fea9b5f7ccd7434e8fadb084e9bfd633a3b18dbc`. |
| Trình duyệt | Chrome 158 qua Playwright trên Astro preview, chạy `scripts/animations/check-where-browser.mts` với manifest SHA-256 `469d1bad1b0c992c6d11b82b675ee0fe115d4ee61382bf6ddc2af1229fe82feb`. Đã thử phát/dừng, bàn phím, ba ảnh tĩnh và bảng HTML, giảm chuyển động, tắt JavaScript, lỗi tải và thử lại. Khung trang hiện tại vẫn bóp hẹp phần bài ở 390 px. Component được kiểm riêng ở 390 px có bảng HTML và liên kết mở ảnh gốc. |
| Review độc lập | Reviewer được cấu hình `gpt-6.1-terra`, `high`, `fork_turns: none`. Đã xem source, HTML và ảnh, đối chiếu tiền đề cả ba đề trước khi mở đáp án. Không có lỗi cần sửa trong phạm vi lượt này. Thiếu log tách chi phí tác giả và reviewer theo giai đoạn. [Report gốc](../reviews/2026-11-24-lesson-2-2-gif.md) |
