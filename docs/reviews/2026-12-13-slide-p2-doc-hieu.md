# Review độc lập: slide Phần 2 (đọc hiểu SQL), lượt 2026-12-13

**Đối tượng:** `src/content/presentations/co-ban.mdx`, worktree `slide-phan-2`, HEAD `efb3a4c`; 24 slide, 17 tình huống.
**Vai:** Business Consultant khó tính, chỉ biết Excel, đã học 2.1–2.12. Cấu hình agent do phiên giao; công cụ không xác nhận model/effort thực tế.
**Đã đọc:** spec đã duyệt (Mục đích, Mục tiêu, Không làm, Thiết kế), `docs/quy-uoc.md` 4.5/4.7, `docs/presentation-template.md`, bài nguồn 2.4, 2.5, 2.7–2.12 (mục "Cấu trúc mới") và đoạn LIKE của 2.3, 5 component trình chiếu, `dist/bai-giang/co-ban/` (cả bản lớp lẫn bản người giảng), manifest và khung đầu `from.png` của cả 15 scene, vài khung cuối (2-4-top-with-ties/top, 2-8-convert/order, 2-8-dates/order, 2-9-case/order, 2-9-ratio/order). Không dùng browser, SQL, API, test, build; không đọc report cũ, seed hay secret.
**Cách làm:** tự đọc SQL và bảng trích của từng đề, lần ra kết quả trước, rồi mới đối chiếu `answer` và GIF.

## Kết luận ngắn

17 đáp án đều đúng với câu SQL, bảng trích và GIF. Thẻ cấu trúc hàm đúng cú pháp SQL Server và khớp tên tham số bài nguồn. Cần sửa 1 chỗ thiếu tiền đề (WITH TIES) và nên sửa vài chỗ tiền đề mỏng, một câu ghi chú sai, một câu ghi chú không chính xác.

## Finding

### Cần sửa

**F1. 2.4 `moi-nhat`, tình huống WITH TIES: học viên không có định nghĩa WITH TIES ở đâu cả.**
- Câu gốc: đề hỏi "Với giả định bên phải, câu này trả mấy dòng? Vì sao có cả NV040 và NV044?". Slide `cau-truc-4` chỉ nói DESC/ASC và "TOP (5) lấy tối đa 5 dòng". Ghi chú slide đề chỉ nói "Tách dữ liệu gốc khỏi giả định" và "Hay hiểu nhầm" đã giả định người nghe biết WITH TIES; "Ý cần nói" không định nghĩa. Từ này chỉ được dạy trong mục "Vận dụng" của bài 2.4.
- Tác động: không trả lời được chỉ từ slide trước, SQL, bảng, giả định; câu "vì sao" hỏi đúng điều chưa dạy. Trái ràng buộc "đề đủ tiền đề" của spec.
- Đề xuất: thêm một câu vào `explanation` của `cau-truc-4` (hoặc dòng tiền đề dưới câu SQL của đề), nêu rằng WITH TIES lấy thêm các dòng có cùng giá trị ORDER BY với dòng cuối của TOP, và đồng hạng xét theo mọi cột trong ORDER BY. Thêm câu định nghĩa vào "Ý cần nói" của slide đề.

### Nên sửa

**F2. 2.4 WITH TIES: bảng trích không phải đúng các dòng đầu vào của GIF.**
- Khung đầu GIF `2-4-top-with-ties` ghi "Trích 8/48 dòng" (có NV020 đã nghỉ và NV029), bước "SQL từng bước" nói 8 hồ sơ và 45 đang làm. Slide hiện 6 dòng đã lọc "đang làm" với caption "Sáu hồ sơ đang làm mới vào làm nhất". Spec (Thiết kế, quy tắc bảng trích) yêu cầu bảng là các dòng đầu vào của GIF; đề này không còn kiểm WHERE và khi mở lời giải, GIF hiện tập dòng khác với bảng.
- Đề xuất: chọn một trong hai cách. Dùng đủ các dòng của GIF (cần kiểm vừa khung 1280×720, hiện 6 dòng đã sát). Hoặc sửa caption nói thật: chỉ hiện 6 trong 8 hồ sơ của hình, đã bỏ hồ sơ đã nghỉ và hồ sơ cũ hơn, kèm lý do để câu hỏi không cần các dòng đó.

**F3. Quy tắc "so sánh với NULL cho UNKNOWN, WHERE bỏ dòng" chỉ nằm trong ghi chú người giảng.**
- Vị trí: 2.5 `giu-null` ("nhờ vế nào của OR?") và 2.11 `het-han` (dòng HD2015-001 có NgayKetThuc NULL). Slide `cau-truc-5` trên màn chiếu chỉ có `IS NULL`, `COALESCE` và câu "NULL nghĩa là chưa có giá trị"; UNKNOWN chỉ có trong "Giải thích" của ghi chú.
- Tác động: người chưa biết quy tắc này có thể cho rằng hàng NULL cũng thỏa vế `<>` ở `giu-null`, hoặc không chắc NULL có qua `>=`/`<=` ở `het-han`. Đáp án đúng nhưng không suy ra được từ màn chiếu.
- Đề xuất: thêm vào `note` hoặc một dòng syntax của `cau-truc-5`: "`=`, `<>`, `>=`… với NULL cho UNKNOWN; WHERE chỉ giữ dòng điều kiện đúng". `cau-truc-11`/`het-han` nhắc lại bằng một mệnh đề.

**F4. 2.8 `doc-ngay`: ba chỗ đọc câu SQL chưa được nói trên màn.**
- `FROM (VALUES …) AS TepHR(MaDong, NgayGoc)` là cú pháp mới (bài 2.8 giải thích, slide thì không). Caption "Bốn dòng giả lập từ tệp Excel" chỉ gợi ý.
- Dòng NgayGoc là NULL đi qua LTRIM/RTRIM/NULLIF/TRY_CONVERT vẫn ra NULL: slide không nói.
- `CAST` không có dòng nào trong thẻ cấu trúc 2.8, chỉ xuất hiện trong sơ đồ không kèm lời; sau đó 2.10 và 2.11 dùng `CAST('…' AS date)` ở cả thẻ lẫn đề.
- Đề xuất: thêm một dòng `CAST(giá_trị AS kiểu_đích)` vào thẻ 2.8 (hoặc vào tiền đề 2.10) và một câu vào caption/ghi chú nói `VALUES` tạo bảng tạm, mỗi cặp là một dòng.

**F5. 2.11: mốc trên dùng `<=`, ngay sau slide 2.10 dùng `<`, không có chỗ nào giải thích.**
- Slide 2.10 giải thích rõ `<` (đủ tháng, kể cả khi có giờ). Slide 2.11 không nói vì sao ở đây lấy cả mốc trên; ghi chú chỉ nói ngày chốt vẫn được giữ.
- Tác động: người học hỏi "tại sao" sẽ không có câu trả lời trong slide (lý do là yêu cầu "lấy cả hai đầu" của bài 2.11).
- Đề xuất: một câu ở `note` của `cau-truc-11`: yêu cầu lấy cả ngày thứ 30 nên dùng `<=`.

**F6. 2.1 `chon-cot`: đề hỏi điều slide ngay trước đã nói.**
- `cau-truc-1` có cùng câu SQL, bước SELECT "Chọn ba cột" và bước kết quả "3 cột"; đề hỏi "Kết quả có mấy cột". Spec (Thiết kế, ý cuối) dặn đề không hỏi điều slide cấu trúc đã nói. Tương tự nhẹ: 2.6 và 2.4 dùng lại đúng câu SQL của slide trước (chấp nhận được vì spec giữ ví dụ bài mệnh đề).
- Đề xuất: bỏ "mấy cột"; hỏi giá trị cụ thể một dòng (ví dụ cột Họ tên và Ngày vào làm của một hồ sơ trong bảng trích) hoặc tiêu đề cột.

### Ghi chú người giảng

**F7. 2.3 `cau-truc-3`, "Ý cần nói: Đối chiếu từng điều kiện với hai hồ sơ."** Slide này không hiện hồ sơ nào (chỉ câu SQL và 3 bước logic); câu thuộc về slide đề. Đề xuất: đổi thành đọc từng điều kiện của WHERE và chỉ vào AND thứ hai thuộc BETWEEN.

**F8. 2.7 `cau-truc-7`, "CONCAT nhận bao nhiêu phần cũng được".** Không chính xác: CONCAT trong SQL Server nhận từ 2 đến 254 giá trị. Đề xuất: "CONCAT nhận từ hai phần trở lên".

**F9. Hai chỗ ghi chú lệch vai hoặc gần trùng.**
- 2.9 `ty-le`, "Hay hiểu nhầm: Thiếu ngày công… nghỉ không phép": slide đề không có dòng thiếu công nào; không liên quan việc đọc câu. Gợi ý thay bằng một hiểu nhầm khi đọc (ví dụ ChenhLech là phép trừ chứ không phải phần trăm, hoặc TyLePhanTram là thang 100).
- 2.12: "CASE xét hết mọi WHEN" (slide cấu trúc) và "Đảo hai WHEN vẫn ra cùng nhóm" (slide đề) là cùng một hiểu nhầm, câu chữ khác nhau. Không y nhau nhưng lặp ý; slide đề có thể dùng hiểu nhầm khác (WHERE chạy trước CASE nên hồ sơ đã nghỉ không được gán nhóm).

### Biên tập nhỏ

- 2.8 `cau-truc-8`: heading "Mỗi hàm trả gì" nhưng sơ đồ không có LTRIM/RTRIM và có thêm CAST không nằm trong thẻ. Ghi chú "Xem cột gốc để phân biệt" nên là xem cột NgaySach (hàng chỉ có dấu cách nhìn như trống ở cột gốc).
- 2.7 `cau-truc-7`: tiêu đề không nêu LEN dù thẻ có LEN.
- 2.3 `cau-truc-3`: câu về LIKE đứng giữa phần giải thích IN/AND/BETWEEN, không có LIKE trong câu SQL; ký tự đại diện đã hiện lại ở khối LIKE của slide đề. AND thứ hai nằm trong BETWEEN chưa được chỉ ra, người mới dễ đọc thành ba điều kiện (cả slide cấu trúc lẫn đề 2.3 đều viết BETWEEN … AND … sau một AND khác).
- 2.11 `cau-truc-11`: "qua ranh giới đơn vị" chưa được giải thích trên slide nào (slide 2.10 không có DATEDIFF); ví dụ 0 và 30 ngày đủ cho đơn vị day, nhưng nên nói rõ "ở đây đơn vị là day".
- 2.10 `cau-truc-10`: "-1 cho tháng trước, 1 cho tháng sau" dễ đọc thành chỉ có hai giá trị; chính xác hơn là cộng số_tháng tháng rồi lấy ngày cuối tháng.
- 2.4 `moi-nhat` lời giải: "Trên HRM_Demo" chưa được định nghĩa trong slide; đổi thành "trên dữ liệu thật" cho nhất quán với "Toàn bộ dữ liệu" ở các đề khác.
- Ngày trong bảng theo dd/mm/yyyy, trong GIF và alt theo yyyy-mm-dd; nên để người giảng biết khi chiếu hai cái cạnh nhau.
- Cỡ chữ: SQL ở đề 18px, thẻ cấu trúc 19px, hint trong sơ đồ 17px (quy đổi khoảng 16–17px trên canvas 1280×720), thấp hơn chữ thân bài. SQL là đối tượng chính của buổi đọc hiểu nên cần xem lại trên màn chiếu thật (chưa đo).

## Bảng tiền đề từng đề

"Đủ" = trả lời được chỉ từ slide cấu trúc ngay trước, câu SQL, bảng trích, giả định hiện trên đề.

| ID (tình huống) | Tiền đề cần | Có trên màn không | Ghi |
|---|---|---|---|
| chon-cot | SELECT liệt kê cột; AS đặt tiêu đề | Đủ | F6: "3 cột" đã hiện ở slide trước |
| loc-phong | WHERE giữ dòng thỏa điều kiện, chỉ xét điều kiện viết ra | Đủ | cột TrangThai có trong bảng |
| ghep-dieu-kien (IN) | IN, AND, BETWEEN tính cả hai mốc | Đủ | AND trong BETWEEN chưa chỉ rõ |
| ghep-dieu-kien (NOT IN) | NOT IN loại hai phòng | Đủ | ghi chú slide trước + câu hỏi nói rõ |
| ghep-dieu-kien (LIKE) | `_` một ký tự, `%` từ 0 ký tự | Đủ | chú giải hiện ngay trong đề; không có bảng nhưng tên cho sẵn trong câu hỏi |
| moi-nhat (TOP) | DESC/ASC, TOP(5) tối đa 5 dòng, WHERE trước ORDER BY | Đủ | caption khẳng định bảng chứa mọi người vào làm từ một ngày; chỉ kiểm được bằng GIF/bài nguồn |
| moi-nhat (WITH TIES) | WITH TIES là gì; đồng hạng theo cột ORDER BY | **Thiếu** | F1, F2 |
| gia-tri-thieu (COALESCE) | IS NULL, COALESCE lấy giá trị đầu tiên khác NULL | Đủ | |
| gia-tri-thieu (OR IS NULL) | IS NULL; so sánh `<>` với NULL không đúng | Thiếu nhẹ | F3 |
| cap-ma | DISTINCT xét cả cặp; ORDER BY nhiều khóa | Đủ | thứ tự chữ (cái ngắn đứng trước) là kiến thức thường |
| nhan | RIGHT, UPPER, CONCAT, LEN, đọc hàm lồng từ trong ra | Đủ | LEN: "không tính dấu cách ở cuối" ngầm hiểu dấu cách giữa chữ vẫn tính |
| doc-ngay (2 mức: 002; 003–004) | LTRIM/RTRIM, NULLIF, TRY_CONVERT trả NULL khi sai; NULL qua hàm vẫn NULL | Thiếu nhẹ | F4 |
| ty-le | ROUND, NULLIF mẫu số, nhân 100.0; IN từ 2.3 | Đủ | |
| loc-thang | EOMONTH, DATEADD, hai mốc dưới/trên; >=, < | Đủ | mốc đã cho sẵn qua sơ đồ |
| het-han | DATEADD, DATEDIFF thứ tự tham số; mốc trên; NULL không qua so sánh | Thiếu nhẹ | F3, F5 |
| tham-nien (xếp nhóm) | CASE chọn nhánh đúng đầu tiên; DATEADD(year) <= ngày chốt; ELSE | Đủ | giả định ngày chốt hiện cùng đề |
| tham-nien (đổi WHEN) | như trên | Đủ | ngày vào làm và ngày chốt có trong khối tĩnh |

## Phần giữ được

- Cả 17 đáp án khớp với câu SQL, bảng trích, và khung đầu cùng khung cuối của GIF đã xem. Câu SQL của đề trùng prop `query` bài nguồn.
- 14 trong 15 bảng trích khớp từng dòng với khung đầu GIF tương ứng; ngoại lệ duy nhất là F2.
- Thẻ cấu trúc 2.5, 2.7–2.12: cú pháp và ý nghĩa đúng SQL Server (RIGHT/UPPER/CONCAT/LEN, LTRIM/RTRIM, NULLIF, TRY_CONVERT, ROUND, EOMONTH, DATEADD, DATEDIFF, CASE); tên tham số khớp bài nguồn (`EOMONTH(ngày_gốc, số_tháng)`, `DATEADD(đơn_vị, số_lượng, ngày_gốc)`, `DATEDIFF(đơn_vị, ngày_đầu, ngày_cuối)`, `ROUND(số, số_chữ_số)`, `TRY_CONVERT(kiểu_đích, giá_trị_nguồn, mã_định_dạng)`). Biểu thức lồng khớp bài.
- Sơ đồ ví dụ đúng (EOMONTH ra 31/10 và 30/11; DATEADD 30 ngày ra 20/11/2026; các phép tính tỷ lệ; NV025 qua CASE), không trùng dòng hay giá trị mà đề kế tiếp hỏi. Các giá trị trùng là nguyên tắc dùng chung (COALESCE ra nhãn khi ô NULL) và dòng không được hỏi (001 ở 2.8, NV001 ở 2.9).
- Hết các lệch đã nêu: LIKE ở 2.3, LEN ở 2.7, tham số -1 ở 2.10, BETWEEN và `>=`/`<=` ở 2.11; giả định WITH TIES và bản chốt 2.12 hiện cả hai trạng thái.
- Hai slide cùng bài không có "Hay hiểu nhầm" hay "Giải thích" y nhau (xét trong 12 cặp). Ghi chú còn lại đúng kỹ thuật (UNKNOWN, chia số nguyên, MONTH so cả mọi năm, DATEDIFF đảo ngày cho số âm, CASE dừng nhánh đúng đầu).
- Bản lớp không chứa ghi chú, bản người giảng có 24 khối. Alias `loai-phong`, `dong-hang`, `tim-ten`, `giu-null`, `kiem-tra`, `co-ban` còn trong dist. Mọi slide 2 phút, tổng 48.

## Chưa xác minh

- Bố cục 1280×720 (tràn, cuộn, cỡ chữ thật) cả hai trạng thái: không dùng browser. Chỉ ước lượng: các dòng chữ SVG dài nhất vừa khung với Segoe UI (tiêu đề cột COALESCE ở sơ đồ 2.5 còn dư khoảng 15px); font khác chưa kiểm. Đề 2.4 WITH TIES (6 dòng + giả định) và 2.12 (13 dòng SQL + đáp án) là hai nơi sát khung nhất.
- Các số tổng (48, 14, 2, 1, 8, 9, 19, 45…) và các khẳng định về bảng đầy đủ ("mọi người vào làm từ 05/05/2025", "45 đang làm") chỉ đối chiếu với manifest/GIF và bài nguồn, không với database.
- GIF: chỉ xem khung đầu của 15 scene và vài khung cuối; chưa giải mã từng khung của `animation.gif`, chưa xem nút phóng to, dừng/phát, bản giảm chuyển động, `details` không JavaScript, đồng bộ theo người giảng.
- Dist: nội dung văn bản khớp MDX ở mọi slide đã so; chưa chứng minh dist được build đúng từ HEAD `efb3a4c`.
- Không đọc `docs/verification/2026-12-13-slide-p2-doc-hieu.md` (bằng chứng của tác giả) để giữ độc lập; vì vậy không biết tác giả đã kiểm gì.
