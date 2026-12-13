# Review Arcade Cơ bản 2-6 "Bỏ dòng trùng" (3 đề)

Ngày: 12/12/2026. Reviewer độc lập theo `docs/quy-uoc.md` mục 4.5, chạy bằng Claude Sonnet 5.5 (cấu hình theo gói giao; công cụ không xác nhận effort thực tế). Chỉ đọc file, không chạy SQL, `check:arcade`, npm hay browser.

## 1. Phạm vi và cách làm

- Đề: `src/content/arcade/2-6/cap-phong-chuc-danh.yaml` (order 1, Dễ), `o-trong-mot-dong.yaml` (order 2, Vừa), `danh-muc-co-loc.yaml` (order 3, Khó, tìm lỗi).
- Đọc: `docs/quy-uoc.md` mục 2.8 và 4.5; toàn bộ bài `2-6-distinct-bo-dong-trung.mdx`; `src/content/exercises/2-6-distinct-bo-dong-trung.yaml` (để kiểm trùng bài tập); `src/lib/arcade-types.ts`; tra đúng mục ở 2.2 (mốc `yyyymmdd`, dạng ngày dd/mm), 2.3 (`<>`, `NOT IN`), 2.4 (`ORDER BY` nhiều cột, `ASC`/`DESC`), 2.5 (ý nghĩa `NULL`).
- Với mỗi đề: đọc title/prompt/faultySql/columns/bảng/unit test như học viên, tự định cách làm trước khi xem `answer`; kiểm tiền đề; rồi tính lại `expected` bằng tay, chạy tay từng `catches` qua unit test và hidden test; kiểm một nghĩa và độ công bằng của bẫy.

## 2. Kết luận ngắn

Không có lỗi sai căn cứ và không có đề dùng kiến thức chưa dạy tới 2.6. Mọi `expected` tính tay đều khớp; mọi `catches` qua hết unit test và trượt đúng hidden test của nó; đề tìm lỗi có lỗi lộ ở unit test (báo lỗi `ORDER BY`) và lỗi lọc trạng thái do hidden test bắt. Còn ba điểm biên tập: đề 1 gần như lặp lại câu chính của bài học, đề 2 tự nói ra kết quả nên không còn bẫy, và hidden test của đề 2 chủ yếu chống viết cứng chứ không bắt lỗi người học có thể mắc.

## 3. Phát hiện

### Sai có căn cứ

Không có.

### Thiếu tiền đề

Không có. Chi tiết ở bảng mục 5.

### Đã dạy nhưng khó tìm

Không có finding cần sửa. Hai chỗ đáng ghi nhận là đã dạy đủ:
- "`ORDER BY` cột ngoài danh sách chọn khi có `DISTINCT` gây lỗi" nằm ở `Hay nhầm ở đâu`, mục 3 của bài 2.6, đúng chỗ đề 3 cần.
- "`NULL` đứng đầu khi xếp tăng dần" nằm ở đoạn cuối `Vận dụng trên cùng tình huống` (bài 2.6). Đề 2 tự nói điều này trong prompt nên học viên không phải tìm.

### Biên tập

**B1. Đề 1 trùng câu chính của bài học (mức vừa).**
- Vị trí: `cap-phong-chuc-danh.yaml`, trường `prompt`, `title`, `tests[0]`.
- Câu gốc: "Nhân sự cần biết những cặp phòng và chức danh đang có … lấy mã phòng và mã chức danh, mỗi cặp khác nhau một dòng."
- Đối chiếu: bài 2.6 mở bằng đúng yêu cầu này ("cặp mã phòng và mã chức danh … mỗi cặp xuất hiện một lần"). Câu SQL chính là `SELECT DISTINCT MaPB, MaCD … ORDER BY …`. Bài tập 2-6-2 cũng là cặp `MaPB, MaCD`. Unit test 1 của đề dùng lại cặp `KD`/`CV` hai lần giống bảng trích của bài.
- Tác động: quy ước 2.8 yêu cầu "đề không trùng câu chính hoặc bài tập trong bài học". Học viên chỉ cần chép câu chính, bỏ `ORDER BY`, đổi tên bảng. Đề không kiểm được là đã hiểu hay chỉ nhớ lại.
- Đề xuất: đổi sang cặp cột và mảng khác nhưng vẫn là một yêu cầu thẳng, ví dụ cặp vị trí tuyển và nguồn ứng viên, hoặc cặp khóa đào tạo và phòng. Hidden test 3 và 4 (cùng một cột lặp mà cột kia khác) giữ nguyên ý. Nếu người làm khóa học chủ ý để Dễ là "gần bài học" thì ghi rõ ngoại lệ trong quy ước.

**B2. Đề 2 nói ra kết quả nên bẫy không còn (mức vừa).**
- Vị trí: `o-trong-mot-dong.yaml`, `prompt`.
- Câu gốc: "…cũng phải hiện trong danh mục, gộp thành một dòng NULL đứng đầu."
- Phân tích: câu này nêu cả ba điều bài 2.6 vừa dạy: giữ `NULL`, nhiều `NULL` gộp một dòng, `NULL` đứng đầu khi xếp tăng dần. Học viên không phải suy ra điều gì. Quy ước nói "đề nêu nhu cầu nghiệp vụ, bẫy nằm ở dữ liệu và cách hiểu yêu cầu". Bẫy "nhiều NULL gộp một dòng" trong bảng 2.8 hiện chỉ nằm ở unit test 2 (hai dòng `NULL`, học viên thấy kết quả mong đợi). Không hidden test nào kiểm điều này. Đề tuy dưới danh nghĩa "Vừa" nhưng khó ngang hoặc dưới đề 1.
- Đề xuất: bỏ "gộp thành một dòng NULL đứng đầu", giữ "Người chưa được phân chi nhánh (ô ChiNhanh chưa có giá trị) cũng phải có mặt trong danh mục." `ORDER BY ChiNhanh ASC` đã tự đặt `NULL` ở đầu, và unit test cho học viên thấy kết quả. Nếu muốn giữ ràng buộc rõ hơn, nói "mỗi chi nhánh đúng một dòng, kể cả khi không có chi nhánh".
- Ghi chú nhỏ: `lessons` liệt kê `2-5-null-o-trong` nhưng lời giải không dùng `IS NULL` hay `COALESCE`; bài 2.5 chỉ cần cho nghĩa của "ô chưa có giá trị". Không cần sửa, chỉ ghi nhận.

**B3. Hidden test đề 2 bắt lỗi viết cứng, không bắt lỗi người học có thể mắc (mức thấp đến vừa).**
- Vị trí: `o-trong-mot-dong.yaml`, `tests` id 3, 4, 5.
- Phân tích: mọi lỗi thật mà học viên chương này có thể mắc ở đề này (quên `DISTINCT`, thêm `WHERE ChiNhanh IS NOT NULL`, xếp giảm dần, dùng `COALESCE` đổi `NULL` thành chữ) đều trượt ngay unit test hiển thị. Ba `catches` còn lại là câu cố ý viết cứng để qua unit test: `OR MaNV IN ('NV304','NV306','NV307')` (id lấy từ unit test), `TOP (4)` kèm `GROUP BY` (`GROUP BY` chưa dạy), và `LEN(ChiNhanh) >= 3`, trong đó `LEN` học ở 2.7. Chúng hợp lệ về kỹ thuật (đã chạy tay: qua cả hai unit test, trượt đúng test của nó) nhưng không phản ánh lỗi học viên sẽ gặp.
- Tác động: hidden test vẫn chống được cách giải gian lận (viết cứng) nên không hại, nhưng quy ước 2.8 ưu tiên lỗi người học chương đó có thể mắc.
- Đề xuất, nếu muốn chỉnh: một hidden test không có `NULL` nào (kết quả không được có dòng `NULL` thừa), một hidden test có hai dòng chỉ khác hoa/thường hoặc dấu cách cuối để chốt "chi nhánh khác nhau" theo đúng giá trị lưu. Hidden test 5 dùng "HN" cạnh "Hà Nội": ai mở hidden test bằng xu sẽ thấy hai giá trị nghe như một chi nhánh, rồi thắc mắc phải gộp hay không (đề nói "đang ghi trong hồ sơ", nên đáp án vẫn đúng). Nếu giữ, nên chọn tên ngắn khác không phải viết tắt của một chi nhánh khác trong cùng bảng.

**B4. Hidden test đề 1 dùng câu sai nhân tạo (mức thấp).**
- Vị trí: `cap-phong-chuc-danh.yaml`, `catches` của test 3, 4.
- Phân tích: hai câu dùng `MIN(...) OVER (PARTITION BY ...)`, kiến thức chưa dạy, để mô phỏng "gộp theo một cột". Học viên thật chỉ có cách đúng là `DISTINCT MaPB, MaCD`, nên không thể mắc chính các câu này. `catches` chỉ phục vụ kiểm bộ chấm, chạy tay đúng (qua cả hai unit test, trượt test 3 hoặc 4). Không cần sửa. Giá trị với học viên: test 3 và 4 kiểm đúng ý của bài ("trùng một cột vẫn ra hai dòng"), nên hidden test có ích dù câu catches nhân tạo.

## 4. Phần giữ được

- Cả ba đề tự giải được chỉ bằng đề, bảng khai và bài 1 tới 2.6. Không đề nào phụ thuộc kiến thức bài sau.
- `expected` tính tay khớp cho cả 16 test: đề 1 test 1 tới 5, đề 2 test 1 tới 5, đề 3 test 1 tới 6 (riêng thứ tự chữ có dấu xem mục Giới hạn).
- Mọi `catches` đã chạy tay: qua toàn bộ unit test và trượt đúng hidden test gắn với nó (đề 1: 3 câu, đề 2: 3 câu, đề 3: 4 câu).
- Đề 3 làm đúng mục tiêu đề tìm lỗi:
  - Câu của đồng nghiệp báo lỗi ở mọi unit test vì `ORDER BY NgayDi` không có trong danh sách chọn khi dùng `DISTINCT` (bài 2.6, Hay nhầm mục 3 đã dạy đúng điều này). Triệu chứng "báo lỗi" nêu trong đề mà không chỉ chỗ sai.
  - Lỗi thứ hai `TrangThai <> N'Từ chối'` thay cho "Đã thanh toán" chỉ lộ khi đọc lại yêu cầu, và do hidden test 3, 6 bắt. Học viên sửa riêng `ORDER BY` sẽ qua unit test rồi trượt hidden, đúng thiết kế.
  - Prompt nêu nhãn trạng thái bằng dấu nháy kép, ngày mốc "từ 01/07/2026 trở đi, gồm cả ngày đó", thứ tự hai tầng; mọi điều cần để làm đúng đều có trong đề. Dạng ngày dd/mm đã được 2.2 chốt (`'20261001'` là `01/10/2026`), nên "01/07/2026" không bị đọc thành ngày 7 tháng 1.
  - Hidden 4 (biên `2026-07-01`/`2026-06-30`), hidden 5 (`MaPB DESC`) là bẫy hợp lý và công bằng.
  - Bài tập của bài học không trùng đề 3 (bài tập chỉ có `MaCD`, cặp IT/NS và `NgayNghiViec`).
- Dữ liệu trông thật: mã `NV`, `CT`, phòng `KD`/`IT`/`KT`/`NS`, mã chức danh `CV`/`TP`/`NV` khớp bộ mẫu của bài; nơi công tác là địa danh Việt Nam thật, trạng thái "Đã thanh toán", "Chờ duyệt", "Đã hủy", "Từ chối" nghe tự nhiên.
- Cấu trúc chương đúng quy ước: 3 đề (Dễ, Vừa, Khó), đúng một đề Dễ mở chương, đúng một đề tìm lỗi (`faultySql` chỉ có ở đề 3), `ordered: true` ở hai đề có thứ tự và sắp xếp đủ tiêu chí để không hòa (đề 3 xếp `NoiDen` rồi `MaPB`, mọi cặp là duy nhất sau `DISTINCT`).

## 5. Bảng tiền đề từng đề

| Đề | Kiến thức cần | Bài/mục đã dạy |
|---|---|---|
| 1. Các cặp phòng và chức danh | `SELECT DISTINCT` hai cột, so cả dòng kết quả | 2.6, "Cấu trúc mới trong bài" |
| 1 | Chọn cột theo tên trong bảng khai | 2.1 |
| 2. Danh sách nơi làm việc | `DISTINCT` một cột | 2.6, "Rút còn một cột" |
| 2 | Nhiều `NULL` gộp một dòng; `NULL` đứng đầu khi xếp tăng dần | 2.6, đoạn cuối "Vận dụng trên cùng tình huống" |
| 2 | Ý nghĩa "ô chưa có giá trị" là `NULL` | 2.5, "Cấu trúc mới trong bài" |
| 2 | `ORDER BY … ASC` | 2.4 |
| 3. Sửa danh mục nơi công tác | Đọc `<>`, `=`, `N'…'` | 2.3 ("`<>` nghĩa là khác"), 2.2 (`N'Đã nghỉ'`) |
| 3 | `AND`, mốc `>= 'yyyymmdd'` gồm ngày mốc | 2.2, 2.3 |
| 3 | `ORDER BY` hai cột, mỗi cột có hướng riêng | 2.4 |
| 3 | `DISTINCT` hai cột | 2.6 |
| 3 | `ORDER BY` cột ngoài danh sách chọn khi có `DISTINCT` thì báo lỗi | 2.6, "Hay nhầm ở đâu" mục 3 |

Các từ khóa chỉ xuất hiện trong `catches` (`OVER`, `PARTITION BY`, `GROUP BY`, `LEN`, `TOP`) không cần cho lời giải và học viên không thấy chúng; không tính là tiền đề.

## 6. Giới hạn

- Không chạy `check:arcade`, SQL hay UI: `expected` và hành vi `catches` đều tính tay từ dữ liệu YAML. Việc câu sai thực sự báo lỗi trên SQL Server (đề 3, `ORDER BY` ngoài danh sách chọn) dựa vào lời bài học và hiểu biết chuẩn về `SELECT DISTINCT`, chưa xác minh trên runner.
- Thứ tự dòng một số `expected` phụ thuộc collation của database chạy chấm và chưa xác minh được: đề 3 test 1 ("Đà Nẵng" trước "Huế") và đề 2 test 5 ("Hà Nội" trước "HN"). Với collation thông thường không phân biệt dấu ở bước so chính thì khớp; với collation nhị phân (`BIN`) hai chỗ này sẽ đảo. Không phải lỗi của đề nếu `check:arcade` đã xác nhận trên đúng database chấm, nhưng nên giữ trong danh sách cần xác nhận khi chạy `check:arcade`.
- Không đọc seed, secret, `.env`; không đọc bài sau 2.6; không xem HTML hay giao diện, nên chưa kiểm cách hiện `faultySql` trong khung soạn và tab `\t` trong câu lỗi.
- Không đối chiếu `answer` với các chương khác ngoài 2-6.
