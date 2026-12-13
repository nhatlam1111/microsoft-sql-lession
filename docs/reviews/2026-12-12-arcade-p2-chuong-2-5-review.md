# Review độc lập: Luyện SQL (Arcade) cấp Cơ bản, chương 2-5 "Ô trống"

Ngày 12/12/2026. Reviewer đóng vai người học chỉ biết Excel văn phòng, đã học phần 1 và các bài 2.1 tới 2.5.

## 1. Phạm vi và cách làm

- File review: `src/content/arcade/2-5/` gồm `chua-co-email.yaml` (order 1, Dễ), `sua-danh-sach-chung-nhan.yaml` (order 2, Vừa, đề tìm lỗi), `thay-o-trong.yaml` (order 3, Vừa), `lien-he-du-phong.yaml` (order 4, Khó).
- Đã đọc: `docs/quy-uoc.md` §2.8 (kể cả dòng 2-5) và §4.5, toàn bộ `src/content/lessons/2-5-null-o-trong.mdx`, `src/lib/arcade-types.ts`, phần đầu `src/lib/grade.ts` (cách so ô). Tra đúng mục ở bài 2.1, 2.2, 2.3, 2.4 khi một đề cần kiến thức cũ.
- Mỗi đề làm theo thứ tự: đọc đề, bảng khai và unit test như học viên, tự nghĩ cách làm, đối chiếu bảng tiền đề, rồi mới so với `answer`. Sau đó tính lại `expected` bằng tay cho cả 5 test của từng đề, và chạy tay từng câu `catches` qua unit test (phải qua hết) và qua hidden test của nó (phải trượt).
- Chỉ đọc file. Không chạy SQL, npm hay `check:arcade`; mọi "qua/trượt" dưới đây là suy ra bằng tay từ dữ liệu YAML, không phải kết quả chạy trên SQL Server.

## 2. Kết luận ngắn

Chương dùng được. Không có lỗi sai kiến thức, không có `expected` sai, không có `catches` nào chạy sai ý (đã dò tay cả 12 câu). Không phát hiện đề nào đòi từ khóa chưa dạy tới 2.5. Số bài 4 (1/2/1), đúng một đề Dễ, đúng một đề tìm lỗi, đúng bảng §2.8.

Điểm yếu nằm ở độ khó và chất lượng bẫy, không ở tính đúng:

- Đề `thay-o-trong` (gắn nhãn Vừa) thực chất là phần `COALESCE` của câu chính trong bài học, đổi tên bảng; hidden test 3, 4, 5 của nó gần như không có đường nào để học viên thực sự mắc.
- Đề `lien-he-du-phong` xếp mã nhưng chưa nói mã không trùng (quy ước §2.8 yêu cầu).
- Một số `catches` là câu "dựng cho trượt" chứ không phải lỗi người học có thể viết.

## 3. Phát hiện

### Sai có căn cứ

Không có.

### Thiếu tiền đề

Không có. Mọi từ khóa học viên cần đều đã dạy tới hết 2.5 (chi tiết ở mục 5).

### Đã dạy nhưng khó tìm

**D1. `COALESCE` nhiều đối số, có cột làm giá trị dự phòng, chỉ có một câu.**
- Vị trí: `lien-he-du-phong.yaml` (đề Khó); bài `2-5-null-o-trong.mdx` dòng 47–49.
- Câu gốc ngắn: "Khi có nhiều giá trị dự phòng, viết tiếp sau dấu phẩy theo thứ tự muốn ưu tiên."
- Tác động: đề cần `COALESCE(DiDong, CoDinh, nhãn)`, tức hai cột rồi mới tới nhãn. Mọi ví dụ trong bài chỉ có một cột và một nhãn chữ. Câu dòng 49 đủ để suy ra, và dòng 47 nói "lấy giá trị đầu tiên khác `NULL` từ trái sang phải", nên không phải thiếu. Nhưng người học Excel (quen `IF` lồng nhau) dễ tưởng giá trị dự phòng chỉ là hằng số, và không có ví dụ nào cho thấy cột đứng ở vị trí dự phòng.
- Đề xuất: thêm một ví dụ ngắn ở bài, như ưu tiên một cột rồi cột khác rồi nhãn, hoặc thêm vào bảng "Vận dụng trên cùng tình huống". Không bắt buộc, vì đề Khó có quyền đòi suy luận từ một câu dạy đủ nghĩa.

### Biên tập

**B1. `thay-o-trong` gần như trùng phần `COALESCE` của câu chính trong bài, lại đứng ở mức Vừa.**
- Vị trí: `thay-o-trong.yaml`, `answer` và `difficulty: vua`; bài học dòng 55–60 và dòng 177.
- Câu gốc: đề "lấy mã khóa và giảng viên của mọi dòng; ô chưa có giảng viên thì hiện đúng chữ '(chưa phân công)'".
- Tác động: lời giải là `COALESCE(cột, N'nhãn') AS [tiêu đề]` không `WHERE`, không `ORDER BY`. Đó là đúng đoạn `SELECT` của câu chính ở bài học và đúng gạch đầu dòng "Ghi nhãn thiếu email cho toàn bộ hồ sơ" ở mục Vận dụng (bài còn chỉ học viên "Xem lại Vận dụng để chọn điều kiện"). Quy ước §2.8 nói đề không trùng câu chính hoặc bài tập trong bài. Đây không phải trùng nguyên văn (bảng, cột, nhãn khác) nhưng cấu trúc giống hoàn toàn, nên dễ hơn đề Dễ (đề Dễ còn phải phân biệt `NULL` với `''` và chữ `NULL`). Thứ tự độ khó vì vậy bị đảo. Học viên làm đề này chỉ chép lại công thức, không phải suy luận.
- Đề xuất: giữ đề nhưng đổi nó thành Dễ ở chương khác, hoặc thêm một nhu cầu nghiệp vụ để phải ghép với kiến thức 2.3 và 2.4 (ví dụ chỉ lấy khóa của một nhóm, hoặc lấy các khóa theo thứ tự), hoặc thay ô thiếu là số để học viên phải chọn nhãn cùng kiểu. Nếu cần giữ đúng ý hiện tại thì ít nhất đổi `difficulty` cho khớp.

**B2. Hidden test 3, 4, 5 của `thay-o-trong` bắt lỗi mà học viên không thể mắc với kiến thức tới 2.5.**
- Vị trí: `thay-o-trong.yaml`, tests id 3, 4, 5, trường `catches`.
- Câu gốc ngắn: test 3 `WHERE GiangVien IS NULL OR GiangVien LIKE N'% %'`; test 4 `COALESCE(NULLIF(GiangVien, ''), …)`; test 5 `UNION ALL … WHERE MaKH IN ('K02', 'K05')`.
- Tác động, từng test:
  - Test 3 chỉ trượt vì unit test cố ý để mọi tên đều có dấu cách, rồi hidden đưa tên một từ ("Hùng"). Đây là câu dựng riêng, không phải lỗi người học có thể gặp. Một câu có `WHERE` lọc `IS NULL` đã trượt unit test 1 ngay.
  - Test 4 cần `NULLIF`, chỉ dạy ở bài 2.8. Học viên tới 2.5 không viết được câu này. Không có cách nào biến `''` thành nhãn bằng từ khóa đã dạy, nên câu "kể cả chuỗi rỗng" trong đề thực chất là lời dặn thừa chứ không phải bẫy.
  - Test 5 viết cứng mã khóa ("K02", "K05") lấy từ unit test và nhãn không dấu; đó là kiểu gian lận, không phải lỗi hiểu bài.
- §2.8 yêu cầu `catches` ưu tiên "lỗi người học chương đó có thể mắc". Cả ba vẫn hợp lệ về mặt kỹ thuật (qua unit, trượt hidden) nên không phải lỗi bộ chấm.
- Đề xuất: giữ nếu muốn, nhưng ghi nhận rằng ba hidden test này gần như không bắt được ai. Nếu sửa đề theo B1, nên thiết kế lại hidden test quanh bẫy thật của chương: ô `''` giữ nguyên, nhãn phải có `N`, hai cột cùng thiếu.

**B3. `lien-he-du-phong` xếp mã tăng dần nhưng không nói mã không trùng.**
- Vị trí: `lien-he-du-phong.yaml`, `prompt` và `ordered: true`.
- Câu gốc: "Xếp mã tăng dần."
- Tác động: §2.8 nói khi `ordered: true` thì sắp xếp phải có tiêu chí phụ, hoặc đề nói rõ giá trị dùng để xếp không trùng. Bảng `NhaCungCap` không khai khóa chính (các đề Cơ bản không khai), đề cũng không nói. Dữ liệu của cả 5 test đều có mã khác nhau, nên không có hệ quả thực tế hôm nay; chỉ là lệch quy ước. Chương khác đã làm đúng, như `2-11/sinh-nhat-thang-sau.yaml`: "Mã nhân viên không trùng. Xếp mã tăng dần."
- Đề xuất: thêm một câu ngắn "Mã nhà cung cấp không trùng." vào cuối đề.

**B4. Số điện thoại 4 chữ số không giống dữ liệu thật.**
- Vị trí: `lien-he-du-phong.yaml`, các giá trị `DiDong`, `CoDinh` ("0901", "0243", "0912", "0251"…).
- Tác động: người đọc kỹ sẽ thấy lạ: số di động Việt Nam 10 chữ số, số cố định có mã vùng nữa. Đề nói "số liên hệ" nên chỗ này nổi hơn các chỗ khác. Không ảnh hưởng chấm điểm (kiểu `varchar`, so chuỗi). Giữ số 0 đầu là hợp lý vì cột là chuỗi, và bộ chấm so chuỗi nguyên văn nên "0902" không bị đổi thành 902 (đã đọc `grade.ts`).
- Đề xuất: viết đủ số, như "0901234567" và "02435551234". Nếu muốn giữ ngắn cho dễ đọc thì chấp nhận được, đây là mức nhỏ nhất.

**B5. Đề `lien-he-du-phong` dùng "không có" mà chưa nói rõ chuỗi rỗng.**
- Vị trí: `lien-he-du-phong.yaml`, `prompt`: "không có thì dùng CoDinh, cả hai đều không có thì ghi…".
- Tác động: trong bài 2.5, chuỗi rỗng là giá trị đã có, khác `NULL`. Đề này không nhắc chuỗi rỗng, còn `chua-co-email` thì nói rõ. Dữ liệu của cả 5 test chỉ có `NULL`, nên học viên không bị đánh lừa và đáp án vẫn một nghĩa. Chỉ lưu ý để người làm khóa học nhất quán: hoặc thêm "ô để trống nghĩa là chưa có giá trị", hoặc chấp nhận vì đề này không có bẫy chuỗi rỗng.
- Đề xuất: không cần sửa nếu không thêm hidden test chuỗi rỗng.

**B6. `catches` của test 5 ở `chua-co-email` hơi gượng.**
- Vị trí: `chua-co-email.yaml`, test id 5.
- Câu gốc ngắn: `WHERE Email IS NULL OR Email LIKE '%@mail.khac'`; `expected: []`.
- Tác động: câu sai viết cứng một tên miền, học viên ít khi viết thế. Giá trị thật của test này là kiểm trường hợp không có dòng nào đạt. Trượt đúng chỗ và hợp lệ, chỉ là lý do tồn tại yếu hơn test 3 và 4.
- Đề xuất: giữ như một test "kết quả rỗng" và đổi `catches` thành mô tả đúng điều nó kiểm. Một lựa chọn sát bẫy hơn: dòng chỉ có dấu cách, tuy bài 2.5 mới nhắc `' '` ở dạng ví dụ nên đây chỉ là gợi ý.

**B7. Trường `lessons` ghi 2-3 và 2-4 cho đề không dùng chúng.**
- Vị trí: `chua-co-email.yaml` và `thay-o-trong.yaml`, `lessons: [ 2-3-…, 2-4-…, 2-5-… ]`.
- Tác động: `chua-co-email` chỉ cần `WHERE` + `IS NULL`; `thay-o-trong` chỉ cần `COALESCE` + `AS`. Nếu trường `lessons` dùng để nhắc học viên ôn bài nào thì danh sách này dẫn đi chỗ không cần. Nếu chỉ là liên kết bài tiền đề thì vô hại.
- Đề xuất: người làm khóa học xem `lessons` dùng để làm gì trong giao diện; chưa xác minh được từ phạm vi đã đọc.

**B8. Đề tìm lỗi `sua-danh-sach-chung-nhan` gần như là ví dụ "Loại một ngày nghỉ và vẫn giữ người chưa nghỉ" của bài.**
- Vị trí: `sua-danh-sach-chung-nhan.yaml`; bài học dòng 187–192.
- Tác động: đáp án là đúng mẫu `AND (cột <> 'x' OR cột IS NULL)` có ngoặc, đã được dạy tường minh. Bài còn dặn "Xem lại Vận dụng để chọn điều kiện lọc", nên đề này nằm ở mức vận dụng một mẫu có sẵn. Đúng ý "áp dụng", không trùng nguyên văn (khác bảng, cột, giá trị), và phần bẫy thứ hai (`LIKE 'AT-2026%'` quá rộng) là phần cần tự suy luận. Chỉ ghi nhận: độ khó thật của đề dựa chủ yếu vào lỗi `LIKE` ẩn.
- Đề xuất: không cần sửa.

## 4. Phần giữ được

- `expected` của cả 20 test (4 đề × 5 test) tính tay đều khớp dữ liệu và yêu cầu đề. Ví dụ `sua-danh-sach-chung-nhan` test 5: "Miễn thi" phải được giữ, "Không đạt" loại, "Đạt" giữ, đúng như đề nói "trừ những người có kết quả Không đạt".
- Đề tìm lỗi làm đúng thiết kế:
  - Câu lỗi trượt unit test 1 và 2 (cả hai có học viên chưa chấm, `KetQua` là `NULL`), nên lỗi lộ ra ở unit test.
  - Lỗi thứ hai (`LIKE 'AT-2026%'` nhận lớp `AT-2026-08`) không lộ ở unit test nào (dữ liệu unit chỉ có `AT-2026-07` và `KN-2026-07`), chỉ hidden test 4 bắt. Học viên thấy được ở đề: lớp ghi là "AT-2026-07" còn câu lỗi viết mẫu rộng hơn.
  - Đề nói triệu chứng ("bỏ sót những người chưa được chấm"), không chỉ chỗ sửa.
  - Câu lỗi chỉ dùng `LIKE`, `<>`, `AND`, `N'…'`, đều đã dạy ở 2.2, 2.3.
- `catches` của `chua-co-email` test 3 và 4, của `lien-he-du-phong` test 3, 4, 5 và của `sua-danh-sach-chung-nhan` test 3, 4, 5 là lỗi người học thật có thể mắc: gộp `''` vào ô thiếu; coi chữ `NULL` là ô thiếu; đảo thứ tự ưu tiên hai cột liên hệ; quên nhãn dự phòng cuối; quên lọc trạng thái; thiếu ngoặc quanh `OR … IS NULL`; viết `LIKE` quá rộng; thay "trừ Không đạt" bằng "chỉ Đạt". Mỗi bẫy được dữ liệu unit cố ý che (mỗi dòng chỉ có một số điện thoại, không có dòng "Ngừng", không có "Miễn thi") để hidden test mới lộ ra. Đúng tinh thần §2.8.
- Đề đều có một nghĩa; không tìm ra cách đọc khác hợp lý làm lệch `answer`. Cụ thể: cột và thứ tự cột nêu rõ; `ordered: false` khớp với các đề không nói thứ tự; nhãn đặt trong dấu nháy kép “…” và nhắc "gồm cả hai dấu ngoặc"; không đề nào phụ thuộc ngày hiện tại.
- Nhãn có dấu (`N'(chưa phân công)'`, `N'(chưa có số)'`, `N'Không đạt'`) đều đã có `N` trong `answer`, đúng quy ước.
- Dữ liệu trông như nhân sự thật ở mảng đào tạo, tuyển dụng, nhà cung cấp (tên người, mã `UV`, `HV`, `K`, `C`, lớp `AT-2026-07`), trừ số điện thoại (B4). Email dùng miền `.test`, an toàn.
- Mọi đề có 2 unit test (visible) và 3 hidden test, mỗi hidden test có `catches`; `columns` khớp số cột `answer`; `resultTypes` khớp suy luận kiểu (cột `varchar` gộp với nhãn `nvarchar` qua `COALESCE` thành `nvarchar`).

## 5. Bảng tiền đề từng đề

| Đề | Kiến thức cần | Đã dạy ở |
|---|---|---|
| `chua-co-email` | `SELECT` cột, `FROM`, `WHERE` | 2.1, 2.2 |
| | `IS NULL`; `NULL` khác `''` và chữ `'NULL'` | 2.5, mục "Cấu trúc mới trong bài", dòng 41–43 |
| `sua-danh-sach-chung-nhan` | Chuỗi tiếng Việt `N'…'`, `=` | 2.2 ("Lọc theo trạng thái"), 2.3 |
| | `AND`, `OR`, ngoặc, `AND` ràng trước `OR` | 2.3, dòng 46–51, 142–151 |
| | `<>` | 2.3, dòng 161 |
| | `LIKE` và `%` (để đọc câu lỗi), `LIKE` khác `=` | 2.3, dòng 153 |
| | `<> … OR … IS NULL` trong ngoặc, `<>` bỏ mất dòng `NULL` | 2.5, dòng 45 và 187 |
| `thay-o-trong` | `COALESCE(cột, N'nhãn')` | 2.5, dòng 47 |
| | `AS [Giảng viên]`, ngoặc vuông | 2.1, dòng 49–51 |
| | `N'…'` | 2.2, 2.5 dòng 51 |
| | Chuỗi rỗng là giá trị đã có | 2.5, dòng 41 và bảng dòng 181–185 |
| `lien-he-du-phong` | `COALESCE` ba đối số, hai cột rồi nhãn | 2.5, dòng 47–49 (một câu, xem D1) |
| | `WHERE TrangThai = N'…'` | 2.2 |
| | `ORDER BY MaNCC ASC` | 2.4 (cũng có trong câu chính 2.5) |
| | `AS [Liên hệ]` | 2.1 |

Các câu `catches` dùng `NULLIF`, `ISNULL`, `UNION ALL`, `LIKE` không nằm trong lời giải học viên cần viết, nên không tính vào tiền đề của đề.

## 6. Giới hạn

- Không chạy `check:arcade`, SQL Server hay site. Việc câu `catches` qua/trượt là suy ra bằng tay từ dữ liệu YAML và ngữ nghĩa SQL Server (kể cả việc `NULL` làm `<>` và `LIKE` ra `UNKNOWN`). Nên chạy `npm --prefix api run check:arcade -- 2-5` để xác nhận trước khi chốt.
- Chưa xác minh: bài học nói `ISNULL(Email, N'(chưa có)')` trả `(chua có)` "trên bộ mẫu" vì kết quả giữ kiểu `varchar` của cột. Hành vi đúng về kiểu (ISNULL giữ kiểu đối số đầu), nhưng việc mất dấu `ư` phụ thuộc collation của database chấm; không xác minh được từ file. Hidden test 4 của `lien-he-du-phong` sẽ bắt luôn lỗi này nếu học viên dùng `ISNULL` bọc ngoài với cột `varchar`, nhưng phụ thuộc cùng điều kiện đó. §2.8 yêu cầu câu lỗi không dựa vào thiết lập máy; đề không dựa vào điều này nên không vi phạm.
- Không xem giao diện (cách hiện `faultySql`, định dạng dòng và tab trong khung soạn). Trường `faultySql` ở `sua-danh-sach-chung-nhan.yaml` dùng chuỗi YAML nháy kép có dòng trống và `\t`; cách viết này cùng kiểu với các đề tìm lỗi chương khác (đã đối chiếu `2-4/hai-cap-sap-xep.yaml`), nhưng kết quả hiển thị chưa kiểm.
- Không đọc bài 2.1–2.4 toàn bộ, chỉ tra mục cần; có thể còn nội dung ở đó liên quan nhưng không ảnh hưởng kết luận tiền đề.
- Review này không thay thế review UI, review tích hợp sau cả chương hay quyền push.
