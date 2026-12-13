# Review Arcade cấp Cơ bản, chương 2-11 "Mốc thời gian HR"

Ngày review: 12/12/2026. Reviewer độc lập theo `docs/quy-uoc.md` §4.5 (Claude Sonnet, ngữ cảnh mới; công cụ không xác nhận model/effort thực tế nên không ghi là đã xác minh).
Bản nền: origin/main 9650fdc, thay đổi chưa commit, worktree `E:/Projects/SQL-Lession-wt/arcade-phan-2`.

## 1. Phạm vi và cách làm

- Ba đề: `het-han-trong-30-ngay.yaml` (order 1, Dễ), `du-ba-nam.yaml` (order 2, Vừa, đề tìm lỗi), `sinh-nhat-thang-sau.yaml` (order 3, Khó), trong `src/content/arcade/2-11/`.
- Đã đọc: `docs/quy-uoc.md` §2.8 và §4.5, `src/lib/arcade-types.ts`, bài `2-11-moc-thoi-gian-hr.mdx` (toàn bộ, kể cả hai khối `AnimatedFlow`, drawer tự kiểm tra), bài 2.10 (tiền đề trực tiếp), tra mục liên quan ở 2.2, 2.3, 2.4, 2.5, 2.8; đọc thêm `src/content/exercises/2-11-moc-thoi-gian-hr.yaml` (ba bài tập của chính bài học, để kiểm trùng đề) và phần kiểm trong `api/src/arcade-check.ts` (chỉ đọc, để biết `check:arcade` kiểm gì).
- Với mỗi đề: đọc như học viên, tự định cách làm trước khi xem `answer`; kiểm tiền đề; sau đó tính lại `expected` bằng tay từng test; với từng `catches`, tính tay xem nó qua hết unit test và trượt đúng test của nó; với đề tìm lỗi, kiểm câu lỗi trượt unit test nào và lỗi còn lại do hidden test nào bắt.
- Không chạy SQL, npm, API hay browser.

## 2. Kết luận ngắn

Không tìm thấy lỗi sai có căn cứ. Cả 3 đề cho `expected` đúng khi tính tay (kể cả các ca biên 2026-12-10, 2027-01-09, 2023-10-21, 2023-10-22, 2025-12-31); mọi `catches` qua hết unit test và trượt đúng hidden test của nó; câu lỗi của `du-ba-nam` trượt unit test 1 (người vào làm 2023-11-01) và còn một lỗi (thiếu tiêu chí phụ) lộ ra ở hidden test. Từ khóa dùng đều đã dạy tới 2.11. Còn một số điểm biên tập: ba đề bám rất sát ví dụ/bài tập của chính bài học, nhãn "Khó" của đề 3 hơi cao, một chỗ kiến thức (`DATEDIFF` với đơn vị `month`) chưa có ví dụ dẫn, và cụm "giấy phép không thời hạn" chưa chắc đúng nghiệp vụ.

## 3. Phát hiện

### Sai có căn cứ

Không có.

### Thiếu tiền đề

Không có. Mọi từ khóa/hàm cần cho lời giải đều đã dạy; xem bảng mục 5. (Chỉ có điểm "đã dạy nhưng chưa có ví dụ" ở mục dưới.)

### Đã dạy nhưng khó tìm

**D1. `DATEDIFF` với đơn vị `month` chưa có ví dụ nào.**
- Vị trí: `sinh-nhat-thang-sau.yaml`, trường `prompt` ("số ranh giới tháng đã qua tính từ ngày vào làm đến mốc") và unit test 2 (NV506 vào làm 2025-12-31, mốc 2026-12-15, mong đợi 12).
- Căn cứ: bài 2.10 chỉ nêu quy tắc chung ("đếm số lần qua ranh giới của đơn vị đã chọn") và minh họa bằng `day` (13 → 14 ra 1) và `year`; bài 2.11 chỉ dùng `day`. Đơn vị `month` có trong danh sách đơn vị của `DATEADD`, nhưng chưa có ví dụ `DATEDIFF(month, …)` nào.
- Tác động: người học suy rộng được từ quy tắc chung, nên chưa phải thiếu tiền đề. Nhưng một người mới thấy 12 cho khoảng 2025-12-31 đến 2026-12-15 (chưa tròn 12 tháng) mà chưa từng thấy ví dụ tháng thì dễ nghi ngờ đề hoặc bộ chấm; unit test 2 là chỗ duy nhất họ gặp điều này.
- Đề xuất: thêm một dòng ví dụ ở 2.10 hoặc 2.11 (vd. 2025-12-31 đến 2026-01-01 cho `DATEDIFF(month, …)` bằng 1). Không bắt buộc nếu người làm khóa học coi unit test là chỗ dạy.

### Biên tập

**B1. Đề 1 gần như là bản thay tên của câu chính bài 2.11.**
- Vị trí: `het-han-trong-30-ngay.yaml` (prompt, answer) so với tình huống chị Hạnh trong `2-11-moc-thoi-gian-hr.mdx`.
- Căn cứ: cùng cấu trúc (mốc cố định, từ mốc đến mốc cộng 30 ngày, cả hai đầu, `NgayKetThuc` có `NULL`, cùng cách xếp ngày rồi mã); khác bảng, mốc và bỏ cột số ngày còn lại. Quy ước §2.8 và gói giao nói đề không trùng câu chính.
- Tác động: với đề Dễ mở chương thì chấp nhận được, người học chỉ cần áp lại; nhưng bẫy "hai đầu" và "30 ngày khác một tháng" đã được bài giảng nêu thẳng (bảng giữ/loại và Hay nhầm ở đâu #3), nên đề hầu như không còn gì phải tự suy.
- Đề xuất: giữ nếu coi đây là đề làm quen. Nếu muốn có chút tự suy, đổi một chi tiết (vd. đề nói "trong vòng 30 ngày tới, không tính ngày hôm nay" hoặc thêm cột/điều kiện thứ hai) nhưng vẫn một nghĩa.

**B2. Đề 3 gắn nhãn Khó nhưng gần với bài tập 2-8-1 của bài học; hai hidden test bảo vệ lỗi ít có khả năng xảy ra.**
- Vị trí: `sinh-nhat-thang-sau.yaml`, `difficulty: kho`; `catches` của test 4 và test 5.
- Căn cứ: bài tập `2-8-1` trong `src/content/exercises/2-11-moc-thoi-gian-hr.yaml` và đoạn "Tìm sinh nhật tháng kế tiếp" trong bài đã dạy đúng cách làm (`MONTH` của `DATEADD(month, 1, mốc)`). Phần thêm so với bài học: mốc tháng 12 chuyển sang tháng 1 (bài đã nói "mốc tự chuyển sang năm sau") và một cột `DATEDIFF(month, …)` mà đề đã nói là đếm ranh giới. Test 4 bắt câu loại người sinh ngày 1 bằng `DAY(NgaySinh) >= 2`; `DAY` chưa được dạy nên người học khó viết ra lỗi này. Test 5 bắt mốc gắn cứng năm sinh; có khả thi nhưng với "bất kể năm sinh" ít người viết thế.
- Tác động: không sai. Nhãn Khó có thể làm người học tưởng mình bỏ sót bẫy nào đó; thực tế các lỗi người học dễ mắc (lấy tháng 12, lấy `MONTH(mốc) + 1` ra 13, dùng `DATEDIFF` sai chiều hoặc chia ngày) đều đã bị unit test 1 và 2 bắt.
- Đề xuất: cân nhắc hạ xuống Vừa hoặc thêm một yêu cầu tự suy (vd. phạm vi hồ sơ). Với hidden test, giữ cũng được; nếu sửa thì ưu tiên ca dữ liệu người học thật sự có thể trượt (vd. ngày sinh cuối tháng 1, người vào làm sau mốc cho số âm nếu đề nêu phạm vi).

**B3. Đề đã nêu gần như thẳng hàm cần dùng.**
- Vị trí: `du-ba-nam.yaml` prompt ("ngày kỷ niệm ba năm không muộn hơn mốc đó, gồm cả đúng ngày đó"); `sinh-nhat-thang-sau.yaml` prompt ("số ranh giới tháng").
- Căn cứ: quy ước §2.8: đề nêu nhu cầu nghiệp vụ, không đọc thẳng điều kiện. Hai cụm trên đọc gần như điều kiện (`DATEADD(year, 3, …) <=` mốc, `DATEDIFF(month, …)`).
- Tác động: nhẹ, và hai cụm này cần thiết để đề chỉ có một nghĩa ("đủ ba năm" mơ hồ nếu bỏ; "số tháng" mơ hồ giữa đếm ranh giới và tháng tròn). Bài đề tìm lỗi còn được tính là bài luyện sửa, nên lộ hướng là hợp lý. Chỉ ghi để người làm khóa học quyết định.
- Đề xuất: giữ nguyên; nếu muốn chặt hơn, đề 3 có thể nói rõ mục đích nghiệp vụ của cột (xem B4) thay vì dùng chữ "ranh giới".

**B4. Cột "Số tháng" ở đề 3 không có lý do nghiệp vụ.**
- Vị trí: `sinh-nhat-thang-sau.yaml`, `prompt` và `columns`.
- Căn cứ: danh sách quà sinh nhật tháng sau không cần số tháng thâm niên; lời đề không nói để làm gì, lại bảo đếm ranh giới (nên 2025-12-31 đến 2026-12-15 ra 12 dù chưa đủ 12 tháng). Người hỏi "để làm gì" sẽ không có câu trả lời.
- Đề xuất: thêm một vế mục đích (vd. "để phòng nhân sự ghi cạnh tên người nhận") hoặc nói rõ đây là số ranh giới tháng theo cách đếm của SQL Server, không phải tháng tròn.

**B5. "Giấy phép không thời hạn" có thể không khớp nghiệp vụ.**
- Vị trí: `het-han-trong-30-ngay.yaml` prompt ("Giấy phép không thời hạn có ngày hết hạn chưa có giá trị (NULL)").
- Căn cứ: các dòng dữ liệu cho thấy giấy phép lao động luôn có hạn 2 năm; theo hiểu biết của tôi giấy phép lao động cho người nước ngoài tại Việt Nam có thời hạn tối đa 2 năm, nên "không thời hạn" khó xảy ra. Chưa xác minh bằng nguồn pháp lý (giới hạn không dùng web).
- Tác động: người có kinh nghiệm HR có thể thấy lạ, dù không ảnh hưởng kết quả. Ngoài ra "(NULL)" ghi sẵn trong đề là chú thích dữ liệu, không phải điều kiện, nên chấp nhận được.
- Đề xuất: đổi thành "giấy phép chưa ghi ngày hết hạn" hoặc đổi loại giấy tờ có thể không thời hạn.

**B6. Hidden test 5 của đề 1 gộp hai bẫy vào một catch.**
- Vị trí: `het-han-trong-30-ngay.yaml`, `catches` test 5 (`>` và `<` cùng lúc).
- Căn cứ: quy ước nói mỗi hidden test bắt một lỗi cụ thể. Dữ liệu có đủ cả hai biên (2026-12-10 và 2027-01-09), nên người học sửa một đầu vẫn trượt và chỉ thấy "trượt" mà không biết còn đầu nào.
- Tác động: nhẹ; chính là bẫy "hai đầu khoảng" của chương. Tách làm hai test sẽ cho phản hồi chính xác hơn nhưng bộ đề có 4 hidden, đủ yêu cầu tối thiểu.
- Đề xuất: giữ hoặc tách nếu muốn.

**B7. Một số catch dựa vào thứ tự dòng khi không có `ORDER BY` hoặc khi hòa.**
- Vị trí: `het-han-trong-30-ngay.yaml` test 6; `du-ba-nam.yaml` test 5; `sinh-nhat-thang-sau.yaml` test 3.
- Căn cứ: SQL Server không bảo đảm thứ tự khi không có tiêu chí phụ hoặc `ORDER BY`. Đã chèn dòng theo thứ tự ngược (GP-152 trước GP-151, NV432 trước NV431, NV512 trước NV511) và bảng của runner là heap không khóa chính (`api/src/arcade-sql.ts` tạo `CREATE TABLE` theo khai báo), nên rất có thể trả theo thứ tự chèn và trượt đúng. Tôi không chạy được `check:arcade` nên chưa xác minh.
- Tác động: nếu một lần chạy cho thứ tự khác, catch sẽ "không bắt được". `check:arcade` sẽ báo; chỉ cần ghi nhận rủi ro.
- Đề xuất: giữ cách chèn ngược hiện có, xem kết quả `check:arcade -- 2-11` làm bằng chứng.

## 4. Phần giữ được

- Số liệu và `expected` đã tính lại tay đều khớp: đề 1 test 1 đến 6; đề 2 test 1 đến 6 (kể cả năm nhuận: 2023-10-22 cộng 1095 ngày ra 2026-10-21 nhưng cộng 3 năm ra 2026-10-22); đề 3 test 1 đến 5 (`DATEDIFF(month)` 33, 6, 12, 79, 53, 71, 11, 10).
- Chọn bẫy đúng chủ đề: biên hai đầu, 30 ngày khác một tháng, `DATEDIFF(year)` đếm ranh giới, `DATEDIFF(month)` đếm ranh giới, tháng 12 sang tháng 1, người sinh tháng 12 bị loại. Dữ liệu biên được đặt ở hidden test, unit test chỉ có ca dễ.
- Đề tìm lỗi `du-ba-nam` làm đúng quy ước: câu lỗi hiện dưới đề, đề chỉ nêu triệu chứng (một người cụ thể bị đưa vào nhầm), không chỉ chỗ sai; lỗi thứ nhất (`DATEDIFF(year)`) lộ ở unit test 1; lỗi thứ hai (thiếu tiêu chí phụ) lộ ở hidden test 5, còn đề đã nói rõ yêu cầu xếp.
- Mỗi đề tự đủ thông tin: tên bảng, cột, kiểu, thứ tự cột, thứ tự dòng (`ordered: true` kèm tiêu chí phụ), mốc cố định, không dùng `GETDATE()`. Mỗi `catches` đều nêu một câu có thật có thể gặp. Tên bảng/cột, mã và ngày trông như dữ liệu nhân sự thật; giấy phép đều cách nhau đúng 2 năm giữa ngày cấp và hết hạn, ngày sinh và ngày vào làm hợp lý.
- Bài học 2.11: các ví dụ số (10, 23, 24 ngày; `2026-10-31` cộng một tháng ra `2026-11-30`; mốc đủ hai năm của HD2024-008; giải thích UTC chậm hơn giờ Việt Nam 7 giờ) đúng. Bài trả lời được "vì sao dùng mốc cố định", "vì sao `<=` hay `<`", "vì sao `DATEADD` mà không `DATEDIFF(year)`" (phần cuối ở 2.10).

## 5. Bảng tiền đề từng đề

| Đề | Kiến thức cần | Đã dạy ở |
|---|---|---|
| het-han-trong-30-ngay | Chọn cột, lọc `WHERE`, ngày dạng `yyyymmdd` so với cột `date` | 2.1, 2.2 (chuyển kiểu ngầm) |
| | `>=`, `<=`, nối bằng `AND` | 2.2, 2.3 |
| | `DATEADD(day, 30, …)`, `CAST('…' AS date)` | 2.10, 2.8 |
| | `NULL` không qua so sánh | 2.5; nhắc lại ở 2.11 |
| | `ORDER BY` hai khóa | 2.4 |
| du-ba-nam | Đọc, sửa câu lệnh có sẵn | 2.1 đến 2.4 (cú pháp) |
| | `DATEDIFF(year, …)` đếm ranh giới, vì sao không dùng để kiểm đủ năm | 2.10 (đoạn "Đếm ranh giới", Hay nhầm #3) |
| | `DATEADD(year, 3, …)` rồi so `<=` mốc | 2.10; 2.11 (mục "Kiểm đã đủ năm làm việc") |
| | `ORDER BY` kèm tiêu chí phụ | 2.4 |
| sinh-nhat-thang-sau | `MONTH(ngày)` và so `=` bỏ qua năm | 2.10 (vận dụng "Lấy số tháng"); 2.11 (sinh nhật tháng kế tiếp) |
| | `DATEADD(month, 1, mốc)`, tháng 12 sang tháng 1 | 2.10 (đơn vị `month`); 2.11 ("mốc tự chuyển sang năm sau") |
| | `DATEDIFF(month, …)` đếm ranh giới tháng | Quy tắc chung ở 2.10; chưa có ví dụ `month` (xem D1) |
| | Bí danh có dấu cách `AS [Số tháng]` | 2.1, 2.4 |
| | `ORDER BY` | 2.4 |

Không có chỗ nào phải dùng kiến thức chưa dạy tới 2.11. Các `catches` có dùng `DAY()` (đề 3 test 4) chỉ là câu sai để thử bộ chấm, người học không phải viết.

## 6. Giới hạn

- Chỉ đọc file. Không chạy SQL, `check:arcade`, `npm test`, API hay browser; vì vậy chưa xác minh bằng máy rằng mọi `catches` và câu lỗi cho kết quả như tính tay (đặc biệt thứ tự dòng khi hòa, xem B7), cũng như số liệu `55` hợp đồng, bộ đếm `[20,13,3]` và các dòng trích của hai hình `AnimatedFlow` trong bài (cần dữ liệu thật, không đọc seed).
- Tính tay ngày tháng bằng lịch Gregorian, đã soát chéo năm nhuận 2024.
- Nhận xét về nghiệp vụ giấy phép lao động (B5) dựa trên hiểu biết chung, chưa tra nguồn.
- Không đánh giá giao diện, hoạt ảnh, drawer hay hành vi runner.
