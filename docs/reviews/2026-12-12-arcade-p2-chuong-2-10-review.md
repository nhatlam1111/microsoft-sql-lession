# Review độc lập: Arcade cấp Cơ bản, chương 2-10 "Hàm ngày tháng"

Ngày: 2026-12-12. Cấu hình: Claude Sonnet, effort high, ngữ cảnh mới (công cụ không xác nhận model thực tế nên không khẳng định thêm). Worktree `E:/Projects/SQL-Lession-wt/arcade-phan-2`, bản nền origin/main 9650fdc, thay đổi chưa commit.

## 1. Phạm vi và cách làm

- Đã đọc: `src/content/arcade/2-10/` (4 file: `so-ngay-giua-hai-moc`, `hai-thang-thu-viec`, `cuoi-thang-luong`, `sua-loc-thang-11`), bài `src/content/lessons/2-10-ham-ngay.mdx` (toàn bộ, kể cả khối AnimatedFlow, Mistakes, Memo, drawer tự kiểm tra), `src/content/exercises/2-10-ham-ngay.yaml` (để đối chiếu trùng lặp), `docs/quy-uoc.md` §2.8 và §4.5, `src/lib/arcade-types.ts`. Tra thêm đúng mục ở 2.2, 2.3, 2.4, 2.5 và tìm đối chứng ở 2.11.
- Mỗi đề: đọc như học viên (title, prompt, faultySql, bảng, unit test), tự nghĩ cách làm trước, rồi mới so `answer`. Tự tính lại từng `expected` bằng tay, đặt từng `catches` qua từng unit test rồi qua hidden test của nó.
- Không chạy SQL, `check:arcade`, npm hay trình duyệt (đúng giới hạn gói giao). Mọi kết luận về hành vi hàm dựa trên lời bài học, tính tay và hiểu biết về SQL Server, không phải trên lần chạy thật.

## 2. Kết luận ngắn

Dữ liệu và chấm điểm của cả 4 đề đúng: toàn bộ `expected` tính tay khớp; mọi `catches` qua hết unit test và trượt đúng hidden test của nó (kiểm bằng tay, trừ một điểm phụ thuộc thứ tự dòng hòa, xem F3). Cấu trúc chương đạt quy ước: 4 đề (1 Dễ, 2 Vừa, 1 Khó), mỗi đề 2 unit test và 3 hidden test, đúng một đề tìm lỗi, mở bằng đề Dễ.

Hai điểm đáng xử lý trước khi chốt:
- **F1 (Sai có căn cứ, vi phạm tiêu chí "không trùng câu chính/bài tập")**: đề 4 `sua-loc-thang-11` gần như là câu chính của bài + bài tập 3 của bài, và câu lỗi cùng lời mô tả triệu chứng chính là mục "Hay nhầm" số 1.
- **F2 (Thiếu tiền đề)**: đề 2 `hai-thang-thu-viec` cần biết `DATEADD(month, …)` tự lùi về ngày cuối tháng khi tháng đích thiếu ngày. Điều này chỉ được dạy ở bài 2.11, chưa có ở 2.10, và unit test hiện không có ca nào để học viên tự thấy.

## 3. Phát hiện

### Sai có căn cứ

**F1. Đề 4 trùng câu chính, bài tập 3 và mục "Hay nhầm" số 1 của bài 2.10**
- Vị trí: `src/content/arcade/2-10/sua-loc-thang-11.yaml` (`prompt`, `faultySql`, `answer`); đối chiếu `2-10-ham-ngay.mdx` (đoạn `<Sql>` câu chính, mục "Hay nhầm" 1 và 2) và `src/content/exercises/2-10-ham-ngay.yaml` (`hrm-2-10-3`).
- Bằng chứng:
  - Câu chính của bài: bảng `HopDong`, cột `MaHD, NgayKetThuc`, lọc tháng 11/2026 bằng hai mốc `>=` / `<`, `ORDER BY NgayKetThuc ASC, MaHD ASC`. Đề 4 có cùng bảng, cùng cột, cùng tháng, cùng cách xếp; chỉ bỏ danh sách `IN` và cho viết mốc dạng `'20261101'`.
  - Bài tập `hrm-2-10-3` (tháng 10/2026, `HopDong`, lọc hai mốc, xếp ngày rồi mã) là cùng khuôn.
  - `faultySql` ("WHERE MONTH(NgayKetThuc) = 11") là đúng mục "Hay nhầm" 1: "Lọc `MONTH(NgayKetThuc) = 11` khi cần riêng tháng 11/2026 ... giữ cả hợp đồng kết thúc vào tháng 11 của các năm khác". Triệu chứng trong đề ("đưa vào cả hợp đồng hết hạn tháng 11 của năm khác") gần như chép lại câu đó. Hidden test 4 (`<=` đầu tháng sau) trùng mục "Hay nhầm" 2.
- Tác động: học viên chỉ cần chép khuôn từ bài rồi thay mốc; không phải suy luận gì mới. Đề không kiểm được việc hiểu, chỉ kiểm việc tìm lại đoạn đã đọc. Nhãn "Khó" không khớp với tải suy luận thực tế. Trái quyết định đã duyệt "đề không trùng câu chính hoặc bài tập trong bài học".
- Đề xuất: đổi bối cảnh và yêu cầu để không còn là cùng một truy vấn. Ví dụ đổi bảng và ý nghĩa nghiệp vụ (khác `HopDong`/tháng 11), hoặc đổi lỗi của câu lỗi sang kiểu mà bài chưa gọi tên (ví dụ mốc trên viết sai nhưng không phải `MONTH`), và để triệu chứng chỉ nêu điều người nhận thấy (có dòng không thuộc kỳ, thứ tự lộn) thay vì nêu luôn nguyên nhân "năm khác". Nếu giữ đề này thì nên hạ nhãn độ khó hoặc chấp nhận nó là đề "ôn lại" có chủ đích và ghi rõ.

### Thiếu tiền đề

**F2. Đề 2 dựa vào hành vi "lùi về ngày cuối tháng" của `DATEADD(month, …)` mà bài 2.10 chưa dạy**
- Vị trí: `src/content/arcade/2-10/hai-thang-thu-viec.yaml` (`prompt`, unit test 1 và 2, hidden test 5).
- Câu gốc: "nếu tháng đó không có ngày tương ứng thì ghi ngày cuối tháng, như bắt đầu 31/07/2026 thì ghi 30/09/2026".
- Bằng chứng: bài 2.10 chỉ nói `DATEADD` nhận đơn vị `day`, `month` hoặc `year`, và chỉ ví dụ `day` và `year`. Không có ví dụ `month`, không nói gì về tháng đích thiếu ngày. Hành vi này được dạy ở `2-11-moc-thoi-gian-hr.mdx` dòng 187 ("Nếu tháng đích thiếu ngày tương ứng, hàm lấy ngày cuối tháng đó"). Cả bốn dòng unit test (10/03, 01/05, 15/06, 20/09) không có ca cuối tháng, nên học viên không thể tự thấy hàm xử lý ca này đúng.
- Tác động: người học chỉ có đến 2.10 đọc đề thấy một quy tắc phụ ("lùi về ngày cuối tháng") và không có cơ sở để biết nó đã nằm sẵn trong `DATEADD`. Họ có thể nghi ngờ và đi tìm cách dựng ngày cuối tháng bằng `EOMONTH` ghép nhiều bước, hoặc đoán mò. Hidden test 5 (ca 31/12 sang 28/02) chỉ hiện đạt/trượt nên không giúp học. Đề thành đề "đoán hàm có tự xử lý không", trái tinh thần "giải được chỉ từ đề và kiến thức đã dạy".
- Đề xuất (chọn một):
  1. Thêm vào 2.10, ở đoạn giới thiệu `DATEADD`, một câu có ví dụ `month` và ca tháng đích ngắn hơn (ví dụ cộng một tháng vào cuối tháng 8 ra cuối tháng 9). Cách này cũng giữ quy ước "bài học dạy trước, đề hỏi sau".
  2. Hoặc thêm một unit test hiển thị có ca cuối tháng (ví dụ ngày bắt đầu 31/07 cho 30/09) để học viên tự quan sát; khi đó hidden test 5 nên được đổi sang ca khác (ví dụ năm sau, hoặc ngày 29/30/31 vào tháng 2) để vẫn có ca ẩn.
  3. Hoặc chuyển đề này sang chương 2-11 nơi hành vi đó đã được dạy.

### Đã dạy nhưng khó tìm

Không có.

### Biên tập

**F3. Catch của đề 4 (hidden test 3) phụ thuộc thứ tự trả về của dòng hòa, chưa xác minh được**
- Vị trí: `sua-loc-thang-11.yaml`, hidden test 3.
- Câu lỗi bị bắt là bản đúng phạm vi nhưng `ORDER BY NgayKetThuc` không có tiêu chí phụ. Hai dòng hòa ngày (`HD2026-072` nhập trước `HD2026-071`) được đặt để thứ tự nhập sai so với `expected`. Nhưng SQL Server không bảo đảm thứ tự các dòng cùng giá trị khi không có tiêu chí phụ. Test này trượt hay không phụ thuộc cách engine sắp thực tế, không chạy ở lượt này.
- Tác động: nếu một lần chạy khác trả hai dòng hòa theo mã tăng dần thì câu thiếu tiêu chí phụ lại qua hidden test 3, và lỗi được thiết kế để bắt sẽ lọt.
- Đề xuất: nếu `check:arcade` đã chạy xác nhận câu catch trượt ổn định thì giữ; ngược lại, thêm nhiều hơn hai dòng hòa hoặc đặt dữ liệu theo thứ tự ngược mã ở nhiều cặp để tăng độ tin cậy. Báo là chưa xác minh trong phạm vi lượt này.

**F4. Hai `catches` của đề 2 là bộ lọc `WHERE` thêm vào mà đề không yêu cầu**
- Vị trí: `hai-thang-thu-viec.yaml`, hidden test 4 (`WHERE MONTH(NgayBatDau) >= 3`) và hidden test 5 (`WHERE NgayBatDau >= '20260301' AND NgayBatDau <= '20261031'`).
- Tác động: đề viết "cho mọi dòng", nên học viên làm đúng chữ rất khó tự thêm các điều kiện đó; hai catch này chủ yếu kiểm "không tự lọc", không phải lỗi người học chương này hay mắc. Trong khi bẫy chính của chương theo bảng §2.8 ("ngày cuối tháng", "cộng ngày thay tháng") chỉ có hidden test 3 phục vụ. Ca cuối tháng (12/31 sang 02/28) có trong dữ liệu hidden test 5 nhưng không phải thứ catch nhắm tới.
- Đề xuất: không bắt buộc. Nếu muốn, thay một trong hai bằng lỗi người học có thể mắc thật (ví dụ cộng từng tháng hai lần, hoặc cộng 60 ngày) và để ca cuối tháng làm đích của catch đó.

**F5. Nhãn "Vừa" của đề 2 và đề 3 không có kiến thức chương trước kèm theo**
- Vị trí: `hai-thang-thu-viec.yaml` và `cuoi-thang-luong.yaml`, trường `difficulty: vua`.
- Mô tả: mỗi đề chỉ dùng một hàm duy nhất của chương (`DATEADD` hoặc `EOMONTH` có tham số tháng) trên mọi dòng, không `WHERE`, không `ORDER BY`. Đề 3 gần như một bước thẳng so với đề 1. Định nghĩa Vừa/Khó ở §2.8 mô tả cho cấp Trung cấp, nên đây chỉ là nhận xét về độ nhất quán nhãn, không phải vi phạm.
- Đề xuất: chấp nhận như hiện tại, hoặc để người làm khóa học cân nhắc cho một trong hai đề kèm điều kiện lọc/xếp đã dạy để tương xứng nhãn.

**F6. Câu chữ nhỏ**
- `hai-thang-thu-viec.yaml` prompt: "ngày hết thử việc là ngày sau ngày bắt đầu đúng hai tháng" có thể đọc thành "ngày sau (ngày bắt đầu cộng hai tháng)". Ví dụ 10/03 sang 10/05 trong cùng câu gỡ được nhầm lẫn nên mức thấp. Gợi ý: viết "đúng hai tháng sau ngày bắt đầu".
- `so-ngay-giua-hai-moc.yaml`: bối cảnh "Phòng mua hàng", bảng `DeXuat` nằm ngoài các mảng liệt kê ở §2.8 (nhân sự, tuyển dụng, đào tạo, tài sản, công tác phí, phúc lợi). Đề vẫn rõ nghĩa. Gợi ý: đổi sang đề xuất công tác phí hoặc mua sắm tài sản nếu muốn bám đúng danh mục.
- `so-ngay-giua-hai-moc.yaml`: "số ngày" ở đây là ngày lịch (unit test 02 và 10/09 cho 8 cho thấy điều đó, không phải ngày làm việc). Đề không nói, nhưng đáp án lộ ra qua unit test; chỉ ghi nhận.
- `sua-loc-thang-11.yaml`: đề nhắc "(NULL)" ngay trong prompt. Không sai (NULL bị loại ở cả đề lẫn câu đáp án), nhưng nó là chi tiết nhiễu: không có hidden test nào kiểm NULL, ngoài dòng NULL có trong unit test 2. Quy ước muốn tránh viết thẳng giá trị kỹ thuật như "là NULL"; ở đây dùng để định nghĩa nên chấp nhận được.

## 4. Phần giữ được

- **Đề 1 `so-ngay-giua-hai-moc` (Dễ)**: một nghĩa, cột và thứ tự cột rõ. Bẫy hai cột gần tên (`NgayTao` và `NgayNop`) công bằng vì đề nêu "ngày nộp". Hai unit test cố ý để `NgayTao` bằng `NgayNop`, hidden test 3 tách chúng ra. Hidden test 4 (trừ `DAY`) bắt đúng lỗi qua ranh giới tháng (28/09 sang 02/10 cho 4, không phải -26); hidden test 5 bắt lỗi tự lọc bỏ dòng "0 ngày" dù đề đã nói ra 0. `expected` đúng.
- **Đề 3 `cuoi-thang-luong`**: thiết kế catch tốt. Bốn dòng unit test đều rơi vào tháng 31 ngày rồi 30 ngày nên ba cách làm sai (cộng một tháng vào cuối tháng, cộng 30 ngày vào cuối tháng, cộng 31 ngày rồi lấy cuối tháng) đều qua unit test và lần lượt trượt ở tháng 2/3 (02-10), tháng 7/8 (07-15) và 31/01 (01-31). Cách giải khác hợp lệ (`EOMONTH` bọc `DATEADD(month, 1, …)`) cũng qua hết test. Bài 2.10 dạy `EOMONTH` với tham số `1` ngay đoạn đầu.
- **Đề 2**: catch `DATEADD(day, 61, …)` thiết kế sắc: với bốn ngày bắt đầu trong unit test, cộng 61 ngày trùng cộng hai tháng, chỉ lộ khi gặp 15/01 (sang 17/03 thay vì 15/03). `expected` đúng cả năm, kể cả ca 31/12 sang 28/02/2027 (không nhuận).
- **Đề 4**: câu lỗi có hai lỗi đúng như quy ước: lỗi bỏ qua năm lộ ra ở unit test 1 (dòng 2025-11-20 lọt vào); lỗi thiếu tiêu chí phụ chỉ lộ ở hidden test 3 vì đề đã nói "cùng ngày thì mã tăng dần". Ba catch có ý nghĩa: thiếu tiêu chí phụ, `<=` đầu tháng 12, và "sửa nửa chừng" chỉ thêm cận dưới (hidden test 5) là lỗi người học rất dễ mắc. Cách giải khác với `BETWEEN` hai ngày (cột `date`) vẫn đúng.
- Cấu trúc chương: đúng số đề, đúng tỷ lệ Dễ/Vừa/Khó, đề Dễ ở `order: 1`, đúng một `faultySql`, mỗi đề đủ 2 unit và 3 hidden, `resultTypes` khớp kiểu hàm trả về (`int`, `date`, `varchar`).
- Bài 2.10: kiểm đọc không thấy lỗi kiến thức. Ví dụ `DATEDIFF(year, …)` ra 2 cho 2024-11-15 đến 2026-11-14 đúng; khoảng nửa mở đúng; `EOMONTH` với `-1`, không tham số, `1` mô tả đúng. Bài đã nói tường minh `DATEDIFF(day, …)` ra 0 cho cùng ngày và âm khi đảo, đủ để đề 1 giải được.

## 5. Bảng tiền đề từng đề

| Đề | Kiến thức cần | Đã dạy ở | Ghi chú |
|---|---|---|---|
| 1 `so-ngay-giua-hai-moc` | `SELECT` cột + biểu thức, `AS` (tiêu đề không chấm) | 2.1 | Đã dạy |
| | `DATEDIFF(day, đầu, cuối)`, cùng ngày ra 0, thứ tự tham số | 2.10 (mục "Vận dụng trên cùng tình huống") | Đã dạy, có ví dụ 13 sang 14 ra 1 |
| 2 `hai-thang-thu-viec` | `DATEADD(month, 2, cột)` | 2.10 chỉ nói được dùng đơn vị `month`, ví dụ `day` và `year` | Đã dạy một phần |
| | `DATEADD(month, …)` lùi về ngày cuối tháng khi tháng đích thiếu ngày | **Chưa dạy ở 2.10**; dạy ở 2.11 (dòng 187) | **Thiếu tiền đề (F2)** |
| 3 `cuoi-thang-luong` | `EOMONTH(ngày, 1)` là ngày cuối tháng sau | 2.10 (mục "Cấu trúc mới trong bài", đoạn đầu) | Đã dạy |
| | Dùng `EOMONTH` trực tiếp trên cột `date` | 2.10 (chỉ minh họa bằng `CAST` ngày hằng) | Suy ra được, không khó |
| 4 `sua-loc-thang-11` | Lọc khoảng nửa mở `>= … AND < …`, mốc dạng `'yyyymmdd'` | 2.10 (khoảng nửa mở); 2.2 (dạng `yyyymmdd`), 2.3 (`AND`) | Đã dạy |
| | `ORDER BY NgayKetThuc ASC, MaHD ASC` có tiêu chí phụ | 2.4 | Đã dạy |
| | Ô `NULL` không qua so sánh | 2.5; nhắc lại ở 2.10 | Đã dạy |
| | Nhận ra lỗi `MONTH(...) = 11` bỏ qua năm | 2.10 (mục "Hay nhầm" 1) | Đã dạy; chính vì vậy đề trùng bài (F1) |
| | Chọn thay thế `BETWEEN` (không bắt buộc) | 2.3 | Đã dạy |

Không đề nào bắt buộc `YEAR()` (chưa dạy tới hết 2.10, đã kiểm bằng tìm kiếm trong các bài 1.x và 2.x).

## 6. Giới hạn

- Không chạy `check:arcade`, SQL, test hay trình duyệt: mọi `expected` và quan hệ qua/trượt của `catches` là tính tay; chưa xác nhận bằng engine.
- Chưa xác minh hành vi thứ tự dòng hòa của SQL Server (F3), và chưa xác minh bằng chạy thật hành vi `DATEADD(month, …)` lùi về cuối tháng (dựa vào lời bài 2.11 và hiểu biết về hàm).
- Các số trong khối AnimatedFlow của bài (55 dòng, `totals` 3/19/13/2) không có dữ liệu seed để đối chiếu, chưa xác minh.
- Không đọc seed, secret, `.env`. Không kiểm giao diện Arcade, khung soạn nạp sẵn `faultySql` hay hiển thị unit test (đọc YAML, không đọc HTML/UI).
- Chưa đọc các bài sau 2.10 ngoài việc tra 2.11 để xác định điểm dạy của một hành vi.
