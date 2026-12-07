# Kế hoạch tạo lại GIF chương 2 và 3

> Khi triển khai từng đợt, dùng `superpowers:executing-plans`, `sql-course-gif` và `course-author` ở các bài có sửa MDX. Đánh dấu bước đã hoàn tất sau khi có bằng chứng của đúng phiên bản.

**Mục tiêu** — Làm lại 15 GIF đang gắn trên site và bổ sung GIF cho các bài đủ nội dung từ 3.7 đến 3.19. Với bài 3.17 đang là đề cương, lập storyboard riêng để dùng khi bài có ví dụ SQL đã kiểm.

**Cách dựng** — Dùng HTML/CSS, Node, Chrome/Playwright và Pillow hiện có. Lấy SQL và bảng từ MDX. Dùng một bảng biến đổi tại chỗ cho một luồng dữ liệu, giữ riêng các nguồn JOIN hoặc hai nhánh UNION đến lúc kết hợp.

**Chuẩn nghiệm thu** — [Quy ước §2.6a, §3, §4.4–4.5 và §5](../../quy-uoc.md#26a-ảnh-động-và-hình-tĩnh-theo-bước-thí-điểm-bài-21) · [Quy trình biên soạn](../../bien-soan.md#dựng-ảnh-động-luồng-sql) · [Phiếu cảnh và mẫu chuyển động](../../../.agents/skills/sql-course-gif/references/authoring.md) · [Lệnh dựng](../../../scripts/animations/README.md).

## Rà soát hiện trạng

- Phạm vi là **28 bài** trong `src/content/lessons`. 15 bài có `AnimatedFlow` và 15 bộ tài nguyên khớp manifest. 3.7–3.16 có 10 `RunFlow`. 3.18 và 3.19 có SQL và bảng kết quả. 3.17 mới có đề cương.
- Đã giải mã đủ 15 GIF và xem các khung nguồn, chuyển động và kết quả đại diện. Tất cả rộng `1080 px`, lặp vô hạn, có thời lượng dương cho từng khung. Cả 82 PNG trùng pixel với khung đã mã hóa, gồm 15 poster trùng khung đầu. Các mốc dưới đây tính từ đầu GIF trên site hiện tại. Bản xem thử của skill và bộ ảnh site là hai đầu ra riêng.
- Dùng `readLessonUnits` và `readAnimation` để kiểm SQL sát luồng, dữ liệu bước, fingerprint và hash ảnh. **Bài 3.16** có heading xen giữa SQL chính và `RunFlow`. Parser đọc được `FROM → SELECT → ORDER BY` khi bỏ heading đó trong bản đọc thử. Cần đặt luồng trong cùng mục với SQL và thêm nhịp tính cửa sổ, vì bước `FROM` hiện đã bắt đầu từ `SoSanh` có sẵn kết quả.
- Kiểm nền trên `9d81ff1` cùng thay đổi đang có trong workspace. `npm test -- tests/animated-flow.test.ts` đạt 34/34. `npm run build` tạo 204 trang. `npm run check:dist` đạt, kiểm 286 trang và 4.411 liên kết. Lượt này chưa kiểm SQL live, tương tác trình duyệt hay nghiệm thu khả năng đọc ở 720/390 px.
- Quy ước lúc rà có SHA-256 `dd35a6ff0840d1f2c8ba937be61ec56755306e32984bcece21f3f6b02a277840`. Hai bản `references/authoring.md` ở `.agents` và `.claude` cùng SHA-256 `d6eb9aa84556b4b319de47f0217ea8f49ec58153dc9ade663d1f2bbf5c650f18`.

| Bài và GIF hiện tại | Khung / giây | Quan sát và điểm cần tạo lại |
|---|---:|---|
| [2.1 SELECT](../../../src/content/lessons/2-1-chon-cot-dat-ten-cot.mdx) · `2-1-select` | 27 / 9,45 | 3,1 s thấy ba cột trượt sang bảng đích. Thu `GioiTinh` ngay trong bảng, ổn định các cột rồi mới chuyển từ tiêu đề cũ sang bí danh. |
| [2.2 WHERE](../../../src/content/lessons/2-2-where-loc-nhu-autofilter.mdx) · `2-2-where` | 54 / 16,80 | 5,5 s ba dòng KD trượt sang phải, 8,55 s bảng đi ngược về đầu vào SELECT. Dùng nhịp thu NV001 tại chỗ từ mẫu mới, giữ NV020 với `Đã nghỉ`. |
| [2.3 Điều kiện](../../../src/content/lessons/2-3-and-or-in-between-like.mdx) · `2-3-conditions` | 40 / 15,40 | 6,0 s hai dòng đạt trượt sang bảng đích. Giữ hai trường hợp trượt khác nhau (`NV002` sai ngày, `NV030` sai phòng), đọc từng điều kiện rồi thu dòng tại chỗ. |
| [2.4 ORDER BY và TOP](../../../src/content/lessons/2-4-sap-xep-va-top.mdx) · `2-4-order-top` | 102 / 31,85 | Đã có mốc trùng ngày giả định và vạch TOP. 9,05 s cột trượt sang bảng khác, 27,85 s cả khối TOP đi sang phải. Giữ bộ lọc, phép chiếu, sắp hàng và giữ năm dòng trên cùng một bảng. Phân biệt cặp giả định NV040/NV044 với ngày thật. |
| [2.5 NULL](../../../src/content/lessons/2-5-null-o-trong.mdx) · `2-5-null` | 63 / 27,10 | 14,8 s `(chưa có)` đi sang bảng đã lấy cột. Hiện kết quả COALESCE bên cạnh Email của NV044 và NV008 trên cùng hàng trước khi thu cột. |
| [2.6 DISTINCT](../../../src/content/lessons/2-6-distinct-bo-dong-trung.mdx) · `2-6-distinct` | 98 / 25,60 | 12,7 s cặp đang đi sang đích chồng hình lên ô nguồn. So cả cặp, thu bản sao `KD/CV` tại chỗ và giữ `KD/CVC`. Giữ khóa dòng nội bộ khi hai giá trị nhìn giống nhau. |
| [2.7 Hàm chuỗi](../../../src/content/lessons/2-7-ham-chuoi-tieng-viet.mdx) · `2-7-strings` | 81 / 34,30 | 15,3 s và 22,0 s nhãn/số ký tự di chuyển ra bảng riêng. Hiện `RIGHT`, `UPPER`, `CONCAT` và `LEN` theo đúng MaNV, giữ số 0 đầu mã và dấu tiếng Việt trong ảnh cuối. |
| [2.8 Hàm ngày](../../../src/content/lessons/2-8-ham-ngay-tham-nien.mdx) · `2-8-dates` | 62 / 25,00 | 14,8 s phép tính `24` rời bảng nguồn, ảnh SELECT chỉ hiện 3/5 cột. Giữ mốc `20261021`, cho thấy `NULL` không qua lọc và lần đủ ba hợp đồng đạt tới số ngày trên cùng hàng. |
| [2.9 CASE](../../../src/content/lessons/2-9-case-when-ham-if.mdx) · `2-9-case` | 71 / 30,10 | 13,0 s nhãn đi sang bảng riêng. Giữ NV003, NV025, NV045 để thấy nhánh đầu, nhánh tiếp và ELSE. Hiện nhãn trên đúng hàng trước khi thu cột, giữ đủ cột SELECT hữu ích để đọc. |
| [3.1 Tổng hợp](../../../src/content/lessons/3-1-count-sum-avg.mdx) · `3-1-aggregate` | 114 / 51,60 | Đã có khung phép tính và giá trị CASE cạnh từng đơn. 5,8 s chín dòng còn trượt sang đích. Giữ 9 đơn tại chỗ sau WHERE, khung trọn đầu vào từng phép, DP001/DP002 và các ô đã tính ở vị trí cố định. Đọc được `9`, `16.0`, `1.78`, `5`, `12.0` ở cảnh cuối. |
| [3.2 GROUP BY](../../../src/content/lessons/3-2-group-by-pivottable.mdx) · `3-2-group-by` | 67 / 33,20 | 11,0 s hồ sơ đi sang bảng đã gộp khóa, 15,8 s số đếm đi sang bảng kết quả ngoài nhóm. Đưa khóa sang trái, gộp dọc, chèn dòng đếm ngay dưới thành viên rồi thu chi tiết. Giữ trọn BGD `2`, NS `5` và chú thích `[… còn 4 nhóm khác]` trước khi mở rộng. |
| [3.3 HAVING](../../../src/content/lessons/3-3-having-loc-sau-khi-gop.mdx) · `3-3-having` | 51 / 40,30 | 17,0 s số đếm sang bảng sáu nhóm, 26,7 s KD đi sang bảng khác. Giữ NV020 bị loại trước khi đếm, đủ thành viên của KD `13` và IT `10`, rồi thu các nhóm sai điều kiện `> 10` trong chính bảng nhóm. |
| [3.4 INNER JOIN](../../../src/content/lessons/3-4-inner-join-vlookup.mdx) · `3-4-inner-join` | 110 / 36,05 | 12,25 s đã có hai nguồn và chuyển ô theo cặp. Giữ bằng chứng cặp `MaPB` và `TenPB`. 21,85 s bốn cột lại được chép sang bảng khác. Sau JOIN, duy trì bảng kết qua SELECT và ORDER BY. |
| [3.5 LEFT JOIN](../../../src/content/lessons/3-5-left-join.mdx) · `3-5-left-join` | 76 / 31,50 | 14,8 s `NV047` nằm ở bảng riêng, 19,1 s các dòng đủ điều kiện đi sang phải. Dùng lại bản xem thử JOIN nếu còn đúng nguồn, cho NV047 và NV048 vào cùng bảng kết sau ba cặp NV021 và lọc `MaHD IS NULL` tại chỗ. |
| [3.6 Nhiều JOIN](../../../src/content/lessons/3-6-ket-nhieu-bang.mdx) · `3-6-multi-join` | 54 / 18,50 | Đã lấy bảng kết đầu làm nguồn của JOIN sau. 6,8 s đổi bố cục và một số mã xuống dòng, 12,6 s cột lại sang bảng đích. Giữ `NV021` qua hai `ON`, cho thấy đổi phạm vi khi thêm `NV001`, giữ mã/kỳ/số tiền đọc được trong khung giữa. |

## Phạm vi từng câu SQL

- Mỗi câu đầy đủ được giảng như một ví dụ riêng có một mã GIF. Mảnh cú pháp, SQL từng bước, biến thể chỉ nhắc bằng lời và đề bài tập dùng phần giải thích hiện có. Với 3.8, bổ sung riêng `UNION ALL` vì so sánh giữ/bỏ bản sao là mục tiêu chính và bài đã cho kết quả của cả hai dạng. Các tên bên dưới là tên dự kiến cho unit mới.
- Tổng dự kiến **36 GIF tích hợp cho 27 bài** gồm 15 GIF làm lại và 21 GIF mới. Storyboard thống kê cho 3.17 là đầu ra riêng. Phát hành GIF bài 3.17 sau khi ví dụ của bài có SQL, dữ liệu và kết quả đã kiểm. Mẫu `10, 20, 20, 40` trong skill chỉ là dữ liệu đề xuất.
- Giữ SQL, kết quả và tiền đề từng đề theo MDX. Nếu cần thêm bảng bước hoặc trường hợp minh họa mới, ghi phạm vi và chứng cứ SQL trước khi đưa vào hình. Mọi truy vấn bổ sung ở các đợt dưới là chỉ đọc theo §5. Không dùng ví dụ trùng đáp án bài tập.

## Điều kiện chung cho mỗi đợt

1. Chốt từng unit từ MDX và mục tự kiểm. Phiếu cảnh nằm cạnh nguồn dựng, có danh sách khóa/thứ tự/cột, tổng thật và phần trích, khung trước–giữa–sau, mốc thời gian và bàn giao giữa các bước. Trường hợp lỗi thời giữ nguyên báo lỗi trong build/test.
2. Dựng bản mẫu ở thư mục `temp/` riêng theo đợt. Với 2.2, dùng lệnh `render-preview.mjs` và các mốc chính xác trong [mẫu 10 giây](../../../.agents/skills/sql-course-gif/references/authoring.md#worked-timing-for-lesson-22). Phép kiểm ở khung giữa cần bắt được trường hợp các dòng đạt trượt sang bảng đích dù bảng cuối đúng. Chỉ thêm test khi một lỗi chuyển động hoặc ánh xạ chưa có kiểm bảo vệ.
3. Xuất bộ site bằng script của bài. Giữ GIF, poster, ảnh tĩnh cho từng bước và manifest trong `public/lesson-animations/<id>`. Phần **Xem từng bước** lấy bảng HTML từ `steps`. Bất kỳ source dựng/font/encoder dùng chung nào đổi đều phải dựng lại tất cả manifest tham chiếu source đó trong cùng đợt để site còn build được. Cập nhật lệnh hoặc mô tả trong hướng dẫn dựng khi chúng đổi, và chỉ đánh dấu đã đổi cảnh cho unit đã qua nghiệm thu hình.
4. Kiểm **source**, **SQL live**, **ảnh đã giải mã**, **HTML đã build** và **UI** riêng. Đối chiếu cột, dòng, tổng và thứ tự có cam kết trong SQL. Chỉ dùng lại SQL đã kiểm khi khớp đúng truy vấn/dữ liệu/phụ thuộc. Đối chiếu poster và ảnh tĩnh với GIF đã mã hóa. Xem một vòng ở 720 px và khung giữa mỗi thao tác. Ở 390 px, theo được cùng khóa qua bảng HTML hoặc ảnh gốc. Kiểm nút Dừng/Phát lại, mở từng bước bằng bàn phím, tắt JS, giảm chuyển động và lỗi tải ảnh. Bài nhiều unit cần kiểm ID và điều khiển của từng GIF hoạt động độc lập.
5. Mỗi đợt chốt bằng `npm test -- tests/animated-flow.test.ts`, test luồng/nội dung liên quan, `npm run build`, `npm run check:dist` và kiểm UI qua `npm run preview -- --port 4322`. Khi thay SQL, dữ liệu, YAML hoặc bài tập, áp dụng thêm kiểm API tương ứng §4.4. Trước khi gom phát hành, chạy `npm test`, `npm run check`, `npm run build` và `npm run check:dist`.
6. Với bài mới hoặc sửa nội dung đáng kể, giao reviewer riêng theo §4.5, dùng `gpt-6.1-terra`, effort `high`, `fork_turns: "none"`. Cung cấp phiên bản/diff và bằng chứng đã có. Kiểm tiền đề từng đề và lưu report gốc riêng. Giao thêm review tích hợp khi đổi quan hệ giữa các bài hoặc bộ dựng/component chung có tác động xuyên bài. Trạng thái Ready không thay kết quả kiểm kỹ thuật. Push/deploy theo quyền riêng của người làm khóa học.

## Đợt 1 · SELECT và WHERE cơ bản — 2.1, 2.2, 2.3

- [x] Dựng 2.2 trước từ `scripts/animations/where-scene.html` và `render-where.mts`, lấy bản HTML trong skill làm mẫu chuyển động. Khung giữa `WHERE` giữ header, NV001 đang mờ/thu và ba KD đã dồn lên một phần. Bước SELECT mở trên đúng trạng thái đó. Kiểm trích `4/48 → 3/14` và `NV020` vẫn `Đã nghỉ`.
- [x] Áp dụng mẫu chọn cột cho `select-scene.html` (2.1) và mẫu điều kiện cho `conditions-scene.html` (2.3). Xem `SELECT *` ở bước nguồn của 2.1 vẫn giữ đủ cột trong dữ liệu. Ở 2.3, giữ đúng `NV003`, `NV043`. Nếu cần minh họa đúng hai đầu `BETWEEN`, dùng ví dụ biên có nhãn riêng và đối chiếu SQL, ngoài phần trích thật.
- [x] Xuất lại bằng `npm run render:where-gif`, `npm run render:select-gif`, `npm run render:conditions-gif`. Lưu khung giữa thu dòng và thu cột cùng bảng, và trạng thái bí danh cuối để dùng làm mốc cho các đợt sau.

[Bằng chứng kiểm đợt 1](../../verification/2026-12-04-gif-dot-1.md) · [Review tích hợp](../../reviews/2026-12-04-gif-dot-1-tich-hop.md).

## Đợt 2 · Sắp xếp, NULL, bộ cột DISTINCT — 2.4, 2.5, 2.6

- [x] Dựng 2.4 từ `order-top-story.mts` và `order-top-scene.html`. Kiểm `45 → 5`, mốc sau NV044 và NV040 thứ sáu ở dữ liệu thật. Ở cảnh giả định cùng ngày, cho NV040 lên trước NV044 bằng khóa phụ `MaNV ASC`, rồi trở lại ngày thật trước TOP.
- [x] Dùng dữ liệu từ `storyboard.mts` cho 2.5 và 2.6. Cảnh một bảng xuất qua `render-table-flow.mts`. Kiểm `NULL`, chuỗi rỗng, `0` và ô đang chờ ở lớp hiển thị. Đối chiếu hai email và 19 cặp DISTINCT trong toàn tập.
- [x] Chạy `npm run render:order-top-gif`, `npm run render:null-gif`, `npm run render:distinct-gif`. Kiểm manifest khóa script đầu vào của từng bài và các phụ thuộc cùng dùng.

[Bằng chứng đợt 2](../../verification/2026-12-04-gif-dot-2.md) · [Review tích hợp](../../reviews/2026-12-04-gif-dot-2-tich-hop.md) · [Kiểm lại finding](../../reviews/2026-12-04-gif-dot-2-tich-hop-kiem-lai.md).

## Đợt 3 · Biểu thức trên từng dòng — 2.7, 2.8, 2.9

- [x] Dùng bộ dựng chung đã ổn định từ đợt 2. Dựng giá trị ngay trên hàng, rồi thu cột và đổi tiêu đề. Với 2.7, lần `NV011 → 011 - LÝ MINH KHOA → 12` và đối chiếu NV007. Với 2.8, kiểm thứ tự ngày và `SoNgayConLai = 10, 23, 24` cùng phạm vi ngày cố định. Với 2.9, kiểm WHEN đầu tiên đúng thắng và cả ba nhãn trên ba mã đã chọn.
- [x] Chạy `npm run render:strings-gif`, `npm run render:dates-gif`, `npm run render:case-gif`. Giữ nhịp tính đọc được trước phép chiếu, kể cả ở khung giữa. Đối chiếu fingerprint, build và tương tác trên cả ba bài.

[Bằng chứng đợt 3](../../verification/2026-12-04-gif-dot-3.md) · [Review tích hợp](../../reviews/2026-12-04-gif-dot-3-tich-hop.md).

## Đợt 4 · Tổng hợp, GROUP BY, HAVING — 3.1, 3.2, 3.3

- [x] Làm mẫu chèn dòng tổng hợp với `scripts/animations/level-three/3-2-group-by.mts`. Khung giữa có dòng tổng mở dưới nhóm và ô khóa gộp đang kéo dài. Tại chỗ còn đủ thành viên để đếm; giữ hai nhóm mẫu khi đưa nốt bốn nhóm vào bảng trước `ORDER BY`.
- [x] Dùng mẫu đó ở `3-3-having.mts`. Cho thấy NV020 rời bảng chi tiết, KD `13` và IT `10` thành hai dòng nhóm trước khi xét `> 10`. Khi có mở rộng đến sáu nhóm, cho thấy bốn dòng vào bảng và đổi nhãn phạm vi cùng lúc.
- [x] Dùng `3-1-aggregate.mts` để giữ đủ chín đơn và nối đầu vào của từng phép tới ô kết quả, gồm CASE trả `NULL` ở `COUNT` và `0` ở `SUM`. Giữ bảy chỉ tiêu đọc được. Xuất đủ 3.1–3.6 sau thay đổi bộ dựng chung và đối chiếu hash ảnh 3.4–3.6 với bản trước.

[Bằng chứng đợt 4](../../verification/2026-12-04-gif-dot-4.md) · [Review tích hợp](../../reviews/2026-12-05-gif-dot-4-tich-hop.md).

## Đợt 5 · JOIN nối tiếp và tự kết — 3.4, 3.5, 3.6, 3.7

- [x] Tích hợp mẫu 3.5 từ [thiết kế JOIN đã có](../specs/2026-12-04-join-mot-bang-design.md) và đối chiếu nguồn bản xem thử `temp/3-5-join-mot-bang/scene.html`. Lưu phần tái sử dụng vào source repo. Đối chiếu ba cặp `NV021`, thêm `NV047`/`NV048` trong nhịp riêng, hiện `NULL` lúc tới vị trí. Giữ `MaHD` qua `WHERE`, bỏ cột ở `SELECT`, cuối cùng mới xếp `NV047` trước `NV048`.
- [x] Áp dụng cho `3-4-inner-join.mts` và `3-6-multi-join.mts`. Ở 3.4, khóa `MaPB` dẫn tới đúng `TenPB`. Ở 3.6, giữ đủ khóa `(MaNV, MaHD)` và `(MaNV, KyLuong)` khi minh họa mốc `20260930`, hai hợp đồng hết hạn và kỳ `2026-09`. Theo dõi `NV021` qua hai `ON` và đối chiếu kết quả `45 → 43` ở dữ liệu bước.
- [x] Chuyển `RunFlow` của [3.7](../../../src/content/lessons/3-7-self-join-quan-ly.mdx) sang unit `3-7-self-join`. Dùng hai bí danh `nv`, `ql` của `NhanVien`, `NV005 → NV004` đối chiếu với `NV004` không có quản lý. Kiểm hai vai trò ở khung tránh nhầm khóa, 48 hồ sơ qua JOIN.
- [x] Mở đường dựng cho unit mới trong `render-level-three.mts`. Lấy mã bài đầy đủ từ ID (`3-7`, `3-10`, `3-19`), tìm đúng một MDX và đúng unit được yêu cầu theo bộ đọc hiện có. Hồi quy cho ID hai chữ số, nhiều unit cùng bài và ID không có trong MDX. Dựng lại tất cả bộ đã phụ thuộc file này cùng các ID JOIN đã sửa.

[Bằng chứng đợt 5](../../verification/2026-12-05-gif-dot-5.md) · [Review](../../reviews/2026-12-05-gif-dot-5-tich-hop.md) · [Kiểm lại tự kết](../../reviews/2026-12-05-gif-dot-5-kiem-lai.md) · [Kiểm lại nhãn phạm vi](../../reviews/2026-12-05-gif-dot-5-kiem-nhan-pham-vi.md).

## Đợt 6 · Hai nhánh và câu con theo khóa — 3.8, 3.9, 3.10

- [x] [3.8](../../../src/content/lessons/3-8-union-gop-danh-sach.mdx) · `3-8-union` cho hai nhánh `9` và `76` vào cùng stack rồi giữ `41` mã. `3-8-union-all` dùng hai nhánh đó và giữ `85` lần xuất hiện. Chọn một mã lặp trong một nhánh và một mã xuất hiện ở hai nhánh từ dữ liệu kiểm. `ORDER BY` cuối sắp bảng chung. Mỗi unit gắn ngay dưới SQL tương ứng với ID riêng.
- [x] [3.9](../../../src/content/lessons/3-9-subquery.mdx) · `3-9-subquery-in`, dựng tập mã từ `DonNghiPhep` rồi soi mã ngoài, có `NV005` đạt và `NV001` trượt. `IN` trả 9 hồ sơ, khóa ngoài không được nhân bởi số dòng câu con. `EXISTS` đang là mảnh mô tả, giữ riêng trong phần vận dụng.
- [x] [3.10](../../../src/content/lessons/3-10-subquery-trong-select.mdx) · `3-10-scalar-subquery`, ghim `MaNV` ngoài, lần `NV021 → 3` và một hồ sơ không có hợp đồng `→ 0` theo COUNT. Đặt số vào đúng hàng rồi mới thu cột. Các ví dụ lỗi nhiều dòng/nhiều cột giữ vai trò đối chiếu trong lời giảng.
- [x] Xuất bốn unit bằng `render-level-three.mts`. Kiểm hai GIF 3.8 khi cùng nằm trên một trang và nhánh UNION có bảng HTML riêng cho từng đầu vào.

[Bằng chứng đợt 6](../../verification/2026-12-05-gif-dot-6.md) · [Review tích hợp](../../reviews/2026-12-05-gif-dot-6-tich-hop.md).

## Đợt 7 · Câu con làm nguồn và CTE — 3.11, 3.12

- [x] [3.11](../../../src/content/lessons/3-11-subquery-trong-from.mdx) · `3-11-derived-table`, tổng hợp thành nguồn `t` có đúng `MaNV, SoHopDong`. Cho thấy một dòng `NV004 = 1` bị loại và `NV021 = 3` qua `>= 2`, phạm vi `46 → 7`.
- [x] [3.12](../../../src/content/lessons/3-12-cte-tung-buoc.mdx) · `3-12-cte`, lần `9` đơn → `3` tổng loại → `2` loại đạt. Giữ ngưỡng `5` để thấy `Nghỉ ốm = 5` được giữ. Tên hai CTE bám SQL. Mảnh SELECT kiểm CTE lấy dữ liệu của bước đó, dùng bảng đối chiếu hiện có.
- [x] Xuất hai unit. Khi đưa bảng trung gian sang vùng khác, giữ cả header, khóa và phạm vi. Bảng trung gian là cách giải thích nguồn logic của câu ngoài.

[Bằng chứng đợt 7 và kiểm tích hợp](../../verification/2026-12-05-gif-dot-7.md) · [Review](../../reviews/2026-12-05-gif-dot-7-tich-hop.md) · [Kiểm lại](../../reviews/2026-12-05-gif-dot-7-kiem-lai.md) · [Review tích hợp đợt 5–7](../../reviews/2026-12-05-gif-dot-5-7-tich-hop.md) · [Kiểm lại bằng chứng](../../reviews/2026-12-05-gif-dot-5-7-kiem-bang-chung.md) · [Bản lưu bằng chứng](../../verification/2026-12-05-gif-dot-5-7-evidence.json).

## Đợt 8 · Xếp hạng và truy xuất dòng — 3.13, 3.14

- [x] [3.13](../../../src/content/lessons/3-13-xep-hang-row-number-rank.mdx) · `3-13-row-number` đi qua đánh số từng `MaNV` rồi lọc `= 1`; `3-13-nv021-rank` dừng trên ba hợp đồng của NV021; `3-13-ranking-ties` đối chiếu bốn hợp đồng có hai cặp cùng ngày. Kiểm `RANK` là `1,1,3,3`, `DENSE_RANK` là `1,1,2,2`, `NTILE(3)` là `1,1,2,3`. Khóa phụ `MaHD` của `ROW_NUMBER` không chuyển vào điều kiện đồng hạng của `RANK`.
- [x] [3.14](../../../src/content/lessons/3-14-truy-xuat-dong.mdx) · `3-14-window-offsets` ghim `MaNV/KyLuong`, vẽ dòng trước/sau và hai biên khung. Với NV041 chỉ có một dòng, cả hai offset là `NULL`. `3-14-filter-after-lead` tính trên hai kỳ rồi chỉ hiện tháng 8; ô kỳ sau của NV001 vẫn là `19`.
- [x] Xuất năm unit. Đối chiếu từng ranh giới phân vùng, giữ số dòng qua phép tính cửa sổ và chỉ giảm dòng khi bước lọc thực sự áp dụng.

[Bằng chứng đợt 8](../../verification/2026-12-06-gif-dot-8.md) · [Dữ liệu và hash](../../verification/2026-12-06-gif-dot-8-evidence.json) · [Review](../../reviews/2026-12-06-gif-dot-8-tich-hop.md) · [Kiểm lại](../../reviews/2026-12-06-gif-dot-8-kiem-lai.md).

## Đợt 9 · Tổng hợp cửa sổ và lũy kế — 3.15, 3.16

- [x] [3.15](../../../src/content/lessons/3-15-tong-hop-voi-over.mdx) · `3-15-window-aggregate`, nối tổng và số dòng của từng phòng trở lại mỗi hàng. Chọn đủ một phân vùng đại diện để đọc phép tính, đối chiếu IT `9` dòng và KT `7` dòng, cuối vẫn đủ `16` dòng. Giữ phần đối chiếu với bảng `GROUP BY` ngoài luồng chính.
- [x] [3.16](../../../src/content/lessons/3-16-luy-ke-so-thang-truoc.mdx) · `3-16-monthly-input` cho thấy tổng tháng `14, 20, 11` từ câu SQL đầu. Đặt `3-16-running-total` cùng mục với câu SQL chính và có các nhịp `TongTheoThang → SoSanh → SELECT ngoài`. Xác minh lũy kế `14, 34, 45`, `KyTruoc = NULL, 14, 20` và chênh lệch `NULL, 6, -9`. Minh họa tháng bị thiếu chỉ ở ví dụ có nhãn, theo đúng quy ước dòng trước trong bài.
- [x] Xuất ba unit. Kiểm trạng thái trước `SoSanh` còn các dòng tháng gốc và khung mở rộng trước khi hiện lũy kế. Đối chiếu HTML luôn hiện đủ lời giải thích và bảng nguồn.

[Bằng chứng đợt 9](../../verification/2026-12-06-gif-dot-9.md) · [Dữ liệu và hash](../../verification/2026-12-06-gif-dot-9-evidence.json) · [Review](../../reviews/2026-12-06-gif-dot-9-tich-hop.md) · [Kiểm lại](../../reviews/2026-12-06-gif-dot-9-kiem-lai.md).

## Đợt 10 · Xoay bảng, kiểm dữ liệu và storyboard thống kê — 3.18, 3.19, 3.17

- [x] Lượt 10a cho [3.18](../../../src/content/lessons/3-18-pivot-xoay-bang.mdx). Dựng `3-18-pivot-input`, `3-18-pivot-case` và `3-18-pivot-sum` dưới ba câu hoàn chỉnh. Phiếu cảnh xoay bảng coi `PIVOT` là phần nguồn của truy vấn. Cho mỗi tổ hợp tháng–loại đi vào đúng ô, gồm tháng 8 `Phép năm = 12`, tháng 8 `Việc riêng = NULL` và tháng 10 `Nghỉ ốm = NULL`. Kiểm `SUM(CASE...)` và `PIVOT` khớp ở cả ba tháng. Ví dụ `PIVOT(COUNT...)` hiện là mảnh cú pháp, giữ ở phần giải thích.
- [x] Lượt 10b cho [3.19](../../../src/content/lessons/3-19-soi-chat-luong-du-lieu.mdx). Lần lượt tạo `3-19-duplicate-ids`, `3-19-missing-email`, `3-19-date-order` dưới ba câu SQL. Kiểm `1` nhóm CCCD tương ứng `2` hồ sơ, `2` dòng email thiếu (`NV044`, `NV045`), `1` hợp đồng đảo ngày (`HD2025-003`). Nếu minh họa chuỗi rỗng hoặc dấu cách, ghi đó là ví dụ điều kiện riêng; hai email thực tế trong bảng nguồn là `NULL`. Cảnh cuối của mỗi unit giữ đúng đơn vị đếm.
- [x] Lượt 10c độc lập cho [3.17](../../../src/content/lessons/3-17-thong-ke-cua-so.mdx). Ghi storyboard `3-17-window-statistics` trên dãy minh họa `10, 20, 20, 40`: giữ thứ tự nguồn, đánh dấu hai giá trị bằng nhau, rồi cho thấy hai ngưỡng phân vị mà skill đề xuất (`25` liên tục và `20` rời rạc). Chỉ gắn vào site khi có SQL khớp bài, tập dữ liệu và kết quả được kiểm. Lượt này có thể tiến hành riêng nếu đề cương chưa bổ sung cùng 3.18–3.19.
- [x] Xuất và kiểm sáu unit 3.18–3.19 riêng theo lượt. Kiểm đủ toàn bộ bài chương 2–3, cả HTML và đường vào học, trước khi kết thúc chương trình tạo lại GIF.

[Nghiệm thu chương 2–3](../../verification/2026-12-06-gif-chuong-2-3.md) · [Kiểm kê 28 bài và 36 GIF](../../verification/2026-12-06-gif-chuong-2-3-inventory.json) · [Đợt 10a](../../verification/2026-12-06-gif-dot-10a.md) · [Đợt 10b](../../verification/2026-12-06-gif-dot-10b.md) · [Storyboard 3.17](../../../scripts/animations/level-three/3-17-window-statistics.md) · [Review tích hợp](../../reviews/2026-12-06-gif-dot-8-10-tich-hop.md).
