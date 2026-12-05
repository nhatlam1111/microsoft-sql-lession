# Review chương Arcade Trung cấp 3-1 (6 bài)

Phạm vi: chỉ đọc source tại commit f22e931; không chạy SQL, `npm test` hay `check:arcade`. Cách làm: với mỗi đề, đọc title, prompt, columns, bảng, unit test như học viên, tự viết cách làm, rồi mới so với `answer`, hidden test và `catches`. Mọi `expected` của 6 bài (cả unit và hidden) đã được tính lại bằng tay từ dữ liệu vào và khớp. Mọi câu `catches` đã đối chiếu: đều qua hết unit test và trượt đúng hidden test gắn với nó.

## Kết luận ngắn

Không có lỗi sai có căn cứ về đề, dữ liệu hay đáp án. Cả 6 đề là yêu cầu công việc có thật, đủ dữ kiện (cột, thứ tự cột, phạm vi dòng, mốc ngày, cách hiểu ô trống), không gợi ý cách làm. Có 3 điểm tiền đề cần người làm khóa học cân nhắc (mục 1-3) và 4 điểm biên tập mức thấp (mục 4-7).

## Phát hiện

1. **Thiếu tiền đề nhẹ / đã dạy ngầm** — `tien-do-tuyen-ke-toan.yaml`, `answer` (đề: "số ngày chờ phỏng vấn ít nhất và nhiều nhất, tính từ ngày nộp đến ngày phỏng vấn").
   - Cách làm duy nhất không dùng nội dung chưa học là `MIN`/`MAX` bọc quanh `DATEDIFF(day, NgayNop, NgayPhongVan)`.
   - Bài 3.1 chỉ cho thấy hàm tổng hợp bọc cột trần hoặc `CASE`. Không bài nào nói một hàm ngày nằm trong ngoặc của `MIN`/`MAX` được.
   - Bài 2.8 cũng không nói `DATEDIFF` với ô `NULL` trả `NULL`, rồi `MIN`/`MAX` bỏ qua `NULL`.
   - Tác động: học viên có thể kẹt, hoặc thêm `WHERE NgayPhongVan IS NOT NULL`. Cách này làm sai "số hồ sơ" và trượt unit test 1 (hồ sơ `UV26-1002` mất), nên học viên được báo ngay. Lối ra suy được từ bài đã học là `MIN(CASE WHEN NgayPhongVan IS NOT NULL THEN DATEDIFF(...) END)`.
   - Đề xuất: giữ, coi đây là phần thách đố của bài Khó, vì suy được từ "`CASE` trong hàm tổng hợp" cộng "hàm tổng hợp bỏ `NULL`" (đều ở 3.1). Nếu muốn chặt hơn, người làm khóa học cân nhắc thêm một câu nói rõ điều này vào bài học, không sửa đề.

2. **Đã dạy nhưng khó tìm** — `quyet-toan-cong-tac-q3.yaml`, `answer` (đề: "số chuyến có thực chi vượt số đã tạm ứng"; "chưa chuyến nào quyết toán thì ghi 0").
   - So sánh chặt giữa hai cột (`TamUng < ThucChi` hoặc `ThucChi > TamUng`): `<` được dạy ở 2.8 và 3.1 chỉ với mốc ngày; `>` chỉ xuất hiện một câu ở 2.8 "Vận dụng". Chưa bài nào so hai cột với nhau. Excel `=B2>A2` giúp người học suy ra được.
   - `COALESCE` quanh `SUM`: 2.5 chỉ dạy `COALESCE` cho nhãn chữ trong `SELECT`; 3.1 không nhắc. Đường chắc chắn đã dạy là `SUM(CASE WHEN ThucChi IS NOT NULL THEN ThucChi ELSE 0 END)`, và đường này qua hết hidden test.
   - Tác động: thấp, có đường đi hợp lệ trong tiền đề. Đề xuất: giữ nguyên.

3. **Đã dạy nhưng phải ghép** — `bao-hiem-con-hieu-luc.yaml`, `answer` (đề: "ngày hết hạn để trống hoặc từ 01/11/2026 trở về sau").
   - Không bài nào có ví dụ `IS NULL OR <so sánh>` trong ngoặc. 2.3 dạy ngoặc nhóm `OR` (kèm hậu quả khi thiếu ngoặc); 2.5 dạy `IS NULL`. Học viên phải ghép hai bài.
   - Việc ghép này là đúng yêu cầu "phối ít nhất ba kiến thức" của bài Khó. Đề đã tự nói điều kiện bằng lời nên công bằng. Đề xuất: giữ.

4. **Biên tập (thấp)** — `kiem-ke-laptop.yaml` ("Không có laptop nào đang cấp thì tổng nguyên giá ghi 0") và `bao-hiem-con-hieu-luc.yaml` ("Không có đăng ký gói “Gia đình” nào thì tổng phí của gói này ghi 0").
   - Đọc đúng chữ, câu này gồm cả trường hợp `WHERE` loại hết dòng. Khi đó `SUM(CASE … ELSE 0 END)` trong `answer` trả `NULL` (chính 3.1 "Vận dụng" nói vậy), không phải `0`.
   - Không hidden test nào có phạm vi rỗng nên không bài nào bị chấm sai. `quyet-toan` không bị lỗi này vì `answer` dùng `COALESCE(SUM(...), 0)`.
   - Đề xuất: sửa chữ thành "trong các … đã chọn không có … thì ghi 0", hoặc thêm hidden test phạm vi rỗng và đổi `answer` sang `COALESCE`. Hướng thứ hai làm bài khó hơn một nấc.

5. **Biên tập (thấp)** — `kiem-ke-laptop.yaml`, prompt ("MaNVGiu để trống nghĩa là tài sản đang nằm trong kho").
   - Bài 2.5 dạy `NULL` khác `''`, nên người học kỹ có thể hỏi "để trống" là `NULL` hay `''` ở cột `varchar`. Câu trả lời có trong khai báo `MaNVGiu varchar(10) NULL` và unit test 1 hiển thị `NULL`; không hidden test nào dùng `''`.
   - Đề xuất: viết "để trống (`NULL`)" nếu muốn khỏi phải suy ra. Cột `KetQua nvarchar(20) NULL` ở `tien-do` có cùng chữ "để trống" nhưng `answer` không phụ thuộc vào phân biệt này.

6. **Biên tập (thấp, về giá trị hidden test)** — `phieu-danh-gia-lop.yaml` test 5, `kiem-ke-laptop.yaml` test 4, `tien-do-tuyen-ke-toan.yaml` test 5 (cùng kiểu `catches`: `LIKE '…%'` thay `=`).
   - Cả ba đề đều nói mã/loại là giá trị cụ thể ("lớp có mã EXCEL-2610", "loại … là “Laptop”", "vị trí có mã KT-TONGHOP"). Ít người học tới 3.1 chọn `LIKE` có `%` cho một phép bằng, nên ba test này ít khả năng bắt ai.
   - `phieu-danh-gia-lop.yaml` test 4 (`AVG(COALESCE(Diem, 0))`) bắt lỗi mà đề đã cấm bằng chữ ("chỉ tính trên các phiếu có chấm điểm"). Mức bắt cũng thấp.
   - Không sai, chỉ chưa dùng hết lượt hidden. Đề xuất: giữ một test kiểu này; đổi các test còn lại sang bẫy chính của chương mà chưa có test riêng, như phạm vi rỗng hoặc toàn bộ `Diem` là `NULL` (`AVG`, `MIN`, `MAX` ra `NULL`). Hoặc giữ nguyên, vì không có hạn ngạch.
   - Cùng nhóm: `bao-hiem` test 5 gộp hai bẫy (`NgayHetHan` là `NULL` và `NgayHetHan` đúng 01/11/2026 phải được tính) nhưng `catches` chỉ ghi bẫy `NULL`. Người học trượt khó biết trượt vì bẫy nào. Có thể tách thành hai test hoặc ghi chú thêm.

7. **Biên tập (rất thấp)** — `phieu-danh-gia-lop.yaml`, prompt ("lấy hai chữ số sau dấu thập phân").
   - Đề không nói làm tròn hay cắt. Không dữ liệu nào phân biệt hai cách (chữ số thứ ba là 0, 3 hoặc 5 ở 8.75 chính xác), và học viên chỉ có `CAST … AS decimal(10,2)` để dùng. Không ảnh hưởng chấm.

## Giữ được

- Mỗi đề mở bằng ai cần gì để làm gì; mã, ngày, số tiền hợp lý; các tình huống (đối chiếu sổ quỹ, kiểm kê tài sản, quyết toán công tác phí, tiến độ tuyển dụng, phí bảo hiểm) đều là việc văn phòng có thật.
- Đề nói rõ phạm vi và quy ước then chốt. Ví dụ `tien-do`: unit test 2 có hồ sơ nộp 28/09 phỏng vấn tháng 10, chứng tỏ "hồ sơ nộp trong tháng 10" lọc theo `NgayNop`. Unit test 1 cho `7` ngày từ 02/10 đến 09/10, chứng tỏ không cộng thêm ngày đầu hay ngày cuối.
- Unit test chủ ý để những cặp dễ nhầm trùng giá trị, để hidden test tách ra, đúng §2.8: `kiem-ke` (đang cấp và trong kho bằng nhau ở test 1-2), `quyet-toan` (đã quyết toán và chưa quyết toán bằng nhau ở test 1-2), `tien-do` (có kết quả và đã phỏng vấn trùng nhau).
- Bài Khó có đủ nhiều bẫy khác nhau: `bao-hiem` (thiếu ngoặc `OR`, biên `NgayHieuLuc`, `NgayHetHan` là `NULL`, `SUM(CASE)` thiếu `ELSE 0`); `quyet-toan` (hai biên ngày, `<` với `<=`, `SUM` ra `NULL`, đếm `ThucChi` thay vì đếm `NULL`); `tien-do` (“Không đạt”, đếm `KetQua` thay vì `NgayPhongVan`, biên cuối tháng, mã lặp tiền tố).
- `catches` của `tam-ung` test 6 (`MONTH(NgayChi) = 9` bỏ qua năm) là lỗi có khả năng thật: bài 2.8 vừa dạy `MONTH`. Đề đã ghi năm 2026 nên công bằng.
- Không dùng từ khóa cấm hay chưa dạy (`DISTINCT`, `JOIN`, `EXISTS`, `ROUND`, `OVER`, `GROUP BY`, `HAVING`, subquery). Số viết liền không dấu chấm. Chuỗi tiếng Việt có `N` (`N'Đạt'`, `N'Gia đình'`, `N'Laptop'`). Ngày trong YAML có nháy. Kiểu cột chỉ `varchar`, `nvarchar`, `date`, `decimal`. Mỗi đề một bảng. Mỗi đề đủ 2 unit và từ 3 hidden test, mọi hidden đều có `catches`. Không `GETDATE()`.
- `tam-ung` đúng nhãn Dễ: một yêu cầu thẳng. Việc unit test 1-2 chỉ có dòng trong tháng (nên bỏ `WHERE` vẫn qua) là chủ ý và đề đã nói phạm vi rõ.
- `quyet-toan` là bài Khó yếu nhất về "tự suy ra", vì đề nói sẵn gần hết (trạng thái, phạm vi, tổng cần ghi 0). Độ khó đến từ số chỉ tiêu và số bẫy, khớp "hướng bài Khó" của dòng 3-1 trong spec 6.2, nên không coi là lỗi.

## Bảng tiền đề từng đề

| Đề | Cần biết | Dạy ở |
|---|---|---|
| tam-ung-thang-9 (Dễ) | `WHERE` lọc ngày `>=` mốc đầu và `<` mốc đầu tháng sau; mốc `yyyymmdd`; `AND`; `COUNT(*)`, `SUM` một dòng | 2.2 "Lọc từ một ngày"; 2.3 "Áp dụng điều kiện chung bằng AND"; 3.1 "Chọn phạm vi chung bằng WHERE", "Đếm đơn hay đếm giá trị", "Chọn cột cần tính" |
| phieu-danh-gia-lop (Vừa) | `WHERE` bằng mã chữ; `COUNT(cột)` bỏ `NULL`; `AVG` bỏ `NULL` khỏi mẫu số; `CAST(AVG(...) AS decimal(10,2))`; `MIN`, `MAX` | 2.2 "Đọc `MaPB = 'KD'`"; 2.5 khái niệm `NULL`; 3.1 "Đếm đơn hay đếm giá trị", "Chọn cột cần tính", "Làm tròn sau khi tính bình quân" |
| kiem-ke-laptop (Vừa) | `WHERE` bằng `N'…'`; `IS NULL`, `IS NOT NULL`; `COUNT(cột)`; `COUNT(CASE … THEN 1 END)`; `SUM(CASE … ELSE 0 END)` | 2.2 "Lọc theo trạng thái"; 2.5; 2.9; 3.1 "Đếm riêng đơn bàn giao", "Cộng số ngày bàn giao", "Vận dụng" (hai đoạn về phạm vi rỗng) |
| quyet-toan-cong-tac-q3 (Khó) | Khoảng ngày `>=`/`<`; `COUNT(CASE WHEN … IS NULL …)`; `SUM` bỏ `NULL`; ghi 0 khi không có giá trị (`COALESCE` hoặc `CASE … ELSE 0`); so sánh hai cột | 2.2; 3.1; 2.5 (`COALESCE`, chỉ ví dụ nhãn chữ); 3.1 `ELSE 0`; so sánh hai cột chưa có ví dụ (xem mục 2) |
| tien-do-tuyen-ke-toan (Khó) | Khoảng ngày; `=` với `N'Đạt'`; `COUNT(NgayPhongVan)`; `COUNT(CASE WHEN KetQua = N'Đạt' …)`; `MIN`/`MAX` của `DATEDIFF(day, …)` | 2.2; 2.5; 2.8 "Tính số ngày còn lại"; 3.1; `MIN`/`MAX` bọc `DATEDIFF` và `DATEDIFF` với `NULL` chưa nói rõ (xem mục 1) |
| bao-hiem-con-hieu-luc (Khó) | `<=`, `>=` trên cột ngày; `AND` kèm ngoặc nhóm `OR`; `IS NULL`; `COUNT`, `SUM`, `AVG`, `CAST`; `COUNT(CASE …)`, `SUM(CASE … ELSE 0)` | 2.8 "Chọn ngày ở biên"; 2.3 "Chọn một trong hai mã bằng OR", "Áp dụng điều kiện chung bằng AND"; 2.5; 3.1; ghép `IS NULL OR …` chưa có ví dụ (xem mục 3) |

## Chưa xác minh

- Chưa chạy SQL nên chưa xác nhận kiểu trả về thật của `AVG` trên `decimal(3,1)` và `decimal(10,0)`. Các `expected` như `8.75`, `625000.00`, `833333.33` đúng nếu `AVG` giữ ít nhất 2 chữ số lẻ trước khi `CAST`. Bài 3.1 ghi `1.78` từ `decimal(4,1)` nên hợp lý, nhưng nên đối chiếu với kết quả `check:arcade -- 3-1`.
- Về bộ chấm, chỉ đọc `src/lib/grade.ts`: số so theo dạng chuẩn hóa (bỏ số 0 cuối phần lẻ), nên `8.750000` khớp `8.75` còn `8.333333` không khớp `8.33`. Chưa kiểm hết các nhánh của bộ chấm.
- Chưa kiểm "không trùng 18 bài tập của bài 3.1–3.5" vì phạm vi review không gồm các bài tập đó; chỉ thấy không có đề nào trùng tình huống đơn nghỉ, hợp đồng hay kỳ lương trong bài 3.1.
- Chưa xem bản build; không xác nhận cách trang hiển thị `tables`, unit test hoặc `NULL`. Chỉ xác nhận trong source `ArcadeTable.tsx` rằng ô `NULL` hiện chữ `NULL`.
- Chưa xác nhận `npm test` chặn từ khóa cấm hay việc YAML qua schema; chỉ đọc bằng mắt.
