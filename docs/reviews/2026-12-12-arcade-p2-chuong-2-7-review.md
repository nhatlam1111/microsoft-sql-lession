# Review độc lập: Arcade cấp Cơ bản, chương 2-7 "Xử lý chuỗi" (4 đề)

Ngày: 2026-12-12. Reviewer: Claude Sonnet, effort high (cấu hình theo prompt giao việc; công cụ không xác nhận model thực tế). Vai: Business Consultant khó tính, chỉ biết Excel văn phòng, đã học phần 1 và bài 2.1 tới 2.7.

## 1. Phạm vi và cách làm

- Bản nền origin/main 9650fdc, thay đổi chưa commit, worktree `E:/Projects/SQL-Lession-wt/arcade-phan-2`.
- Đọc: `docs/quy-uoc.md` mục 2.8 và 4.5, toàn bộ bài `src/content/lessons/2-7-ham-chuoi-tieng-viet.mdx` (gồm AnimatedFlow, Memo, các drawer tự kiểm tra), `src/lib/arcade-types.ts`, `src/lib/grade.ts` (để hiểu cách chấm), `src/content/exercises/2-7-ham-chuoi-tieng-viet.yaml` (3 bài tập trong bài, để kiểm trùng), phần LIKE trong bài 2.3. Tra bài 1.x/2.x khác chỉ bằng Grep (CAST/CONVERT).
- Với mỗi đề: đọc title, prompt, faultySql, columns, bảng khai, unit test như học viên; tự nghĩ lời giải trước; kiểm tiền đề; rồi mới so với `answer`, `expected` (tính lại bằng tay, đếm ký tự từng chuỗi), từng `catches`.
- Chỉ đọc file. Không chạy SQL, npm, API, browser.

## 2. Kết luận ngắn

- Bốn đề đều đạt về kỹ thuật theo phần tôi kiểm được bằng tay: mọi `expected` tính lại đều đúng; mọi `catches` qua hết unit test trên giấy và trượt đúng hidden test của nó (xem phần 5); câu lỗi của đề 3 trượt unit test 1 (mã phòng ra `6K`) và lỗi năm gắn cứng chỉ lộ ở hidden test 3 và 4.
- Mọi hàm/từ khóa cần cho lời giải đều đã được dạy tới 2.7, không đề nào đòi kiến thức bài sau. Không có finding "Sai có căn cứ" và không có "Thiếu tiền đề".
- Các điểm cần xử lý đều là Biên tập: vài `catches` là lỗi mà đề không thể khiến người học mắc phải (làm hidden test thành thủ tục), hai đề (1 và 4) gần như là bài mẫu/bài tập trong bài đổi tên bảng, tên đề 3 lộ một trong hai lỗi, và vài dữ liệu không giống dữ liệu nhân sự thật.
- Điều chưa xác minh được: toàn bộ kết quả chạy thật (collation mặc định của runner, `check:arcade`); chỉ kiểm bằng tay và đọc code chấm.

## 3. Phát hiện

### Sai có căn cứ

Không có.

### Thiếu tiền đề

Không có. (Xem bảng ở phần 6.)

### Đã dạy nhưng khó tìm

**D1. Đề 4 `tim-khong-dau`: tên collation phải nhớ nguyên văn từ một câu ví dụ.**
- Vị trí: `tim-khong-dau.yaml`, trường `prompt`; bài 2.7 đoạn "Tìm họ tên khi chỉ gõ được chữ không dấu".
- Đề chỉ nói "không phân biệt dấu và hoa thường". Lời giải cần đúng `COLLATE Latin1_General_CI_AI` và vị trí đặt nó (sau cột, trước `LIKE`). Bài dạy điều này đúng một lần trong văn bản chính và một lần ở Memo; bài tập trong bài (2-7-2) còn nêu sẵn tên collation trong đề, đề Arcade thì không.
- Tác động: thấp. Kiến thức nằm ở phần giảng bắt buộc, không ở drawer, và học viên dùng nhầm `Vietnamese_CI_AI` (cũng có trong bài) sẽ thấy unit test 1 trượt ngay. Chỉ ghi nhận là khó tìm hơn bài tập trong bài. Không cần sửa nếu chủ ý để đề Khó yêu cầu nhớ.

### Biên tập

**B1. Đề 1 `ba-so-cuoi-cua-ma`: hidden test 4 và 5 bắt lỗi mà đề không thể khiến người học mắc.**
- Vị trí: `tests[3].catches` (dùng `CAST(RIGHT(...) AS decimal(3,0))`) và `tests[4].catches` (`WHERE MaHD LIKE '202%'`).
- `CAST` chỉ được dạy ở bài 2.8 (grep 1.x tới 2.7: chỉ xuất hiện bên trong SQL dựng sẵn của hình ở bài 2.4, không được giảng). Người học mới học tới 2.7 không có cách viết câu này. Đề không có yêu cầu lọc nên không ai tự thêm `WHERE ... LIKE '202%'`. Tôi đã kiểm mặt kỹ thuật: `CAST` trả `207` được chấm bằng so số nên qua unit test, trả `7` trượt `"007"` ở hidden 4; `LIKE '202%'` loại `1999-100` ở hidden 5. Hai test vẫn đúng và không làm trượt người giải đúng, nhưng chúng không bảo vệ được một sai lầm thực tế của chương.
- Cùng lúc, prompt đã nói sẵn cả hai bẫy: "hợp đồng cũ chỉ ghi hai số năm, như 26-007" (bẫy `SUBSTRING` vị trí cố định, hidden 3) và "giữ nguyên các số 0 ở đầu" (bẫy ép số, hidden 4). Với đề Dễ chấp nhận được, nhưng quy ước 2.8 viết "bẫy nằm ở dữ liệu và cách hiểu yêu cầu".
- Cột `MaNV` trong `HopDong` là cột gần tên nhưng không có test nào khai thác, và unit test để hai cột khác giá trị nên sai cột đã lộ ngay ở unit test.
- Đề xuất: giữ hidden 3 (là bẫy thật). Hidden 4 và 5 có thể đổi sang lỗi người học chương này thực sự mắc, hoặc bỏ cột `MaNV` nếu không dùng. Nếu giữ, ghi nhận đây là các test "đủ số lượng tối thiểu" chứ không phải bẫy.

**B2. Đề 2 `bo-khoang-trang-thua`: hidden test 3 bắt lỗi không tự nhiên; mức "Vừa" gần như bằng đoạn văn của bài.**
- Vị trí: `tests[2]` (`catches` có `WHERE LEN(HoTen) >= 5`); trường `difficulty: vua`; prompt.
- Đề không yêu cầu lọc nên không ai tự thêm điều kiện độ dài. Dữ liệu `Yên` làm họ tên đầy đủ (một chữ) cũng khác thực tế nhân sự, chỉ để đi dưới ngưỡng 5.
- Đề này trùng tới từng con số với đoạn "Đổi chữ và bỏ dấu cách" của bài (`TRIM`, `LEN(TRIM(...))`, `LEN` bỏ dấu cách cuối), không thêm kiến thức chương trước. Với chương Cơ bản định "1 Dễ / 1 Vừa / 2 Khó" thì chấp nhận được, nhưng "Vừa" ở đây tương đương Dễ.
- Điểm tốt đáng giữ: unit test chỉ có dấu cách cuối (vì `LEN` bỏ qua dấu cách cuối nên `LEN(HoTen)` vẫn qua), còn hidden 4 và 5 mới đưa dấu cách đầu vào. Prompt đã nói "ở đầu hoặc cuối", nên học viên đọc đúng chữ không bị hụt.
- Đề xuất: thay catch của hidden 3 bằng một lỗi có thể xảy ra (ví dụ chỉ `LTRIM` mà quên `RTRIM`, hoặc `TRIM` chỉ ở cột chữ nhưng đếm trên cột gốc đã có ở hidden 4), hoặc chấp nhận như hiện tại.

**B3. Đề 3 `ma-giua-trong-chuoi`: tên đề lộ một trong hai lỗi; hidden 5 không tự nhiên; hidden 3 và 4 cùng một họ lỗi; ngữ cảnh không phải nhân sự.**
- Vị trí: trường `title` ("Sửa cột mã phòng tách từ mã hồ sơ"); `prompt` ("trả về cột mã phòng sai"); `tests[4].catches` (`LEN(RTRIM(LEFT(TieuDe, 20)))`); dữ liệu hồ sơ.
- Quy ước: đề nêu triệu chứng, không chỉ chỗ sai. Triệu chứng "cột mã phòng sai" là đúng loại, nhưng tên đề còn nói thẳng "Sửa cột mã phòng", dễ khiến người học coi `SUBSTRING` là lỗi duy nhất và dừng ở đó; lỗi thứ hai (`HS26` gắn cứng) chỉ có thể suy ra từ cụm "ở mọi năm" trong đề. Đây là thiết kế đúng ý (lỗi thứ hai do hidden test bắt), nhưng tên đề nên trung tính.
- Hidden 5 bắt việc cắt tiêu đề ở 20 ký tự. Không có yêu cầu hay gợi ý nào dẫn tới việc cắt `TieuDe`; đây là catch dựng riêng cho test, không phải lỗi người học mắc. Hidden 3 (`HS26KD%` đầy đủ) và hidden 4 (`HS2_KD%`, khái quát hóa một nửa) thuộc cùng họ "mẫu gắn cứng một năm", dù hidden 4 là mức khái quát hóa nửa chừng nên vẫn có giá trị riêng. Như vậy đề thực chất có hai bẫy thật (vị trí lệch một, năm gắn cứng) cộng một catch tự tạo.
- Ngữ cảnh: "Pháp chế", "Hợp đồng đại lý", "Mua máy chủ", "Gia hạn phần mềm", "Báo giá" là hồ sơ pháp lý, mua sắm, kinh doanh. Quy ước 2.8 đặt bối cảnh là nhân sự và các mảng gần (tuyển dụng, đào tạo, tài sản, công tác phí, phúc lợi). Hai tiêu đề "Hồ sơ cũ", "Hồ sơ khác" ở hidden 4 chung chung, không giống tiêu đề hồ sơ thật.
- Đề xuất: đặt tên đề trung tính (nêu danh sách cần lấy thay vì chỗ sai); chuyển ngữ cảnh sang hồ sơ nhân sự/đào tạo/tài sản; cân nhắc thay hidden 5 bằng một lỗi thực tế hơn (ví dụ xác định phòng bằng `LIKE '%KD%'` hoặc `LEFT/RIGHT` sai vị trí khi năm ở dạng khác, nếu muốn dữ liệu có thêm biến thể).

**B4. Đề 4 `tim-khong-dau`: gần như trùng bài tập 2-7-2 và ví dụ `bui%` của bài; hidden 5 không tự nhiên; dữ liệu không giống thật; `ordered: true` chưa nói mã không trùng; catch 4 phụ thuộc collation mặc định.**
- Vị trí: toàn đề; `tests[4].catches` (`LIKE N'ng%'`); `tests[3]` dữ liệu `Ngoan Nguyễn`, `Ngộ Không`; `ordered: true`; `tests[3].catches` (so với `tests[1]`).
- Trùng: bài tập 2-7-2 trong bài là "HoTen bắt đầu bằng do, Latin1_General_CI_AI, sắp MaNV tăng dần"; đề Arcade là "bắt đầu bằng ngo, không phân biệt dấu, sắp mã tăng dần". Khác ở chỗ đề Arcade không nêu tên collation và lấy `HoTen` ở một bảng khác, còn khung lời giải y hệt ví dụ `bui%` của bài. Quy ước 3 yêu cầu câu ví dụ trong bài không nộp đúng cho bài tập (không vi phạm vì khác chuỗi), và 2.8 yêu cầu đề không trùng bài tập trong bài (sát nhưng không trùng). Mức "Khó" ở đây chủ yếu là nhớ và áp lại mẫu; ba kiến thức (LIKE, ORDER BY, COLLATE) chỉ ghép thẳng, không có bước suy ra phạm vi hay cách tính.
- Hidden 5 (`ng%`) là prefix quá rộng mà không ai tự chọn khi đề viết "ngo"; có tác dụng chứng minh test phân biệt tiền tố hai và ba ký tự, nhưng không phải lỗi người học thật.
- Dữ liệu: `Ngộ Không` là tên nhân vật hư cấu; `Ngoan Nguyễn` viết tên trước họ, lệch quy ước họ tên của bảng (các dòng khác viết họ trước). Hidden 4 cần chữ `o` có dấu khác nhau (`ô`, `ộ`, `o` trần) nên có thể dùng tên thật như `Ngô Quyết`, `Ngô Văn` kèm biến thể có dấu khác thay vì hai tên này.
- `ordered: true` với "Xếp mã tăng dần": bảng `KhachMoi` không khai khóa chính và đề không nói mã không trùng. Quy ước 2.8 viết: "ordered: true thì sắp xếp phải có tiêu chí phụ để không hòa, hoặc đề nói rõ giá trị dùng để xếp không trùng". Dữ liệu test đều không trùng nên không gây sai kết quả, nhưng theo chữ quy ước là thiếu. (Cấp Cơ bản hiện không dùng `PRIMARY KEY` ở đâu, grep cho 0 kết quả, nên có thể là quy ước thực hành khác; chỉ ghi nhận.)
- Chưa xác minh: hidden test 4 chỉ là catch hợp lệ nếu collation mặc định của bảng do runner tạo là không phân biệt hoa thường (CI). Unit test 2 có `NGÔ THANH`; nếu mặc định phân biệt hoa thường thì catch (`LIKE N'Ngô%' OR LIKE N'Ngọc%'`) sẽ trượt ngay unit test 2 và không còn là "qua unit test". Bài học nói bộ mẫu là CI/AS, nhưng bảng của Arcade do runner dựng và không khai collation. Tôi không chạy SQL nên không kiểm được; cần xác nhận bằng kết quả `check:arcade` đã chạy.
- Đề xuất: thêm một ý nghiệp vụ thật vào dữ liệu (ví dụ họ tên có dấu cách thừa hoặc họ trùng đầu nhưng khác nghĩa) nếu muốn mức Khó thực chất; đổi hai tên dữ liệu; nêu "mã không trùng" nếu giữ `ordered: true`; xác nhận collation mặc định.

**B5. Đề 1: gần như là câu chính của bài.**
- Vị trí: toàn đề so với `RIGHT(MaNV, 3)` trong bài và bài tập 2-7-1.
- `RIGHT(MaHD, 3)` giữ số 0 đầu là cùng một thao tác với `RIGHT(MaNV, 3)` ra `007` trong bài, và cùng ý với bài tập 2-7-1 ("ba ký tự... gồm cả số 0 ở đầu"). Với đề Dễ "cấu trúc mới trên một yêu cầu thẳng" thì phù hợp; ghi lại để tác giả biết ba nơi cùng dạy một ý. Không đề xuất sửa.

## 4. Phần giữ được (đúng và nên giữ)

- Tính toán: mọi `expected` của cả 4 đề đúng khi đếm tay, gồm các độ dài có dấu: `Lê Ngọc Ánh` 11, `Hà Quang Minh` 13, `Trịnh Dũng` 10, `Đặng An` 7, `Cù Phong` 8, `Giáp Vân` 8, `Sầm Hiền` 8, `Từ Khoa` 7, `Hợp đồng đại lý` 15, `Hợp đồng thuê kho` 17, `Hợp đồng đại lý khu vực miền Trung` 34, `Đề xuất giá` 11, `Hồ sơ cũ` 8, `Hồ sơ khác` 10, `Bảng giá` 8, `Báo giá` 7. File YAML không có dấu kết hợp (combining mark), nên `LEN` đếm khớp bản dựng sẵn.
- Đề 1 hidden 3: `SUBSTRING(MaHD, 6, 3)` qua hai unit test vì cả hai mã có năm bốn chữ số, và trượt `26-007` đúng như `catches` mô tả. Bẫy thật, công bằng, đề đã nói "hợp đồng cũ".
- Đề 2: unit test chỉ có dấu cách cuối làm `LEN(HoTen)` qua được, hidden 4 mới đưa dấu cách đầu để lộ điểm khác Excel mà bài đã dạy ("LEN bỏ dấu cách cuối, không bỏ dấu cách đầu"); hidden 5 bắt `RTRIM` đơn lẻ. Cả hai suy ra được từ đề ("ở đầu hoặc cuối") và bài.
- Đề 3: câu lỗi đúng quy ước 2.8. `SUBSTRING(MaHS, 4, 2)` ra `6K` ở unit test 1 (lộ ngay), `HS26KD%` chỉ lộ ở hidden 3 và 4 (`HS25KD088` bị loại; `HS19KD050` bị loại khi mẫu là `HS2_KD%`). Đề tự dạy được: bài có ví dụ `SUBSTRING(MaNV, 3, 2) = '00'` và nhắc "vị trí đầu là 1"; `_` đã dạy ở bài 2.3. Câu lỗi chỉ dùng từ khóa đã dạy, không dựa collation.
- Đề 4: bẫy mẫu giữa chuỗi (`%ngo%` kéo `Lê Ngọc Châu`) công bằng, suy ra được từ chữ "bắt đầu bằng" trong đề; dữ liệu có chữ hoa (`NGÔ THANH`), dấu khác nhau (`Ngô`, `Ngọc`, `Ngộ`) và chữ trần (`Ngoan`).
- Hợp đồng chấm: `compareResults` so theo cột, bỏ số 0 thừa chỉ sau dấu thập phân (`canonicalNumber`), nên `"007"` không bị đồng nhất với `7`; điều này làm hidden 4 của đề 1 thực sự bắt được lỗi ép số, và không làm hỏng các đề chuỗi khác.
- Quy ước chung: đúng số đề (4, mức 1/1/2), đúng một đề Dễ mở chương (order 1), đúng một đề tìm lỗi (đề 3), mỗi đề có ít nhất 2 unit test (visible) và 3 hidden test (đều có `catches`), `lessons` khớp tiền đề thật, chuỗi tiếng Việt có `N`, kiểu cột chỉ `varchar`/`nvarchar`, tên cột bảng không có khoảng trắng.

## 5. Kiểm từng `catches` (bằng tay, trên giấy)

| Đề | Test | Catch có qua unit test? | Trượt hidden test này? | Ghi chú |
|---|---|---|---|---|
| 1 | 3 | Có (cả hai mã có năm 4 chữ số) | Có (`26-007` ra `7`) | Bẫy thật |
| 1 | 4 | Có (`207` so số bằng `"207"`, theo `canonicalNumber`) | Có (`7` khác `"007"`) | Người học chưa có `CAST` (xem B1) |
| 1 | 5 | Có (cả hai mã bắt đầu `202`) | Có (`1999-100` bị loại) | Đề không gợi lọc (xem B1) |
| 2 | 3 | Có (`LEN(HoTen)` của mọi dòng unit `>= 5`) | Có (`Yên` bị loại) | Lọc không tự nhiên (xem B2) |
| 2 | 4 | Có (unit test chỉ có dấu cách cuối) | Có (`LEN` đếm dấu cách đầu: 11 thay vì 8) | Tốt |
| 2 | 5 | Có (`RTRIM` đủ khi chỉ thừa cuối) | Có (còn dấu cách đầu) | Tốt |
| 3 | 3 | Có (mọi dòng unit là `HS26`) | Có (`HS25KD088` bị loại) | Bẫy thật |
| 3 | 4 | Có | Có (`HS19KD050` bị loại) | Cùng họ với test 3 |
| 3 | 5 | Có (mọi tiêu đề unit ngắn hơn 20) | Có (34 bị cắt còn 20 hoặc 19) | Catch tự tạo (xem B3) |
| 3 | câu lỗi | Không: trượt unit test 1 (`6K`) | Cũng trượt hidden 3 và 4 | Đúng yêu cầu: lộ ít nhất một lỗi ở unit test, lỗi năm chỉ lộ ở hidden |
| 4 | 3 | Có | Có (`Lê Ngọc Châu` thừa) | Bẫy thật |
| 4 | 4 | Có nếu collation mặc định CI | Có (`Ngoan`, `Ngộ` bị mất) | Chưa xác minh collation (xem B4) |
| 4 | 5 | Có | Có (`Nguyễn An`, thừa) | Tiền tố `ng` quá rộng (xem B4) |

## 6. Bảng tiền đề từng đề

| Đề | Kiến thức cần | Đã dạy ở |
|---|---|---|
| 1 | `SELECT ... FROM`, bí danh `AS [Số thứ tự]` có ngoặc vuông | 2.1 |
| 1 | `RIGHT(chuỗi, n)` lấy tối đa n ký tự, giữ số 0 đầu vì là chuỗi | 2.7 "Từ chuỗi nguồn đến nhãn"; "Hay nhầm" mục 1; Memo; bài 1.3 (chuỗi so với số) |
| 2 | `TRIM`, bỏ dấu cách thường ở hai đầu | 2.7 "Đổi chữ và bỏ dấu cách" |
| 2 | `LEN`, bỏ qua dấu cách cuối, đếm dấu cách đầu | 2.7 phần `LEN(HoTen)` và đoạn "Đổi chữ và bỏ dấu cách"; Memo |
| 2 | Lồng hàm `LEN(TRIM(...))`, hàm trong tính trước | 2.7 phần `CONCAT(RIGHT(...), UPPER(...))` và Memo "Công thức lồng" |
| 2 | Cột có dấu `nvarchar`, kiểu Unicode | 1.3; 2.7 |
| 3 | `SUBSTRING(chuỗi, bắt đầu, độ dài)`, vị trí đầu là 1 | 2.7 "Cắt theo vị trí"; drawer tự kiểm tra thứ hai; Memo |
| 3 | `WHERE` với hàm trong điều kiện, hoặc `LIKE` với `%` và `_` | 2.7 ("Bạn cũng có thể đặt hàm trực tiếp trong điều kiện"); 2.3 (`LIKE`, `_`, `%`) |
| 3 | `LEN(cột)` | 2.7 |
| 3 | Đọc câu SQL của người khác, đối chiếu với unit test | Nằm trong luồng Arcade; chưa có bài riêng nhưng đề tự nêu triệu chứng |
| 4 | `LIKE N'ngo%'` bắt đầu bằng | 2.3 |
| 4 | `COLLATE Latin1_General_CI_AI` đặt sau cột, trước `LIKE`, bỏ phân biệt dấu và hoa thường | 2.7 "Tìm họ tên khi chỉ gõ được chữ không dấu"; Memo; drawer thứ ba |
| 4 | `ORDER BY MaKM ASC` | 2.4 |

Không đề nào cần kiến thức chưa dạy tới 2.7. Hidden test 4 của đề 1 nhắc tới `CAST` (dạy ở 2.8) nhưng chỉ ở phía câu sai, người giải đúng không cần.

## 7. Giới hạn

- Không chạy SQL, `npm`, API, browser; mọi tính toán `expected` và kiểm `catches` là bằng tay (đếm ký tự, lần theo `grade.ts`). Không xác nhận được kết quả `check:arcade`.
- Không kiểm hành vi thật của `Latin1_General_CI_AI` với mọi chữ Việt (ví dụ `Ơ`, `Ư`); các đề chỉ dùng `ô`, `ộ`, `ọ`, `o` nên nằm trong phạm vi bài đã dạy, nhưng tôi không xác nhận bằng chạy thật. Khẳng định trong bài rằng `Vietnamese_CI_AI` coi `A` và `Â` là hai chữ riêng cũng chưa được tôi xác minh.
- Collation mặc định của bảng do runner tạo chưa kiểm được (xem B4).
- Không đọc seed, secret, `.env`. Không xem giao diện thật (khung soạn, nạp sẵn `faultySql`, hiển thị unit test); chỉ đọc YAML và type.
- Không chép `answer` vào report; chỉ nhắc tên hàm ngắn để chỉ chỗ.
