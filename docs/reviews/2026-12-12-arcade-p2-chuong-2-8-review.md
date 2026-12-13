# Review độc lập: Arcade cấp Cơ bản, chương 2-8 "Chuyển kiểu dữ liệu" (12/12/2026)

## 1. Phạm vi và cách làm

- Đối tượng: `src/content/arcade/2-8/doc-ngay-nghi-phep.yaml` (order 1, Dễ), `sua-doc-ngay-cham-cong.yaml` (order 2, Vừa, tìm lỗi), `tra-lai-ngay-sai.yaml` (order 3, Khó). Dòng chương 2-8 trong `docs/quy-uoc.md` §2.8 ghi 3 đề (1/1/1): khớp.
- Đã đọc: toàn bộ `2-8-chuyen-kieu-du-lieu.mdx`; `src/lib/arcade-types.ts`; `src/lib/grade.ts` (để biết bộ chấm so ô thế nào); §2.8 và §4.5 của quy ước. Tra có chọn lọc bài 1.3 (`decimal`), 1.4, 2.5, 2.7 (chuỗi rỗng, `LTRIM`/`RTRIM`, hàm trong `WHERE`).
- Với mỗi đề: đọc như học viên (title, prompt, `faultySql`, bảng, unit test), tự hình dung cách làm, kiểm tiền đề, rồi mới so `answer`, `catches`, tính lại `expected` bằng tay.
- Không chạy SQL, npm hay API. Mọi nhận định về hành vi của SQL Server dưới đây là suy luận từ kiến thức và từ chính bài học/quy ước, chưa được chạy lại. Chỗ nào ảnh hưởng đến `expected` thì ghi rõ là chưa xác minh.

## 2. Kết luận ngắn

- Cả ba đề đọc được một nghĩa, giải được từ đề và bài 2.1-2.8, có bẫy thật và công bằng. `expected` của 14 unit/hidden test mà tôi tính tay đều khớp với `answer` (trừ một giá trị cần máy xác nhận, xem F1).
- Không có lỗi "Sai có căn cứ" nào. Có một điểm cần chạy `check:arcade` để chắc (F1) và vài điểm biên tập/tiền đề nhẹ (F2 đến F6), không chặn.
- Đề tìm lỗi (đề 2) đạt yêu cầu: câu lỗi trượt unit test theo hai đường khác nhau, lỗi thứ ba chỉ hidden test bắt.

## 3. Phát hiện

### Sai có căn cứ

Không có.

### Thiếu tiền đề

**F1. Đề 3, `tests[1]` (unit test 2): dòng `HD-011` với `2026-09-30` được kỳ vọng là "không đọc được" theo mã `103`. Chưa xác minh, cần máy xác nhận.**
- Câu gốc: `[ "HD-011", "2026-09-30" ]` nằm trong `expected`; prompt nói "không đọc được thành ngày theo thứ tự ngày/tháng/năm".
- Vấn đề: bài 2.8 chỉ dạy `TRY_CONVERT` trả `NULL` khi chuỗi là "ngày sai" như `31/02/2026`. Bài không nói chuỗi dạng năm-tháng-ngày đưa vào mã `103` cho ra `NULL` hay vẫn đọc được. Tôi không chạy được SQL nên không khẳng định được. Nếu SQL Server đọc `2026-09-30` thành ngày (kiểu `date` thường nhận dạng ISO), `answer` sẽ không trả dòng này và `expected` sai; nếu trả `NULL` thì `expected` đúng.
- Tác động: unit test hiển thị cho học viên, nên nếu `expected` đúng thì học viên thấy được quy tắc ngay trong test (công bằng, và prompt đã nói "theo thứ tự ngày/tháng/năm"). Nếu sai thì học viên làm đúng vẫn trượt unit test.
- Đề xuất: chạy `npm --prefix api run check:arcade -- 2-8`. Đúng thì giữ. Nếu muốn dùng một ví dụ không phụ thuộc hành vi này, thay bằng chuỗi hiển nhiên sai thứ tự như `10/13/2026` (đã có ở hidden test 4) hoặc chữ lẫn vào số như `1/1/2O26` (đã có ở test 5).

**F2. Đề 1, hidden test 4 và 5 (`5/6/2026`, `8/11/2026`): bài học không xác nhận mã `103` đọc được ngày/tháng viết một chữ số.**
- Câu gốc (prompt): "có ô ghi gọn như 5/6/2026". Bài 2.8 chỉ minh họa `03/04/2026`, `31/02/2026`.
- Vấn đề: người học chưa được cho biết `CONVERT(date, '5/6/2026', 103)` chạy được. Hai unit test đều chỉ có dạng đủ hai chữ số, nên học viên không có cách tự kiểm dạng gọn ngoài việc mở hidden test bằng xu. Người học cẩn thận có thể tự thêm bước đệm số 0 (đúng loại lỗi `catches` của test 4 mô phỏng). Theo hiểu biết của tôi `103` đọc được dạng gọn, nhưng tôi chưa chạy.
- Tác động: nhẹ. Đây là phần "bẫy" của đề Dễ (người học nghĩ phải xử lý, thực ra không), prompt đã nói có dạng gọn và `ordered: false`. Làm đúng bằng một lệnh `CONVERT` là được.
- Đề xuất (chọn một): thêm một ví dụ dạng gọn vào bài 2.8 (ví dụ một dòng `5/6/2026` trong khối đọc câu SQL hoặc một câu trong phần giải thích mã `103`), hoặc đặt một dòng dạng gọn vào unit test 2 của đề 1 để học viên tự thấy.

### Đã dạy nhưng khó tìm / thiếu lý do

**F3. Bài 2.8 dạy công thức `NULLIF(LTRIM(RTRIM(...)), '')` nhưng không nói chuỗi rỗng không qua `NULLIF` thì ra gì.**
- Vị trí: `2-8-chuyen-kieu-du-lieu.mdx`, đoạn "Bạn dùng `LTRIM(RTRIM(NgayGoc))` như bài 2.7…"; hệ quả ở đề 2 (hidden test 3, 4, 5) và đề 3 (hidden test 4).
- Câu gốc: "So chuỗi đã cắt với `''` để cả ô rỗng lẫn ô chỉ có khoảng trắng đi vào phép chuyển kiểu dưới dạng `NULL`."
- Vấn đề: người học khó tính hỏi "sao không đưa `''` thẳng vào `TRY_CONVERT`?". Bài không trả lời. Quy ước ghi bẫy chính của chương là "chuỗi rỗng đọc thành `1900-01-01`", nhưng bài học không nhắc điều này. Hậu quả: nếu học viên chỉ đổi `CONVERT` thành `TRY_CONVERT` như bài gợi ý ở phần đầu, họ trượt hidden test 3 của đề 2 mà không hiểu tại sao (chỉ thấy "trượt"), và công thức `NULLIF` trông như thủ tục bắt buộc chứ không phải lời giải cho một vấn đề cụ thể.
- Tác động: đề vẫn giải được vì prompt đề 2 và 3 nói rõ cách xử lý ô rỗng và dấu cách ("để NULL", "không đưa vào danh sách") và bài có sẵn công thức; nhưng "vì sao" bị thiếu. Đây là lỗi của bài học hơn là của đề.
- Đề xuất: thêm vào bài một câu kiểu "chuỗi rỗng không phải `NULL`; đưa thẳng vào chuyển kiểu `date` nó thành `1900-01-01`, một ngày trông hợp lệ". Câu này cần được chạy trên database khóa học trước khi đưa vào theo mục 5, vì tôi chưa chạy.

### Biên tập

**F4. Đề 3, `tables.HopDongNhap.MaHD` và `ordered: true`: đề không nói mã hợp đồng không trùng.**
- Quy ước §2.8: `ordered: true` thì phải có tiêu chí phụ hoặc "đề nói rõ giá trị dùng để xếp không trùng". Bảng khai `MaHD: varchar(12) NOT NULL`, không `PRIMARY KEY`, prompt chỉ nói "xếp mã hợp đồng tăng dần".
- Tác động: dữ liệu test không có trùng nên không gây trượt sai; về hình thức là lệch quy ước. Đề 4 chương 2-4 xử lý bằng cách thêm tiêu chí phụ.
- Đề xuất: khai `MaHD: varchar(12) NOT NULL PRIMARY KEY` nếu bộ khai bảng của Arcade hỗ trợ, hoặc thêm "mã hợp đồng không trùng" vào prompt.

**F5. Đề 2: đáp án gần như là biểu thức `NgayDaDoc` của ví dụ chính trong bài, với tên cột khác.**
- Vị trí: `sua-doc-ngay-cham-cong.yaml` `answer` so với khối `Sql`/`AnimatedFlow` trong bài.
- Tác động: người học chỉ cần chép lại công thức đã học, thay tên cột; mức "Vừa" thực chất là nhận ra ba chỗ cần sửa (mã thẻ, ngày sai, ô trống) và áp công thức quen thuộc. Với chương mà quy ước cho đúng một đề tìm lỗi thì chấp nhận được: phần khó nằm ở việc đọc triệu chứng và phát hiện lỗi `CAST … decimal` không gây lỗi chạy. Chỉ ghi nhận, không cần sửa. `check:dist` quy định đáp án không nguyên văn trong bài; hai câu khác nhau (đề có `MaThe`, không có cột `NgayGoc`, `NgaySach`), nên không vướng.

**F6. Từ ngữ: đề 2 và 3 viết "dấu cách", bài 2.8 viết "khoảng trắng".**
- Bài 2.7 dùng "dấu cách", nên đề thống nhất với 2.7. Trong 2.8 thuật ngữ đổi sang "khoảng trắng". Không gây hiểu sai, chỉ lệch thuật ngữ. Đề xuất: thống nhất một từ.

**F7 (chưa xác minh, thuộc bài học). Cắt `LTRIM`/`RTRIM` trước `NULLIF` có thể thừa với ô chỉ có dấu cách.**
- Theo hiểu biết của tôi, SQL Server khi so sánh `=` giữa hai chuỗi bỏ qua dấu cách cuối, nên `NULLIF('   ', '')` vốn đã trả `NULL`. Nếu đúng, lời giải thích trong bài ("cắt rồi so với `''`") đúng nhưng không giải thích được vì sao phải cắt; cắt chỉ có ích nếu có ngày kèm dấu cách. Hệ quả cho đề: một đáp án bỏ `LTRIM`/`RTRIM` vẫn qua mọi test và vẫn đúng, nên hidden test 5 của đề 2 và test 4 của đề 3 (ô `'   '`) không bắt được "quên cắt". Điều đó không sai, chỉ có nghĩa các test này kiểm "ô rỗng/dấu cách thành `NULL`", không kiểm việc cắt. Tôi chưa chạy nên chỉ nêu để người làm khóa học kiểm.

**F8. Mỗi `catches` không cô lập đúng một hidden test.**
- Ví dụ: `catches` của hidden test 4 và 5 ở đề 1 cũng trượt hidden test 3 (dòng `NULL` bị loại hoặc thành `1900-01-01`); `catches` của hidden test 5 ở đề 2 cũng trượt hidden test 3 và 4. Mọi `catches` qua hết unit test, và trượt ít nhất hidden test của nó, nên đạt ý chính của quy ước. Chỉ ghi nhận: nếu muốn cô lập chặt thì tách dữ liệu, nhưng không cần.

## 4. Phần giữ được

- Cả ba đề nêu nhu cầu nghiệp vụ (nhập đơn nghỉ phép, đọc file chấm công, tra bản giấy hợp đồng) thay vì đọc điều kiện SQL; dữ liệu (`DN001`, `00731`, `HD-001`, ngày tháng 2026) trông như dữ liệu thật của mảng nhân sự; tên bảng/cột không khoảng trắng; kiểu cột chỉ `varchar`, `date`.
- Đề 1 (Dễ) đúng một cấu trúc mới (`CONVERT` + `103`), kèm bẫy ô `NULL` và ngày viết gọn. Unit test cố ý chỉ có dạng đủ hai chữ số và không có `NULL`, nên hidden test 3, 4, 5 bắt đúng ba kiểu sai (lọc `NOT NULL`, cắt chuỗi cố định, mẫu `LIKE`).
- Đề 2 (tìm lỗi) đạt quy ước §2.8: câu lỗi trượt unit test 1 bằng lỗi chạy (ngày `31/02/2026` làm dừng) và unit test 2 bằng giá trị (`CAST … decimal` làm mã `00058` thành `58`, bộ chấm so `'58'` với `'00058'`); lỗi thứ ba (ô rỗng/dấu cách thành `1900-01-01` thay vì `NULL`) chỉ lộ ở hidden test. Prompt nêu triệu chứng ("dừng giữa chừng với lỗi chuyển kiểu") nhưng không chỉ ra `CAST` kiểu số. Chỉ dùng từ khóa đã dạy.
- Đề 3 (Khó) phối được ít nhất ba kiến thức (`TRY_CONVERT`, `NULLIF`/cắt, `IS NULL`/`IS NOT NULL`, `ORDER BY`). Bẫy hay: ô `NULL` khác ô rỗng khác ô sai (bẫy chính của chương), mã ngày theo thứ tự tháng/ngày (`10/13/2026`), ngày không tồn tại (`31/04`, `31/06`, `31/09`, `29/02/2026`, `32/10`), chữ `O` thay số `0`, và "nguyên văn" (hidden test 6 giữ dấu cách đầu; bộ chấm so chuỗi đúng từng ký tự nên bắt được lỗi cắt thừa). Công thức bài dạy khi áp sai (bọc `NULLIF` trong `TRY_CONVERT` rồi lọc `IS NULL`) rơi đúng vào hidden test 4: một bẫy công bằng vì prompt nói rõ ô thiếu không đưa vào danh sách.
- Unit test 2 của đề 3 đặt `HD-012` trước `HD-011` trong dữ liệu vào, buộc người học phải có `ORDER BY`.
- Các ngày kiểm lại bằng tay: 2026 không nhuận nên `29/02/2026` sai; tháng 4, 6, 9 chỉ có 30 ngày nên `31/04`, `31/06`, `31/09` sai; mọi `expected` của đề 1, 2, 3 khớp khi tính từ dữ liệu vào (đề 3 test 2 xem F1).
- Không đề nào trùng ví dụ hay bài tập trong bài; không dùng `GETDATE()`; số thứ tự đề đúng `order` 1, 2, 3; độ khó (de, vua, kho) khớp bảng quy ước.

## 5. Bảng tiền đề từng đề

| Đề | Kiến thức cần | Đã dạy ở |
|---|---|---|
| 1. Đọc ngày nghỉ từ file nhập | `SELECT` cột + bí danh `AS [..]`, `FROM` | 2.1 |
| | `CONVERT(date, cột, 103)` đọc chuỗi ngày/tháng/năm | 2.8 (dạy bằng ví dụ `03/04/2026`) |
| | `NULL` đầu vào cho `NULL` đầu ra (giữ dòng chưa nhập ngày) | 2.5, 2.8 (một câu) |
| | Đọc được dạng gọn `5/6/2026` bằng `103` | **Chưa dạy** (F2), người học phải đoán hoặc thử |
| 2. Sửa câu đọc file chấm công | Đọc triệu chứng lỗi chuyển kiểu; `CONVERT` báo lỗi khi ngày sai | 2.8 |
| | `CAST(… AS số)` làm mất số 0 đầu mã (giữ `varchar`) | 2.8 (ví dụ `'001'` sang `int`), 1.3 (`decimal`, mã cần giữ cách viết) |
| | `TRY_CONVERT` trả `NULL` khi ngày sai | 2.8 |
| | `NULLIF` + `LTRIM(RTRIM(…))` quy ô rỗng/dấu cách về `NULL` | 2.7 (`LTRIM`, `RTRIM`), 2.8 (`NULLIF`). Lý do cần `NULLIF` chưa nêu (F3) |
| | Giữ mọi dòng, không dùng `WHERE` loại ô thiếu | 2.5 (`NULL` khác chuỗi rỗng), 2.8 |
| 3. Hợp đồng phải tra lại ngày ký | `WHERE` có hàm trong điều kiện | 2.7 (ví dụ `WHERE SUBSTRING(…) = …`) |
| | `TRY_CONVERT(…, 103) IS NULL` để nhận ngày không đọc được | 2.8 (`TRY_CONVERT`), 2.5 (`IS NULL`); áp `IS NULL` lên kết quả hàm chưa có ví dụ riêng nhưng là suy rộng tự nhiên |
| | `NULLIF` + cắt khoảng trắng để loại ô thiếu | 2.7, 2.8 |
| | `IS NOT NULL` kết hợp `AND` | 2.3, 2.5 |
| | Ô thiếu khác ô sai; mã ngày `10/13/2026`, chữ lẫn vào số, ngày không tồn tại cho `NULL` | 2.8 (ô thiếu khác ô sai, ngày không tồn tại); chuỗi theo thứ tự khác (`2026-09-30`) và chữ lẫn số: không dạy riêng, xem F1 |
| | Xuất nguyên văn `NgayKy` (không cắt) | Suy từ prompt "nguyên văn" |
| | `ORDER BY MaHD ASC` | 2.4 |

## 6. Giới hạn

- Không chạy SQL, `check:arcade`, `npm test` hay trang web. Mọi khẳng định về hành vi SQL Server (đọc dạng gọn bằng `103`, `''` thành `1900-01-01`, so sánh `'   '` với `''`, `TRY_CONVERT` với `2026-09-30`) là suy luận, chưa kiểm. Ba điểm ảnh hưởng đến độ đúng của dữ liệu test (F1, F2, F7) nên được kiểm bằng `check:arcade` và một lần chạy thử.
- Không xem giao diện, không thử cơ chế mở hidden test bằng xu, không kiểm tải khung soạn với `faultySql` (đọc theo `arcade-types.ts`).
- Không đọc các bài sau 2.8, `.env`, seed hay secret; chỉ đọc file trong worktree `arcade-phan-2`.
- Không đối chiếu với báo cáo review khác. Đây là report gốc của một lượt review.
