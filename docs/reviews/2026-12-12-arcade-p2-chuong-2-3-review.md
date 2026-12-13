# Review độc lập: Arcade cấp Cơ bản, chương 2-3 "Nhiều điều kiện" (5 đề)

Ngày review: 12/12/2026. Theo docs/quy-uoc.md §2.8 và §4.5.
Cấu hình reviewer: Claude Sonnet, effort high, ngữ cảnh mới (tôi chỉ ghi nhận cấu hình được giao, công cụ không xác nhận model thực tế).

## 1. Phạm vi và cách làm

- Worktree `E:/Projects/SQL-Lession-wt/arcade-phan-2` (nền origin/main 9650fdc, thay đổi chưa commit). Không đọc thư mục `E:/Projects/SQL Lession`.
- Đã đọc: quy-uoc §2.8 (kể cả dòng bảng chương 2-3) và §4.5; toàn bộ `src/content/lessons/2-3-and-or-in-between-like.mdx` (tình huống, hai AnimatedFlow, Vận dụng, Hay nhầm, Ứng dụng, Ghi nhớ, ba drawer, phần Bài tập); `src/lib/arcade-types.ts`; dòng chương 2-3 trong `src/data/arcade.ts`; đáp án chương 2-2 chỉ để so tiền đề số; Grep bài 1-3, 2-1, 2-2 để tra số/`>=`/`<=`/BETWEEN.
- Năm file YAML, thứ tự `order`: 1 trong-khoang-luong (Dễ), 2 ma-dung-mau (Vừa), 3 ngoai-ba-khoan-phuc-loi (Vừa), 4 ngoac-doi-ket-qua (Vừa, tìm lỗi), 5 khoa-hoc-quy-4 (Khó). Khớp 5 đề (1/3/1), đúng một đề Dễ mở chương, đúng một đề `faultySql`.
- Với mỗi đề: đọc đề và bảng như học viên, tự định cách làm, kiểm tiền đề, rồi mới đối chiếu `answer`; tính lại `expected` bằng tay cho cả unit test và hidden test; chạy tay từng `catches` qua các unit test (phải đạt) và qua hidden test của nó (phải trượt). Với đề tìm lỗi, chạy tay câu lỗi qua unit test.

## 2. Kết luận ngắn

- Dữ liệu và kết quả đúng: toàn bộ `expected` của 5 đề (25 test) tính lại khớp; mọi `catches` qua hết unit test và trượt đúng hidden test của nó; câu lỗi của đề 4 trượt unit test 1 và hai lỗi còn lại bị hidden test 3 và 4 bắt. Không phát hiện đáp án sai hay đề hai nghĩa gây hỏng chấm.
- Có một chỗ thiếu tiền đề thật (đề 1: BETWEEN trên số, số viết trần) và một lỗ hổng độ phủ hidden test đáng sửa (đề 5: mẫu `LIKE` "chứa" mà mẫu "bắt đầu bằng" cũng qua hết). Còn lại là biên tập nhẹ.
- Chưa chạy `check:arcade` (ngoài giới hạn được giao): mọi kết luận trên dựa vào tính tay.

## 3. Phát hiện

### 3.1 Sai có căn cứ

**S1. Đề 5, khoa-hoc-quy-4.yaml, hidden test 3-6: mẫu "bắt đầu bằng" vẫn đạt mọi test dù đề nói "tên chứa chữ".**
- Câu gốc ngắn: "hoặc có tên chứa chữ “An toàn”".
- Quan sát: mọi tên có "An toàn" trong dữ liệu (K11 "An toàn cháy nổ", K21 "An toàn thông tin") đều bắt đầu bằng cụm đó; unit test không có tên nào chứa cụm. Một lời giải dùng mẫu chỉ khớp phần đầu tên (bỏ `%` đầu mẫu) vẫn qua cả 2 unit và cả 4 hidden test, nhưng sai so với chữ "chứa" của đề (tên như "Huấn luyện An toàn lao động" sẽ bị sót).
- Tác động: hiện tượng "đạt nhưng không đúng yêu cầu", học viên nhận thưởng cho lời giải thiếu. Đây cũng chính là bẫy "nhầm vị trí `%`" của bài mà bảng §2.8 liệt kê, nhưng không có test nào bắt.
- Đề xuất: đổi tên ở một hidden test (ví dụ K21 thành tên có cụm ở giữa, như "Huấn luyện An toàn lao động") và ghi `catches` cho mẫu bắt đầu bằng. Giữ đúng hoa/thường "An toàn" để không dựa vào collation.

### 3.2 Thiếu tiền đề

**T1. Đề 1, trong-khoang-luong.yaml: lọc khoảng trên cột số, số viết trần trong điều kiện; bài 2.3 và các bài trước chưa có.**
- Câu gốc ngắn: "mức lương đề xuất từ 10000000 đến 15000000 đồng, gồm cả hai mức đó".
- Bằng chứng: bài 2.3 chỉ dạy `BETWEEN` trên cột `date` (ví dụ ngày; drawer nói "cả hai đầu trên cột `date` trong bài"; Memo "Date Filters → Between"). Bài 2.2 chỉ dạy `=` với chuỗi có nháy và `>=` với ngày có nháy. Grep bài 1-*, 2-1, 2-2, 2-3 không thấy chỗ nào viết số trần trong điều kiện (`>= 2000000`, `BETWEEN 10000000 ...`). Bài 1.3 chỉ dạy `decimal` là kiểu số. `<=` chưa được dạy ở đâu, nên người học không có cách nào khác ngoài `BETWEEN`.
- Tác động: người chỉ biết Excel phải đoán hai điều: (a) `BETWEEN` dùng được cho số, như Number Filters → Between; (b) số không đặt trong nháy (hoặc đặt nháy vẫn chạy nhờ chuyển kiểu ngầm; bài 2.2 có nhắc chuyển kiểu ngầm cho ngày). Đây là đề Dễ mở chương nên chỗ vấp này lộ ngay từ đề đầu. §2.8 chỉ cho dùng phép so sánh số khi bài học đã dạy.
- Đề xuất: thêm vào bài 2.3 (mục Vận dụng hoặc Ghi nhớ) một dòng và một ví dụ `BETWEEN` trên cột số, nói rõ số viết liền không nháy và vẫn gồm hai đầu; hoặc đổi đề 1 sang khoảng ngày/chuỗi. Lưu ý chương 2-2 (thuc-chi-tu-muc.yaml) cũng dùng số trần với `>=` trước khi bài nào dạy; nên xử lý cùng một chỗ.

### 3.3 Đã dạy nhưng khó tìm

**D1. Đề 5: `OR` giữa hai cột khác nhau và `LIKE` đặt trong ngoặc cùng `AND`.**
- Bài 2.3 chỉ minh họa `OR` trên cùng cột `MaPB` (cả ví dụ chính lẫn ví dụ thiếu ngoặc). `LIKE` chỉ được minh họa riêng, không cùng `AND`/`OR`. Nguyên tắc ("mỗi vế là một phép so sánh đầy đủ", ngoặc nhóm `OR`) có đủ nên người học suy ra được, và đây là đề Khó, nên chỉ ghi nhận mức nhẹ.
- Đề xuất (không bắt buộc): một dòng trong "Vận dụng" nói các vế `OR` có thể ở cột khác nhau, kể cả vế `LIKE`.

### 3.4 Biên tập

**B1. Đề 4, ngoac-doi-ket-qua.yaml: mốc trên 31/12 chưa có test.** Mọi hidden test có ngày trong năm 2025 nhưng không có dòng đúng 31/12/2025 (gần nhất 15/12). Lời giải sửa `20251130` thành `20251230` qua hết test dù sai so với "đến 31/12/2025". Mốc dưới 01/01 đã có (NV342). Đề xuất: đổi ngày của NV332 hoặc NV311 thành `2025-12-31`. (Hidden test 3 vẫn bắt được mốc 30/11 cũ; chỉ siết thêm mốc trên.)

**B2. Đề 4: tiêu đề "Sửa điều kiện hai phòng" chỉ thẳng vị trí lỗi.** Quy ước nói đề không chỉ chỗ sai. Triệu chứng trong prompt ("trả về cả người đã nghỉ của phòng KD") đã đủ; tiêu đề thêm "hai phòng" gần như chỉ ra nhóm `OR`. Đề xuất tiêu đề trung tính, như "Danh sách nhân sự năm 2025".

**B3. Đề 4: lỗi thứ nhất (thiếu ngoặc quanh `OR`) trùng nguyên mẫu mục "Hay nhầm" số 1 của bài.** Cùng hai phòng KD/IT, cùng cấu trúc `OR` rồi `AND` ngày. Không sai (đề vẫn ôn đúng điều đã dạy, và lỗi mốc 30/11 là phần mới), nhưng người đã đọc kỹ mục "Hay nhầm" gần như nhận ra tức thì, nên mức tự tìm lỗi thấp hơn kỳ vọng. Cân nhắc đổi cặp phòng hoặc đổi dạng triệu chứng nếu muốn đề khó hơn một chút.

**B4. Đề 3, ngoai-ba-khoan-phuc-loi.yaml: chữ "khoản" dùng cho hai nghĩa.** "Các khoản phúc lợi chi trong quý 3" (mỗi dòng là một khoản, `MaKhoan`) và "ba khoản cố định “Ăn trưa”, “Đi lại”, “Điện thoại”" (thực ra là giá trị cột `Loai`, còn cột kết quả gọi là "loại phúc lợi"). Unit test cho thấy ngay giá trị nằm ở `Loai` nên học viên vẫn giải được, nhưng người đọc khó tính sẽ hỏi "khoản" ở đây là gì. Đề xuất: "ba loại cố định".

**B5. Đề 3 gần như là ví dụ cuối của bài 2.3 (`NOT IN` kèm `BETWEEN` ngày) với cột và dữ liệu khác.** Đúng tiền đề và hợp lý ở mức Vừa, chỉ ghi nhận là độ khó thấp: điểm mới duy nhất là chuỗi tiếng Việt có `N` trong danh sách và 4 cột theo thứ tự.

**B6. Đề 2, ma-dung-mau.yaml: đề mô tả mẫu gần như từng ký tự.** "Hai ký tự đầu là 26, ký tự thứ ba là mã nhóm bất kỳ, ba ký tự cuối là số thứ tự" cộng tiêu đề "Mã lớp đúng mẫu" đã dịch sẵn sang mẫu `LIKE`. Quy ước nói đề không đọc thẳng điều kiện; ở đây việc duy nhất còn lại là biết `_` thay một ký tự, mà bài đã dạy trực tiếp. Hợp lệ, một nghĩa, hidden test bắt đúng bẫy `%` và hai mã liệt kê; chỉ là mức Vừa hơi nhẹ. Tùy chọn: bớt "mã nhóm bất kỳ" hoặc đổi tiêu đề.
- Nhỏ kèm theo: hidden test 3 có mã "26AB001" (7 ký tự), trong khi đề nói mã lớp 2026 "có đúng sáu ký tự". Kết quả vẫn nhất quán (dòng đó không đúng mẫu), tên lớp "Lớp ghép khóa cũ" gợi ý nó là dữ liệu cũ; nếu muốn chặt chẽ, đề có thể nói "mã nào không đúng mẫu thì bỏ".

**B7. Đề 5: câu "và hoặc thuộc nhóm “Kỹ năng”, hoặc có tên chứa…" đọc vấp.** Gợi ý: "và thuộc nhóm “Kỹ năng” hoặc có tên chứa chữ “An toàn”". Cách liệt kê "cả ba ý" cũng làm lộ cấu trúc `AND`/`OR`; đề Khó hơn nếu viết thành một đoạn nghiệp vụ. Không bắt buộc, vì hidden test vẫn bắt ít nhất hai bẫy khác nhau (thiếu ngoặc, mốc ngày, bỏ vế `LIKE`, bỏ trạng thái).

**B8. Câu dẫn phần Bài tập của bài 2.3 (dòng "Năm bài luyện nhóm điều kiện, chọn hoặc loại mã, lọc khoảng ngày và tìm mẫu chữ").** Chưa nhắc "khoảng số" của đề 1. Nếu giữ đề 1 dạng số thì thêm cụm này.

## 4. Giữ được (đúng, nên giữ nguyên)

- Cả 5 `expected` tính lại đúng, gồm các đầu mút: đề 1 (10000000 và 15000000), đề 3 (01/07, 30/09), đề 4 (01/01), đề 5 (01/10, 31/12). Cột trong `columns` khớp thứ tự cột trong `answer` và `resultTypes`.
- Mỗi `catches` đều là sai sót người học có thể mắc, qua hết unit test và trượt đúng hidden test của nó: nhầm cột gần tên `LuongToiDa`/`LuongDeXuat` (unit test cố ý để hai cột trùng giá trị); lệch mốc BETWEEN một đơn vị cả hai phía; `%` thay `_`; liệt kê thiếu mã thay mẫu; thiếu một mục trong `NOT IN`; bỏ cận trên ngày; nới mốc ngày; thiếu ngoặc quanh `OR`; bỏ một điều kiện.
- Đề 4 làm đúng quyết định đã duyệt: câu lỗi trượt unit test 1 (NV302 của KD đã nghỉ lọt vào), qua unit test 2 theo cách sai (IT khớp nên không lộ), lỗi mốc 30/11 chỉ lộ ở hidden test 3 khi đối chiếu với "đến 31/12/2025". Đề nêu triệu chứng, không nêu số dòng sai. Cách ghi `faultySql` trong YAML (xuống dòng bằng dòng trống, tab bằng `\t`) hợp lệ về cú pháp YAML.
- Bẫy công bằng: mọi điều cần để làm đúng đều có trong đề và bảng; nhãn học viên phải gõ đúng ("Ăn trưa", "Đi lại", "Điện thoại", "Mở đăng ký", "Kỹ năng", "An toàn") đã đặt trong dấu nháy kép “…”; số viết liền, không dấu chấm ngăn; mốc ngày cố định, không dùng ngày hiện tại; `ordered: false` đều phù hợp.
- Dữ liệu trông thật: mã phòng KD/IT/KT/NS khớp bài học; họ tên Việt đa dạng; số tiền phúc lợi và lương hợp lý; `LuongDeXuat` không vượt `LuongToiDa` ở mọi dòng.
- Mỗi đề đều có ≥ 2 unit test và ≥ 3 hidden test, đề 4 và 5 có 4 hidden test; đề Khó bắt ít nhất hai bẫy khác nhau.
- Phần bài học 2.3 nêu đúng và nhất quán: `AND` ghép trước `OR`; `BETWEEN` gồm hai đầu và hai mốc sai thứ tự không ra dòng nào; `IN ('KD, IT')` sai; `LIKE` với `%`, `_` và ví dụ `Nguy_n%`, `%án_` khớp đúng các hồ sơ nêu; bảng "thiếu ngoặc" so sánh đúng; `<>` và `NOT IN` đúng. Bài đã trả lời các câu "vì sao cần ngoặc", "vì sao không dùng AND cho hai mã", "BETWEEN có gồm đầu mút không".

## 5. Bảng tiền đề từng đề

| Đề | Kiến thức cần | Đã dạy ở | Ghi chú |
|---|---|---|---|
| 1 trong-khoang-luong | `SELECT` cột, `FROM`, `WHERE` | 2.1, 2.2 | |
| | `BETWEEN` gồm hai đầu | 2.3 (Cấu trúc mới; drawer) | Chỉ dạy trên ngày |
| | Số viết trần trong điều kiện; `BETWEEN` trên cột `decimal` | Chưa có ở 1.3 / 2.2 / 2.3 | Thiếu tiền đề (T1) |
| 2 ma-dung-mau | `LIKE`, `_` đúng một ký tự, `%` từ 0 ký tự | 2.3 (Vận dụng) | Dạy trên chữ có dấu; dùng cho mã ASCII không cần `N` |
| | `WHERE`, so chuỗi | 2.2 | |
| 3 ngoai-ba-khoan-phuc-loi | `NOT IN (…)` | 2.3 (Vận dụng, ví dụ `MaPB NOT IN`) | |
| | `BETWEEN` ngày, `yyyymmdd`, `AND` | 2.2 và 2.3 | |
| | `N'…'` cho chuỗi tiếng Việt | 2.2 | `N` trong danh sách `NOT IN` chưa có ví dụ nhưng cùng quy tắc |
| | chọn 4 cột theo thứ tự | 2.1 | |
| 4 ngoac-doi-ket-qua | Đọc `OR` và `AND`, ngoặc nhóm, `AND` ghép trước `OR` | 2.3 | Đủ để tự sửa, nhưng xem B3 |
| | `IN` thay `OR`; `BETWEEN` ngày | 2.3 | |
| | `N'Đang làm'` | 2.2 | |
| 5 khoa-hoc-quy-4 | `AND` nhiều điều kiện; ngoặc nhóm `OR` | 2.3 | `OR` chỉ minh họa trên một cột (D1) |
| | `BETWEEN` ngày | 2.3 | |
| | `LIKE '%…%'` | 2.3 (`%Thu%`) | Không trộn cùng `OR` trong bài (D1) |
| | `N'…'` cho trạng thái và nhóm | 2.2 | |

Từ khóa ngoài danh sách chương (§2.8): không phát hiện `<`, `>`, phép tính, `WITH TIES`, `YEAR()` trong `answer`, `faultySql`. `catches` dùng `>=` (đã dạy ở 2.2) và `OR`/`LIKE` thuộc danh sách.

## 6. Giới hạn

- Chỉ đọc file; không chạy `check:arcade`, SQL, npm hay browser; mọi kết quả `expected` và `catches` tính bằng tay.
- Chưa xác minh: runner có chấp nhận dấu `;` cuối và ký tự tab trong `faultySql` không; cách runner nạp `faultySql` vào khung soạn; hiển thị thực tế của đề trên site.
- Chưa xác minh: con số "15 hồ sơ thay vì 2" ở mục "Hay nhầm" số 1 của bài 2.3 (cần dữ liệu `NhanVien` thật, ngoài phạm vi được đọc). Số liệu `[24, 3, 2]` và `1` hồ sơ ở hai AnimatedFlow nhất quán với nhau, nhưng tôi không thể đối chiếu bảng gốc.
- Chưa xác minh: câu "so chữ không phân biệt hoa thường, có phân biệt dấu" (collation của database thật). Các đề không phụ thuộc điều này, theo quy ước.
- Không đọc seed, secret, `.env`; không xem animation/GIF; không kiểm tra giao diện.
