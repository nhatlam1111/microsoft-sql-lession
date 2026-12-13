# Slide Phần 2: cấu trúc hàm và đề đọc hiểu SQL

Ngày 13/12/2026. Bộ slide `src/content/presentations/co-ban.mdx` (PR #26, main `e2af289`). Worktree `E:/Projects/SQL-Lession-wt/slide-phan-2`, nhánh `claude/slide-phan-2`.

## Mục đích

Người làm khóa học muốn học viên **đọc hiểu được câu SQL** sau buổi tổng hợp Phần 2. Bộ hiện tại có hai chỗ đi ngược mục đích đó:

- Ở các bài về hàm (2.5, 2.7–2.12), slide "Cấu trúc câu SQL" in nguyên câu SELECT–FROM–WHERE. Người học không thấy cấu trúc của hàm: tên hàm, các tham số, giá trị trả về.
- Ở slide thực hành, câu SQL bị ẩn cho tới khi mở lời giải. Đề là một yêu cầu nghiệp vụ kèm bảng trích, nên học viên không đọc SQL lần nào. Slide cấu trúc lại thường đã nêu đúng đáp án của đề kế tiếp (2.5, 2.8, 2.9, 2.11, 2.12).

Người làm khóa học chọn cách A: giữ khung 24 slide, sửa cả slide cấu trúc của bài hàm lẫn toàn bộ đề.

## Mục tiêu

1. Slide cấu trúc của 2.5, 2.7, 2.8, 2.9, 2.10, 2.11, 2.12 trình bày **cấu trúc hàm** (2.12 là cấu trúc biểu thức `CASE`, 2.5 gồm điều kiện `IS NULL` và hàm `COALESCE`) thay cho câu truy vấn đầy đủ.
2. Cả 17 tình huống thực hành trở thành đề **đọc câu SQL rồi đoán kết quả**: câu SQL hiện ngay khi đặt câu hỏi, cạnh bảng trích làm đầu vào.
3. Ví dụ trên slide cấu trúc không trùng dòng hay giá trị mà đề kế tiếp hỏi.
4. Hết các chỗ lệch giữa hai slide của cùng bài đã nêu khi review: 2.3 (đề có LIKE, slide cấu trúc không nhắc), 2.7 (đề có LEN), 2.10 (tham số `-1` của EOMONTH chưa giải thích), 2.11 (BETWEEN ở slide cấu trúc, `>=`/`<=` ở đề, ghi chú nói "dấu lớn hơn hoặc bằng").
5. Giả định của tình huống WITH TIES (2.4) hiện cùng ví dụ ở cả trạng thái đề lẫn lời giải.
6. Ghi chú người giảng hợp với vai trò từng slide. Hai slide của cùng bài không chép y nhau phần "Hay hiểu nhầm" và "Giải thích".

## Không làm

- Không đổi thời lượng. Người làm khóa học dặn bỏ qua; giữ `minutes` hiện có (2 phút mỗi slide, tổng 48) để test tổng thời lượng vẫn đúng.
- Không dựng lại GIF, không đổi bài MDX 2.1–2.12, không đổi bộ `lam-quen`, Arcade hay database.
- Không thêm slide, không đổi ID slide hay alias (liên kết chia sẻ phải còn dùng được).
- Câu phân bổ thời lượng trong ghi chú slide đầu giữ nguyên, vì [presentation-template.md](../../presentation-template.md) yêu cầu ghi cách phân bổ ở slide mở đầu.

## Điều không được xảy ra

- Đề biến thành bài viết SQL. Mục tiêu là đọc hiểu; học viên đọc câu có sẵn rồi nói kết quả.
- Slide chật chữ hoặc phải thu nhỏ chữ cho vừa. Quy ước 4.7 yêu cầu màn chiếu ít chữ, canvas 1280×720, vùng nội dung khoảng 1168×500.
- Đề thiếu tiền đề: mọi câu hỏi phải trả lời được chỉ từ câu SQL, bảng trích và slide cấu trúc ngay trước.
- Đáp án lệch với GIF đang dùng.

## Ràng buộc

- Quy ước [4.7](../../quy-uoc.md) và [presentation-template.md](../../presentation-template.md) là chuẩn. Giữ giá trị dẫn chứng của bài gốc: tham số hàm đặt tên đúng như bài (`DATEADD(đơn_vị, số_lượng, ngày_gốc)`, `DATEDIFF(đơn_vị, ngày_đầu, ngày_cuối)`, `EOMONTH(ngày_gốc, số_tháng)`, `ROUND(số, số_chữ_số)`, `NULLIF(a, b)`…). Ví dụ trên thẻ cấu trúc lấy từ chính bài nguồn.
- Đề dùng nguyên câu SQL của bài nguồn mà GIF đã dựng (prop `query` hiện có), nên GIF vẫn khớp lời giải. Bảng trích chỉ chứa những dòng có trong GIF; câu hỏi chỉ hỏi những dòng đó.
- `SqlFlow`, `QueryFigure`, `Practice`, `FunctionDiagram` chỉ được dùng trong `co-ban.mdx`, nên sửa component không ảnh hưởng bộ khác.
- Bản không JavaScript vẫn dùng `details` để mở lời giải. Giữ phóng to, dừng/phát GIF, "SQL từng bước", bản tĩnh khi giảm chuyển động, đồng bộ theo người giảng.
- Database chỉ đọc. Không push hay deploy khi người làm khóa học chưa đồng ý.

## Các cách đã cân nhắc

- **A. Sửa cả hai phần, giữ khung (đã chọn).** Thêm chế độ "cấu trúc hàm" cho slide cấu trúc, hiện SQL ở trạng thái đề, viết lại 17 câu hỏi. Sửa vài component và nội dung bộ slide; GIF giữ nguyên. Là cách duy nhất phục vụ trọn mục tiêu đọc hiểu.
- **B. Chỉ đổi slide cấu trúc của 7 bài hàm.** Nhanh, nhưng đề vẫn giấu SQL, học viên chưa luyện đọc.
- **C. Tách mỗi bài hàm thành 3 slide.** Rộng chỗ hơn nhưng dài thêm khoảng 7 slide, phần giữa dễ lặp hai phần kia.

## Thiết kế

### Slide cấu trúc của bài hàm

Cột trái là thẻ cấu trúc thay cho câu SQL đầy đủ. Mỗi hàm một dòng cú pháp (tên hàm tô màu, tham số tiếng Việt như bài nguồn), dưới đó một dòng ngắn nói hàm trả gì. Nếu bài lồng hàm thì thêm một dòng cách đọc ("Hàm lồng nhau: đọc từ trong ra ngoài") kèm biểu thức lồng thật của bài. Cột phải giữ sơ đồ ví dụ (`FunctionDiagram`), đổi giá trị khi chúng trùng đề.

```
2.7 · RIGHT, UPPER, CONCAT và LEN · Ghép nhãn
Cấu trúc hàm                         │ Ví dụ: NV007 · Bùi Thanh Sơn
RIGHT(chuỗi, số_ký_tự)               │   RIGHT(MaNV, 3) → 007
  lấy số_ký_tự từ bên phải           │   UPPER(HoTen) → BÙI THANH SƠN
UPPER(chuỗi)       → chữ hoa         │          ↓ CONCAT
CONCAT(phần_1, phần_2, …)            │   007 - BÙI THANH SƠN
  ghép theo thứ tự                   │
LEN(chuỗi)         → số ký tự        │
Lồng nhau: đọc từ trong ra ngoài     │
```

Nội dung thẻ cho từng bài (đề xuất; tên tham số đối chiếu lại với bài nguồn khi viết):

| Bài | Thẻ cấu trúc | Ví dụ bên phải, không trùng đề |
|---|---|---|
| 2.5 | `cột IS NULL` / `IS NOT NULL`; `COALESCE(giá_trị_1, giá_trị_2, …)` lấy giá trị đầu tiên khác NULL | Hiện dùng NV008, NV044, trùng đề. Đổi sang ví dụ của bài: `COALESCE(NULL, N'(chưa có)')` và chuỗi rỗng `''` là giá trị đã có, hoặc NV031 |
| 2.7 | `RIGHT`, `UPPER`, `CONCAT`, `LEN` | Giữ NV007; đề hỏi NV011 |
| 2.8 | `LTRIM`/`RTRIM`, `NULLIF(a, b)`, `TRY_CONVERT(kiểu_đích, giá_trị, mã_định_dạng)` | Hiện dùng đúng ba ngày của đề. Đổi sang giá trị khác lấy từ bài 2.8 |
| 2.9 | `ROUND(số, số_chữ_số)`, `NULLIF(a, b)`; nhân `100.0` để giữ phần lẻ | Giữ NV001 và một phần ba; đề hỏi NV004, NV005 |
| 2.10 | `EOMONTH(ngày_gốc, số_tháng)` gồm cả `-1`; `DATEADD(đơn_vị, số_lượng, ngày_gốc)` | Hiện chỉ tính mốc trên. Thêm mốc dưới qua `-1`; đề hỏi hợp đồng nào được giữ |
| 2.11 | `DATEADD(…)` nhắc lại; `DATEDIFF(đơn_vị, ngày_đầu, ngày_cuối)` | Hiện dùng HD2025-014 (10 ngày), trùng đề. Đổi giá trị hoặc để đề hỏi hai hợp đồng còn lại |
| 2.12 | `CASE WHEN điều_kiện THEN kết_quả … ELSE kết_quả_khác END`, nhánh đúng đầu tiên thắng | Giữ NV025; đề hỏi NV003, NV045 |

Slide cấu trúc của các bài mệnh đề (2.1, 2.2, 2.3, 2.4, 2.6) giữ dạng câu SQL kèm thứ tự xử lý logic. Bài 2.3 thêm một dòng về LIKE (`_` một ký tự, `%` từ 0 ký tự trở lên) vì đề có LIKE. Những slide này không được nêu đáp án của đề kế tiếp.

### Slide thực hành: đọc SQL rồi đoán kết quả

Trạng thái đề:

```
2.7 · Đọc SQL · Nhãn ký nhận phòng IT
[NV011 / …]                                        [Hiện lời giải]
SELECT MaNV,                               │ Trích NhanVien · IT
  CONCAT(RIGHT(MaNV, 3), N' - ',           │ MaNV  | HoTen
         UPPER(HoTen)) AS [Nhãn ký nhận],  │ NV007 | Bùi Thanh Sơn
  LEN(HoTen) AS [Số ký tự họ tên]          │ NV011 | Lý Minh Khoa
FROM NhanVien WHERE MaPB = 'IT'            │
ORDER BY MaNV ASC;                         │ (giả định, nếu có)
Câu này trả gì ở dòng NV011?               │
```

- Cột trái: câu SQL (khối code, tô từ khóa như slide cấu trúc), dưới đó là câu hỏi. Cột trái phải đủ rộng để câu dài nhất (2.8, 2.12) không xuống dòng quá nhiều; bỏ khung cố định 452px hiện nay.
- Cột phải: bảng trích đầu vào. Giả định (prop `assumption`) hiện ngay dưới bảng thay vì nằm trong "SQL từng bước".
- Câu hỏi luôn bắt người học **đọc câu SQL**: dòng nào còn, cột nào hiện, ô nào ra giá trị gì, thứ tự ra sao. Không hỏi theo kiểu "bạn chọn cột nào để…".

Quy tắc cho bảng trích và câu hỏi (quyết định của người viết thiết kế sau lượt kiểm độc lập):

- Bảng trích là đúng các dòng đầu vào ở cảnh đầu của GIF, không phải tập đáp án đã lọc sẵn. Ví dụ 2.4 TOP dùng bảy hồ sơ của GIF (gồm NV020 đã nghỉ và NV040), để đề kiểm cả `WHERE` lẫn `ORDER BY`. Nếu GIF và câu SQL hay đáp án lệch nhau thì GIF và prop `query` (câu của bài nguồn) là chuẩn; lệch thật thì dừng lại báo, không sửa GIF.
- Câu hỏi chỉ hỏi về các dòng trong bảng trích. Khi kết luận cần biết ngoài bảng không còn dòng nào khác (như "ai đứng thứ năm"), caption hoặc một dòng tiền đề nói rõ điều đó. Số tổng toàn bảng (48, 14, 19…) chỉ xuất hiện trong lời giải, ghi rõ là kết quả trên toàn bộ dữ liệu.
- Hai khối tĩnh (2.3 LIKE, 2.12 đổi thứ tự WHEN) cũng theo dạng đọc SQL: hiện điều kiện `WHERE HoTen LIKE N'Nguy_n%'` và biểu thức `CASE` đã đổi thứ tự dưới dạng khối code trước câu hỏi. Như vậy cả 17 tình huống đều có SQL trên màn hình khi đặt câu hỏi, test không cần ngoại lệ.
- Giả định ảnh hưởng kết luận nằm ngay trong trạng thái đề. 2.4 WITH TIES nêu giả định "NV040 vào làm 04/08/2025 như NV044" và ghi ngày thật 05/05/2025; lời giải nói 6 dòng theo giả định, 5 dòng trên HRM_Demo. 2.12 nêu giả định đọc bản chốt 21/10/2026 cũng ở trạng thái đề.
- Lựa chọn tình huống (`names`), thứ tự tình huống và các alias (`loai-phong`, `dong-hang`, `tim-ten`, `giu-null`, `kiem-tra`) giữ nguyên; liên kết `?slide=` và `#alias` vẫn mở đúng tình huống ở trạng thái đề.
- Với 2.10, slide cấu trúc đã cho hai mốc qua ví dụ EOMONTH, nên đề không hỏi lại hai mốc mà hỏi hợp đồng nào còn và theo thứ tự nào. Các bài mệnh đề (2.1–2.4, 2.6) giữ ví dụ hiện có trên slide cấu trúc, vì slide đó không nói dòng nào qua lọc; chỉ cần đề không hỏi điều slide cấu trúc đã nói.

Trạng thái lời giải: cột trái giữ câu SQL, thêm dòng đáp án (khối `.result`) và tối đa một câu "cách đọc" (slot hiện tại). Cột phải thay bảng trích bằng GIF kèm phóng to, dừng/phát, "SQL từng bước". Nếu có giả định thì giả định vẫn hiện cùng GIF.

Câu hỏi cho từng tình huống (đề xuất, đáp án lấy từ GIF hiện có):

| Tình huống | Câu hỏi đọc SQL | Đáp án theo GIF |
|---|---|---|
| 2.1 chọn cột | Kết quả có mấy cột, tiêu đề là gì, cột nào trong bảng trích không xuất hiện? | 3 cột Mã nhân viên, Họ tên, Ngày vào làm; GioiTinh không có; 48 dòng |
| 2.2 lọc phòng | Dòng nào trong bảng trích còn trong kết quả? NV020 đã nghỉ có còn không? | NV002, NV020…; toàn bộ 14 |
| 2.3 IN | Dòng nào còn? Mỗi dòng bị loại vì điều kiện nào? | NV003, NV043; NV002 sai ngày, NV030 sai phòng |
| 2.3 NOT IN | Đổi IN thành NOT IN thì còn dòng nào? | NV030 |
| 2.3 LIKE | Khối tĩnh, thêm điều kiện `LIKE` dạng code; `_` và `%` khớp phần nào của “Nguyễn Thu Hà”? | Như hiện tại |
| 2.4 TOP | Ai đứng thứ nhất, ai đứng thứ năm? | NV048, NV044 |
| 2.4 WITH TIES | Với giả định NV040 cùng ngày NV044 (nêu ngay trên đề), câu này trả mấy dòng? | 6 theo giả định; 5 trên HRM_Demo |
| 2.5 COALESCE | Dòng nào còn, cột Email in gì ở mỗi dòng? | NV008 giữ email, NV044 "(chưa có)"; NV033, NV045 bị loại |
| 2.5 OR IS NULL | Dòng nào còn và nhờ vế nào? | NV041 nhờ vế `<>`, NV044 nhờ `IS NULL` |
| 2.6 DISTINCT | Ba hồ sơ cho ra mấy dòng? | 2 cặp |
| 2.7 nhãn | Dòng NV011 in gì ở hai cột tính? | 011 - LÝ MINH KHOA, 12 |
| 2.8 đọc ngày | Cột NgayDaDoc của từng dòng ra gì, dòng nào NULL vì sao? | 001 → 2026-04-03; 002 sai ngày; 003, 004 thiếu |
| 2.9 tỷ lệ | ChenhLech và TyLePhanTram của NV004, NV005? | 0 và 100; −2 và 90 |
| 2.10 tháng | Hợp đồng nào còn, theo thứ tự nào? | HD2026-004 rồi HD2024-008; HD2025-014 bị loại |
| 2.11 hết hạn | Hợp đồng nào còn, SoNgayConLai mỗi dòng? (hoặc chỉ hai dòng không có trên slide cấu trúc) | 10, 23, 24 |
| 2.12 CASE | NV003 và NV045 nhận nhãn nào, qua nhánh nào? | Từ 3 năm trở lên (WHEN 1); Dưới 1 năm (ELSE) |
| 2.12 đổi WHEN | Khối tĩnh, hiện `CASE` đã đổi thứ tự dạng code; NV007 nhận nhãn nào? | Như hiện tại |

### Ghi chú người giảng

Slide cấu trúc: ý cần nói về tham số và giá trị trả về; hiểu nhầm về hàm. Slide thực hành: cách đọc câu theo thứ tự xử lý (FROM → WHERE → SELECT → ORDER BY) hoặc từ trong ra ngoài; hiểu nhầm khi đọc. Hai slide của cùng bài không chép y nhau.

### Kiểm và review

- Kiểm theo mục 4.4: `npm test`, `npm run check`, `npm run build`, `check:dist`. Cập nhật `tests/presentations.test.ts` cho cấu trúc mới (mỗi cặp vẫn là slide cấu trúc rồi slide thực hành; slide hàm có thẻ cấu trúc; đề hiện SQL trước lời giải).
- Kiểm browser ở 1280×720 cả hai trạng thái của 24 slide: không tràn, không phải cuộn, chữ không bị thu nhỏ. Thêm chế độ người giảng, bàn phím, bản không JavaScript, giảm chuyển động.
- Tự lần từng đáp án với GIF manifest hiện có. Số tổng toàn bảng (48, 14, 19, 8, 9…) giữ nguyên từ bài nguồn, không chạy lại SQL nếu câu không đổi.
- Review độc lập cả bộ như một bài giảng (Sonnet, effort high, ngữ cảnh mới) và review tích hợp vì đổi component trình chiếu, theo mục 4.5. Hồ sơ ở `docs/reviews/` và `docs/verification/`.
- Không push khi chưa được người làm khóa học đồng ý.

## Phần để người thực hiện quyết định

- Thêm prop/chế độ mới vào `SqlFlow` hay tách component riêng cho thẻ cấu trúc hàm (nếu tách, cập nhật test ghép cặp tương ứng).
- Kích thước cột, cỡ chữ code ở trạng thái đề, miễn qua được kiểm 1280×720.
- Giá trị cụ thể cho ví dụ mới ở 2.5, 2.8, 2.11, miễn lấy từ bài nguồn và không trùng đề.
- Cột nào của bảng trích được hiện (theo cảnh đầu của GIF), miễn đủ cho câu hỏi và vừa khung.
- Câu chữ cuối cùng của từng câu hỏi và ghi chú.

## Trạng thái

13/12/2026: đã làm theo thiết kế trên nhánh `claude/slide-phan-2`. Quyết định khác thiết kế (bỏ CAST khỏi thẻ 2.8, ngắt dòng câu SQL, bỏ đoạn giải thích ở đề, ẩn câu hỏi khi mở lời giải, bảng trích WITH TIES 6/8 dòng) và bằng chứng ghi ở [hồ sơ lượt](../../verification/2026-12-13-slide-p2-doc-hieu.md). Review nội dung còn finding chưa sửa theo quyết định của người làm khóa học.
