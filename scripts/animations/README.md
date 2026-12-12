# Dựng ảnh động luồng SQL

## Prompt giao việc

Dùng chung cho Codex và Claude. Điền phần trong ngoặc vuông và chọn phiếu cảnh gần nhất với thao tác cần minh họa.

~~~text
Dùng sql-course-gif. Nếu sửa MDX, dùng thêm course-author. [Thêm/Sửa] GIF bài [số bài, slug hoặc đường dẫn MDX].
Mẫu: [phiếu cảnh một bảng trong references/authoring.md của sql-course-gif / đường dẫn mẫu khác].
Cần nhìn thấy: [dòng/cột/nhóm nào, đi từ đâu đến đâu hoặc đổi ra sao, vì điều kiện nào].
Phạm vi sửa: [chỉ GIF / GIF và chèn vào bài].
Giữ nguyên SQL, dữ liệu bước, bài tập và component chung trừ phần được giao.

Đọc query/steps của bài, nguồn dựng mẫu và các mục quy ước mà docs/bien-soan.md chỉ cho ảnh động. Dùng lại renderer/theme/font/sprite/encoder phù hợp. Trước khi dựng, kiểm Python đã chọn import được Pillow và Chrome dùng được.

Lần một dòng/cột/nhóm từ nguồn tới kết quả. Ghi trạng thái trước, giữa và sau cùng số tổng, phần trích và cảnh giữ để đọc. Vẽ SQL, chữ và dữ liệu bằng mã từ query/steps. Khi biến đổi trên một bảng, giữ vị trí bảng để thấy phần dữ liệu đang thay đổi. Nếu chuyển giữa hai vùng, khung giữa phải thấy dữ liệu trên đường đi và chỉ hiện dữ liệu ở đích khi chuyển xong.

Dựng GIF, ảnh bìa, ảnh tĩnh và manifest bằng lệnh của bài. Giải mã GIF đã xuất, ghép một ảnh gồm khung trước/giữa/sau cho các thao tác đã sửa. Kiểm hình ở 720 px và chế độ màn hẹp theo quy ước. Nếu có lỗi, sửa phần liên quan rồi kiểm lại.

Dùng lại bằng chứng khớp phiên bản và chỉ chạy kiểm, review theo tác động. Khi cần review bài, giao đề đã ẩn answer trước; mở đáp án sau khi reviewer ghi cách làm. Ghi ngắn kết quả, lệnh dựng và điều chưa kiểm vào hồ sơ bài.
~~~

Ví dụ điền dòng «Cần nhìn thấy» cho bài 2.2.

> Dòng NV001 mã KT bị gạch rồi mờ dần, ba dòng KD dồn lên trên trong cùng bảng. SELECT thu cột GioiTinh rồi đổi bí danh bốn tiêu đề.

Khi thêm hoặc sửa cảnh, áp dụng [quy ước §2.6a](../../docs/quy-uoc.md#26a-ảnh-động-và-hình-tĩnh-theo-bước-thí-điểm-bài-21). Các mục dựng lại bên dưới mô tả cách các renderer hiện có xuất tài nguyên của từng bài.

## Dựng lại GIF bài 2.1–2.12

Cần Node 24+, Chrome, Python có Pillow và các dependency của repo. Chạy lệnh từ thư mục gốc.

| Bài | Lệnh |
|---|---|
| 2.1 | `npm run render:select-gif` |
| 2.2 | `npm run render:where-gif` |
| 2.3 | `npm run render:conditions-gif` |
| 2.4 | `npm run render:order-top-gif` |
| 2.5 | `npm run render:null-gif` |
| 2.6 | `npm run render:distinct-gif` |
| 2.7 | `npm run render:strings-gif` |
| 2.8 | `node scripts/animations/render-hrm.mts 2-8-convert` |
| 2.9 | `node scripts/animations/render-hrm.mts 2-9-ratio` |
| 2.10 | `node scripts/animations/render-hrm.mts 2-10-month` |
| 2.11 | `node scripts/animations/render-hrm.mts 2-8-dates` |
| 2.12 | `node scripts/animations/render-hrm.mts 2-9-case` |

`PYTHON` chọn executable Python. `CHROME_CHANNEL` mặc định là `chrome`. Bộ dựng đọc `query` và `steps` trong MDX, đối chiếu SQL hiển thị và gọi `checkFlow`. Các bài 2.1–2.3 dùng `single-table-scene.mjs` và `single-table-scene.css`. Các bài 2.4–2.12 dùng HTML `order-top-scene.html`, `table-flow-scene.mjs` và bộ dựng `render-table-flow.mts`.

Để xuất thử, thêm `-- <thư-mục-đích>` vào lệnh npm hoặc thêm đường dẫn đích ngay sau mã GIF với lệnh `node`. Ví dụ, `npm run render:select-gif -- temp/gif-preview/2-1-select` xuất GIF, ảnh tĩnh và manifest vào thư mục đã chọn.

Trong ba cảnh dùng chung, tiêu đề và gốc bảng giữ nguyên qua các thao tác. `SELECT` làm mờ và thu `GioiTinh`, giữ thứ tự cột theo danh sách chọn, rồi đổi chữ tiêu đề bằng `AS`. Bìa lấy từ khung mở đầu đã mã hóa. Các ảnh sau WHERE, SELECT và AS lấy từ khung đã ổn định của trạng thái tương ứng trên timeline, kể cả sau khi đổi thời lượng. Khi sửa nguồn dùng chung, chạy lại cả ba lệnh `render:select-gif`, `render:where-gif` và `render:conditions-gif` để cập nhật fingerprint.

| Bài | Nguồn HTML | Nhịp đọc và chuyển động |
|---|---|---|
| 2.1 | `select-scene.html` · 1080 × 532 | Giữ bốn hồ sơ qua FROM, thu `GioiTinh`, dừng ở tên cột nguồn rồi đổi sang ba bí danh tiếng Việt. |
| 2.2 | `where-scene.html` · 1080 × 540 | Đánh dấu ba dòng KD và gạch NV001 mã KT. Thu NV001 và dồn ba dòng còn lại lên. NV020 giữ nguyên trạng thái `Đã nghỉ`. |
| 2.3 | `conditions-scene.html` · 1080 × 580 | Đọc kết quả kiểm từng điều kiện trên từng hồ sơ, rồi thu NV002 sai ngày và NV030 sai phòng. NV003 và NV043 đạt cả hai. |

Chạy `node scripts/animations/check-single-table-scene.mts` để kiểm hình học trước, giữa và sau thao tác, điểm nối giữa WHERE và SELECT, cùng dữ liệu và tiêu đề cuối.

| Bài | Nguồn kịch bản | Nhịp đọc và chuyển động |
|---|---|---|
| 2.4 | `order-top-story.mts` · 1080 × 680 | Thu NV020 ở WHERE, thu TrangThai ở SELECT và đặt bí danh. Xếp nguyên dòng theo ngày. Cho NV040 lên trước NV044 trong cảnh trùng ngày giả định, rồi trở lại ngày thật để kẻ vạch TOP sau NV044. |
| 2.5 | `table-flow-story.mts` · 1080 × 650 | Thu NV033 và NV045. Thêm cột tính trên cùng bảng, cho NV044 nhận nhãn và NV008 giữ email. Sau đó thu cột nguồn, đặt bí danh và xếp mã tăng dần. |
| 2.6 | `table-flow-story.mts` · 1080 × 550 | Thu MaNV để lộ phép chiếu hai cột, đặt hai bản sao KD/CV cạnh nhau và thu một bản. KD/CVC vẫn có một dòng. |

Chạy `node scripts/animations/check-table-flow-scene.mts` để kiểm ba cảnh 2.4–2.6, gồm thứ tự ở đường cắt TOP, giá trị của COALESCE và phép so cả cặp. Khi đổi nhịp hay CSS/JS dùng chung, dựng lại các bộ có ghi phụ thuộc ấy trong manifest.

Ở 2.7, 2.11 và 2.12, `expression-table-story.mts` dùng chung chuyển động một bảng. `WHERE` thu dòng trượt, giá trị tính hiện trên từng hàng, sau đó thu cột ngoài SELECT và đổi tiêu đề bằng AS. `ORDER BY` dịch nguyên dòng.

`render-hrm.mts` tra thuộc tính `animation` trong MDX để tìm bài sở hữu mã. Khi có bản bài trong `docs/superpowers/staging/hrm/phan-3/lessons`, lệnh dùng bản đó và xuất mặc định vào thư mục `animations/<mã>` cùng nhánh staging. Với bài ở `src/content/lessons`, lệnh xuất vào `public/lesson-animations/<mã>`. Bộ dựng dùng một bản sao MDX tạm để chuyển đúng số bài mà lệnh dựng cũ cần cho hai mã ngày tháng và CASE.

| Mã | Theo dõi trong bảng |
|---|---|
| `2-8-convert` | Mã `001` vẫn có hai số 0 đầu và đọc `03/04/2026` thành `2026-04-03`. Dòng `004` có ba dấu cách và nhận `NULL` sau khi cắt. |
| `2-9-ratio` | Lọc theo kỳ lương và mã. Theo NV001 kỳ `2026-09` qua 19 công thực tế, 20 công chuẩn, chênh lệch −1 và tỷ lệ 95%. |
| `2-10-month` | Cộng một ngày vào cuối tháng 10 và tháng 11 để lấy hai mốc lọc. Giữ ngày 13/11 và 14/11, rồi xếp ngày 13/11 lên trước. |

Chrome nạp bản Latin và tiếng Việt của Be Vietnam Pro và JetBrains Mono trước khi chụp. Nếu một bản font tải lỗi, lệnh dừng và báo tên font cùng bản lỗi. Mặc định, ảnh bìa, ảnh tĩnh và manifest nằm cùng GIF tại `public/lesson-animations/<mã>`. Manifest khóa dữ liệu bước, script đầu vào, phụ thuộc dựng và hash ảnh xuất. Bài 2.1 có thêm ảnh tĩnh đổi bí danh trong cùng bước `SELECT`.

## Dựng lại GIF vận dụng bài 2.3–2.5

Mỗi ảnh đọc một câu SQL và dữ liệu bước riêng trong mục **Vận dụng trên cùng tình huống**.

| Bài | Lệnh | Hồ sơ cần nhìn thấy |
|---|---|---|
| 2.3 | `node scripts/animations/render-2-3-exclusion.mts` | NV030 qua cả mã phòng và ngày. NV001 sai ngày, NV003 và NV043 sai phòng. |
| 2.4 | `node scripts/animations/render-2-4-top-with-ties.mts` | Hai mã NV040 và NV044 cùng ngày giả lập. Vạch sau dòng thứ năm dời xuống sau dòng thứ sáu. |
| 2.5 | `node scripts/animations/render-2-5-exclusion-null.mts` | NV044 đi tiếp nhờ `IS NULL`, NV041 nghỉ ngày khác và NV033 bị loại. |

Ba lệnh dùng cùng nguồn kịch bản `chapter-two-variant-story.mts`. Xuất lại cả ba nếu sửa nguồn này.
Sau khi build và mở Astro preview, chạy `node scripts/animations/check-chapter-two-variants-browser.mts`.
Script kiểm hai trình phát trên từng trang, điều khiển bàn phím, giảm chuyển động, liên kết ảnh gốc và bảng HTML khi tắt JavaScript.

## Dựng lại GIF bài 3.1–3.19

Hai chương dùng palette chung trong [animation-palette.css](animation-palette.css), cùng font và đặt SQL ở trên vùng dữ liệu. Sau khi đổi palette, dựng lại các bộ phụ thuộc ghi trong manifest. Bài 3.1 minh họa tổng hợp toàn tập ngay trong một bảng. Bài 3.2 và 3.3 giữ một bảng qua lọc, gom nhóm và tính số đếm. Các bài JOIN tách nguồn ở hai phía để theo dõi từng cặp.

Chạy `node scripts/animations/render-level-three.mts <mã>` từ gốc repo. Lệnh tìm đúng số bài trong mã rồi đọc unit tương ứng trong MDX. Để xem thử, thêm đường dẫn thư mục đích, ví dụ `node scripts/animations/render-level-three.mts 3-5-left-join temp/gif-dot-5/3-5-left-join`.

| Bài | Mã | Phần cần kiểm khi sửa |
|---|---|---|
| 3.1 | `3-1-aggregate` | Chín đơn, bảy chỉ tiêu, hai nhánh `CASE` |
| 3.2 | `3-2-group-by` | Hồ sơ chung mã phòng tạo một nhóm, mỗi nhóm ra một dòng |
| 3.3 | `3-3-having` | Loại hồ sơ trước khi nhóm, loại cả nhóm sau khi đếm |
| 3.4 | `3-4-inner-join` | Mã phòng khớp dẫn tới tên phòng trong đúng dòng danh mục |
| 3.5 | `3-5-left-join` | Ba hợp đồng tạo ba cặp, hồ sơ thiếu cặp sinh `NULL` ở `MaHD` |
| 3.6 | `3-6-multi-join` | Mã nhân viên, ngày hợp đồng và kỳ lương cùng quyết định dòng cuối |
| 3.7 | `3-7-self-join` | `nv.MaQuanLy` dò `ql.MaNV`, giữ `NV004` khi không có quản lý |
| 3.8 | `3-8-union` | Hai nhánh vào cùng bảng, giữ 41 mã. Kiểm cả mã trùng giữa hai nhánh và mã lặp trong một nhánh |
| 3.8 | `3-8-union-all` | Giữ 85 lần xuất hiện của cùng hai nhánh rồi sắp cả bảng |
| 3.9 | `3-9-subquery-in` | Câu con cấp tập mã, `NV005` đạt và `NV001` trượt |
| 3.10 | `3-10-scalar-subquery` | Theo `NV021 → 3` và `NV047 → 0` tới đúng ô rồi mới thu cột |
| 3.10 | `3-11-derived-table` | Tổng hợp thành nguồn `t` có đúng hai cột. Giữ `NV021 = 3` và loại `NV004 = 1` |
| 3.11 | `3-12-cte` | Theo 9 đơn qua hai CTE đến 3 loại nghỉ. `Nghỉ ốm = 5` đạt đúng ngưỡng |
| 3.12 | `3-13-row-number` | Số thứ tự bắt đầu lại ở mỗi MaNV. Câu ngoài mới giữ `SoThuTu = 1` |
| 3.12 | `3-13-nv021-rank` | Ba hợp đồng NV021 giữ số `1`, `2`, `3` sau khi lọc mã |
| 3.12 | `3-13-ranking-ties` | Hai cặp cùng ngày giữ đồng hạng. `NTILE(3)` chia cặp thứ hai vào hai nhóm |
| 3.13 | `3-14-window-offsets` | Ghim MaNV/KyLuong, đọc trước/sau và hai biên. NV041 nhận hai offset `NULL` |
| 3.13 | `3-14-filter-after-lead` | Tính đủ hai kỳ trước, thu tháng 9 sau. NV001 tháng 8 vẫn có `CongKySau = 19` |
| 3.14 | `3-15-window-aggregate` | Ghi tổng và số dòng của từng phòng cạnh đủ 16 khoản thực lĩnh |
| 3.16 | `3-16-effective` | Đếm giai đoạn hiệu lực cho từng nguồn rồi lấy giá trị khi đủ điều kiện |
| 3.17 | `3-17-overlap` | Ghép cặp theo mã và phân loại hai khoảng |
| 3.15 | `3-18-pivot-input` | Tạo nguồn có đúng `Thang`, `LoaiNghi`, `SoNgay` cho 20 đơn |
| 3.15 | `3-18-pivot-case` | Cộng theo tháng và điều kiện từng loại. Giữ `NULL` khi không có dòng khớp |
| 3.15 | `3-18-pivot-sum` | Xoay ở `FROM`, đưa tổng từng tháng và loại nghỉ vào đúng ô |
| 3.19 | `3-19-duplicate-ids` | Đếm một nhóm CCCD tương ứng hai hồ sơ cần đối chiếu |
| 3.19 | `3-19-missing-email` | Giữ NV044 và NV045 vì `Email` đang là `NULL` |
| 3.19 | `3-19-date-order` | So cặp ngày của HD2025-003, đếm một hợp đồng cần rà |

Kịch bản của từng bài nằm trong `scripts/animations/level-three`. Các cảnh mang chỉ số bước logic trong MDX. `in-place-table.mjs` theo khóa dòng và cột để giữ điểm neo, thay kích thước và đổi thứ tự. `group-scenes.mts` đưa khóa MaPB sang trái, cho các thành viên về cạnh nhau, gộp ô khóa dọc rồi mở dòng đếm bên dưới. Khi thu chi tiết, mỗi nhóm còn một dòng kết quả. Bài 3.2 hiện đủ thành viên BGD và NS. Bài 3.3 hiện đủ KD và IT trước khi xét ngưỡng của `HAVING`.

Ở 3.1, ô nhóm gộp dọc bao đủ chín đơn qua `WHERE` rồi kéo dài khi dòng tổng hợp mở ngay dưới chúng. Cột minh họa `CASE` lần lượt hiện đầu vào cho `COUNT` và `SUM`. Bảy ô chỉ tiêu giữ vị trí đến khi ảnh thu chi tiết, bỏ nhãn nhóm minh họa và đặt bí danh. Nhóm duy nhất diễn giải phép tổng hợp toàn tập trong `SELECT`.

Các cảnh JOIN dùng `links` để nối khóa ở hai nguồn và `moves` để chuyển các ô đã đối chiếu về bảng `joinTable`. Bảng vừa kết giữ nguyên dữ liệu khi vào bước kế tiếp. [Phiếu cảnh 3.4–3.7](level-three/join-scenes.md) ghi các khóa, phần trích và mốc kiểm. Lệnh dựng lấy bìa, ảnh cuối từng bước và ảnh của cảnh khai `still` từ GIF đã mã hóa, rồi ghi hash vào manifest. Khi đổi đầu vào dùng chung, xuất lại mọi unit có khai báo nguồn đó trong manifest.

Ở 3.5, ba cặp khớp đi trước. `NV048` và `NV047` lần lượt vào bảng; `MaHD` hiện `NULL` khi dòng tới nơi. `WHERE` thu ba dòng ngay trong bảng và giữ đủ năm cột cho hai hồ sơ còn lại. `SELECT` mới thu `MaHD`.

Bài 3.3 đổi tiêu đề `COUNT(*)` thành `SoHoSo` trên dòng KD đã qua `HAVING`. Các bài JOIN chọn cột ngay trên bảng đang đọc. Bài 3.6 giữ cặp `MaNV`, `MaHD` khi nối sang lương, rồi thu `KyLuong` ở `SELECT`. Bài 3.7 đổi tiêu đề của cột lấy từ `ql.HoTen` bằng `AS`.

Bài 3.8–3.10 chọn `branch-scene.html` và dùng chung cách biến đổi dòng/cột tại chỗ. Hai mã của 3.8 đọc hai unit MDX độc lập và dùng cùng nguồn cảnh `union-story.mts`. [Phiếu cảnh 3.8–3.10](level-three/branch-scenes.md) ghi phạm vi, bàn giao giữa các bước và thời điểm giữa chuyển động. Khi sửa riêng HTML cảnh này, xuất lại các unit khai báo nó trong manifest.

Bài 3.11–3.12 giữ một bảng tại cùng vị trí khi câu ngoài đọc kết quả logic. [Phiếu cảnh 3.11–3.12](level-three/intermediate-scenes.md) ghi các khóa theo dõi, phạm vi và mốc kiểm từng thao tác.

Bài 3.13–3.14 dùng năm lần gọi lệnh, mỗi lần cho một mã. [Phiếu cảnh 3.13–3.14](level-three/window-scenes.md) ghi thứ tự trong `OVER`, phạm vi từng phép tính và thời điểm kiểm khi số đang xuất hiện hoặc đang chuyển về ô đích.

Bài 3.15–3.16 lần từ phân vùng phòng và nhóm tháng tới các phép tính vẫn giữ dòng chi tiết. [Phiếu cảnh 3.15–3.16](level-three/window-aggregate-scenes.md).

Bài 3.18 dùng ba unit từ ba câu SQL hoàn chỉnh. [Phiếu cảnh 3.18](level-three/3-18-pivot-scenes.md) ghi cách đưa từng nhóm nguồn vào một ô trong bảng xoay.

Bài 3.19 đi qua ba phép kiểm riêng. [Phiếu cảnh 3.19](level-three/3-19-quality-scenes.md) ghi khóa, phạm vi và đơn vị đếm của từng phép.

## Kiểm sau khi dựng

- Giải mã GIF đã xuất. Xem trước, giữa và sau khi chuyển ở 720 px, đối chiếu ô ở đích, thứ tự dòng và trạng thái của ảnh tĩnh. Ở 390 px, kiểm bố cục và lối mở ảnh gốc hoặc bảng HTML để đọc số liệu.
- Build và kiểm link, kích thước ảnh, dữ liệu bước và điều khiển của giao diện. Chạy Astro preview ở port 4322 rồi dùng các script `check-*-browser.mts` và `check-lessons-2-6-2-9.mts`. Đặt `LESSON_PREVIEW_URL` khi cần.
- Bằng chứng SQL live lưu riêng. Khi đổi SQL hoặc số liệu, bundle script `verify-*-sql.mts` qua esbuild như ví dụ dưới đây. Dùng cấu hình hiện có, đọc dữ liệu và giữ credential khỏi log.

~~~sh
api/node_modules/.bin/esbuild scripts/animations/verify-select-sql.mts --bundle --platform=node --format=esm --packages=external --outfile=api/dist/verify-select-animation.mjs
node api/dist/verify-select-animation.mjs
~~~

Dùng `node scripts/animations/render-hrm.mts <mã>` cho các GIF đã chuyển bài. Mã tài nguyên giữ nguyên khi số bài đổi. Ví dụ `3-11-derived-table` thuộc 3.10, `3-14-window-offsets` thuộc 3.13 và `3-18-pivot-sum` thuộc 3.15.

| Bài | GIF mới |
| --- | --- |
| 3.16 | `3-16-effective` |
| 3.17 | `3-17-overlap` |
| 3.18 | `3-18-headcount` |
| 3.20 | `3-20-reconcile` |
