# Review độc lập: Arcade cơ bản chương 2-2 "Lọc dòng" (3 đề)

Ngày: 12/12/2026. Reviewer: agent độc lập theo `docs/quy-uoc.md` §4.5, đóng vai người học chỉ biết Excel, đã học phần 1 và bài 2.1 tới 2.2.

## 1. Phạm vi và cách làm

- File: `src/content/arcade/2-2/tai-san-tang-5.yaml` (order 1, Dễ), `ket-thuc-thu-viec.yaml` (order 2, Vừa), `thuc-chi-tu-muc.yaml` (order 3, Vừa, tìm lỗi).
- Đọc: `docs/quy-uoc.md` §2.8 và §4.5; toàn bộ `src/content/lessons/2-2-where-loc-nhu-autofilter.mdx`; `src/content/exercises/2-2-where-loc-nhu-autofilter.yaml` (3 bài tập trong bài, để kiểm trùng đề); `src/lib/arcade-types.ts`, `arcade-schema.ts`, `grade.ts`, `api/src/arcade-check.ts` (để hiểu cách chấm và kiểm câu lỗi). Bài 1.3 chỉ tra mục chuyển kiểu ngầm và số.
- Mỗi đề: đọc đề, bảng, unit test như học viên, tự nghĩ lời giải trước, rồi mới đối chiếu `answer`, hidden test, `catches`. Đã tính lại bằng tay mọi `expected` từ dữ liệu vào và chạy tay từng `catches` qua unit test và hidden test.
- Không chạy SQL, npm hay check:arcade (theo giới hạn), nên kết luận về "đạt/trượt" là tính tay, không phải kết quả máy.

## 2. Kết luận ngắn

Không có lỗi sai kiến thức, không có `expected` sai, không có đề hai nghĩa đến mức học viên đọc đúng chữ mà làm khác `answer` vẫn hợp lý. Mọi `catches` đều qua hết unit test và trượt đúng hidden test của nó (đã tính tay). Đề 3 (tìm lỗi) thiết kế tốt. Vấn đề còn lại thuộc về độ khó và độ thật của bẫy: đề 2 gần như lặp bài tập 2-2-3 trong bài, và nhiều `catches` ở đề 1 và 2 mô tả lỗi mà người mới học tới 2.2 không thể mắc vì dùng từ khóa chưa dạy. Không chặn phát hành; nên sửa phần Biên tập trước khi chủ khóa học thử.

## 3. Phát hiện

### Sai có căn cứ

Không có.

### Thiếu tiền đề

Không có tiền đề bắt buộc bị thiếu. Một điểm nhẹ xếp ở mục Đã dạy nhưng khó tìm (F5).

### Đã dạy nhưng khó tìm

**F5. Số không nháy trong điều kiện `>=` chưa được minh họa ở bài 2.2 (đề 3).**
- Vị trí: `thuc-chi-tu-muc.yaml`, `answer` và `faultySql`; bài 2.2 mục "Vận dụng".
- Bài 2.2 chỉ minh họa `>=` với mốc ngày trong nháy đơn, `=` với chuỗi trong nháy đơn. Điều kiện số như `>= 2000000` (không nháy) chưa xuất hiện ở bài 2.1 hay 2.2.
- Tác động: nhỏ. Người học có thể tự suy ra từ Excel, hoặc chép dạng số không nháy ngay trong `faultySql` (`>= 200000`). Viết `'2000000'` cũng chạy nhờ chuyển kiểu ngầm của bài 1.3 và 2.2.
- Đề xuất: không cần sửa đề. Nếu muốn, thêm một câu vào mục "Vận dụng" của bài 2.2 rằng số viết liền, không nháy, như `>= 2000000`. Bài tập 2-2-1 đến 2-2-3 của bài cũng chưa có điều kiện số, nên đây là chỗ hở của bài chứ không phải của đề.

### Biên tập

**F1. Đề 2 `ket-thuc-thu-viec` gần như trùng bài tập 2-2-3 của bài và nhãn "Vừa" chưa đủ nội dung.**
- Vị trí: `ket-thuc-thu-viec.yaml`, `prompt`, `difficulty: vua`, `tests` 3 đến 5; đối chiếu `src/content/exercises/2-2-where-loc-nhu-autofilter.yaml` mục 2-2-3.
- Câu gốc: "từ 15/10/2026 trở đi, gồm cả đúng ngày đó, kể cả người chưa có kết quả đánh giá".
- Vấn đề, theo từng lớp bẫy:
  - Biên: đề tự nói "gồm cả đúng ngày đó", như bài 2-2-3 ("bao gồm cả ngày 01/10/2026"). Bài 2.2 lại không dạy `>`, nên người học không có cách nào viết sai biên; hidden test 3 (`>= '20261016'`) chỉ bắt người gõ nhầm mốc.
  - Cột gần tên: `NgayBatDau` và `NgayKetThuc` đã lộ ngay ở unit test. Lời giải đúng mốc `'20261015'` nhưng lọc `NgayBatDau` làm unit test 1 trượt (NV301 bắt đầu 20/08 nhỏ hơn 15/10 nên bị loại, trong khi `expected` giữ). Câu `catches` của hidden test 5 vì thế phải dùng mốc khác (`'20260815'`) mới qua được unit test; không người học nào gõ mốc này. Hidden test 5 không phản ánh lỗi thật.
  - `NULL` ở `KetQua`: đề nói trước "kể cả người chưa có kết quả", nên bẫy không còn ở dữ liệu. Câu `catches` dùng `IS NOT NULL` (bài 2.5), người học tới 2.2 chưa biết viết.
  - Kết quả: cả ba hidden test bắt lỗi mà người học tới bài 2.2 hầu như không mắc; về cấu trúc đề không khác bài 2-2-3 (một điều kiện `>=` trên cột ngày, lấy ba cột), chỉ khác bảng.
- Tác động: quy-uoc §2.8 yêu cầu đề không trùng bài tập trong bài và đề "có bẫy"; đề này gần như không có bẫy thật và không nâng mức so với bài tập. Nhãn Vừa (quy-uoc 2-2 ghi 1/2/0) khó biện hộ.
- Đề xuất (chọn một):
  - Thêm một cột ngày gần nghĩa vào bảng, ví dụ `NgayDuKienKetThuc` bên cạnh `NgayKetThuc` (hoặc `NgayGiaHan`). Ở unit test, hai ngày cùng nằm một phía của mốc để không lộ; hidden test mới có dòng chúng nằm hai phía. Đề đã nói "ngày kết thúc thử việc", người học phải chọn đúng cột.
  - Bỏ "gồm cả đúng ngày đó" nếu muốn giữ bẫy biên (cách nói "từ … trở đi" đã bao hàm mốc), nhưng khi đó cần chắc người học bài 2.2 đọc được `>=`; hiện bài 2.2 đã có định nghĩa `>=` là "lớn hơn hoặc bằng" nên hợp lý.
  - Nếu giữ nguyên, nên hạ `difficulty` xuống `de`; khi đó chương có hai bài Dễ, trái "đúng một bài Dễ", nên không khuyến nghị.

**F2. Một số `catches` ở đề 1 và đề 2 dùng từ khóa chưa dạy tới 2.2, nên mô tả lỗi người học không thể mắc.**
- Vị trí: `tai-san-tang-5.yaml` tests 4 (`LIKE N'Tầng 5%'`) và 5 (`OR`); `ket-thuc-thu-viec.yaml` test 4 (`IS NOT NULL`).
- Bài 2.2 nói rõ kết hợp điều kiện học ở 2.3, `NULL` ở 2.5; `LIKE` thuộc 2.3. Quy-uoc §2.8 dòng "Ưu tiên lỗi người học chương đó có thể mắc".
- Tác động: đề 1 thực chất chỉ có một bẫy thật (nhầm `NoiDatTruoc` với `NoiDatHienTai`, test 3). Test 4 và 5 qua đúng quy tắc kỹ thuật (≥3 hidden test, mỗi cái có `catches` qua unit test) nhưng không giúp phân biệt người học giỏi và chưa giỏi ở bài này. Hệ quả phụ: học viên mở hidden test (tốn xu) để xem dữ liệu sẽ thấy "Tầng 5A", "Tầng 5" khác nhau như thể đó là bẫy.
- Đề xuất: giữ nếu muốn đủ 3 hidden test, nhưng ghi nhận đây là bẫy dự phòng. Nếu muốn bẫy thật cho người học 2.2, thêm một cột gần tên thứ hai vào bảng (ví dụ `NoiLapDat`, nơi lắp đặt ban đầu) để có hai cột dễ nhầm, mỗi cột do một hidden test bắt. Cách này chỉ dùng từ khóa đã dạy.

**F3. Tên cột `NoiDatTruoc` có thể đọc hai nghĩa (đề 1).**
- Vị trí: `tai-san-tang-5.yaml`, `tables.TaiSan.NoiDatTruoc`.
- Người đọc tiếng Việt không dấu thấy `NoiDatTruoc` có thể hiểu "nơi đặt trước" (đặt chỗ sẵn) thay vì "nơi đặt trước đây". Bảng không có mô tả cột. Đề có hai chỗ cứu ngữ cảnh: "Sau đợt chuyển chỗ" và "hiện đang đặt", cùng cột đối xứng `NoiDatHienTai`, nên người học hợp lý vẫn suy ra được. Tôi không cho đây là lỗi, chỉ ghi nhận khả năng nhầm khi người học đọc lướt.
- Đề xuất: đổi thành `NoiDatCu` hoặc `NoiDatTruocDo` (nơi đặt trước đó); cập nhật `answer`, `tests`, `catches`.

**F4. Đề 3 nêu lại biên "gồm cả đúng 2000000 đồng" và bẫy chính nằm ở `faultySql`; nên ghi rõ trong lưu ý biên soạn rằng hidden test 4 chỉ bắt gõ sai mốc.**
- Vị trí: `thuc-chi-tu-muc.yaml`, `prompt` và test 4 (`>= 2000001`).
- Hidden test 4 bắt câu thêm 1 vào mốc; người học đã có khung `>= ...` sẵn trong `faultySql` và đề nói rõ gồm đúng mốc nên khó mắc. Không phải lỗi; chỉ là hidden test dư. Có thể bỏ nếu muốn gọn, nhưng quy-uoc đòi ≥3 hidden test, đề có đúng 3 (3, 4, 5), nên cần giữ hoặc thay.
- Đề xuất: giữ nguyên.

## 4. Phần giữ được

- **Đề 3 là đề tìm lỗi tốt, đúng quy-uoc.** Triệu chứng nêu bằng "báo lỗi", không chỉ chỗ sai. `faultySql` có hai lỗi độc lập: (1) lọc bằng tiêu đề `[Số tiền thực chi]` sẽ báo `Invalid column name` (đúng hành vi SQL Server và khớp mục "Hay nhầm ở đâu" số 1 của bài 2.2); (2) mốc `200000` thiếu một số 0. Lỗi (1) lộ ở unit test (lỗi chạy là trượt); sau khi sửa (1) mà bỏ qua (2), cả hai unit test vẫn qua (150000 và 180000 đều nhỏ hơn 200000) nhưng hidden test 5 (có 900000 và 1999999) trượt đúng như `catches` mô tả. Câu `catches` test 5 chính là `faultySql` đã sửa bí danh: đúng thiết kế "lỗi còn lại chỉ do hidden test bắt".
- Đề 3, test 3 là bẫy cột gần tên đúng nghĩa: unit test để `SoTienDuKien` bằng `SoTienThucChi`, hidden test mới khác nhau (CT11 dự kiến 2500000, thực chi 1900000; CT12 ngược lại). Dữ liệu hợp lý cho công tác phí.
- Đề 1 test 3 cũng đúng tinh thần quy-uoc: hai cột nơi đặt trùng giá trị ở unit test, khác ở hidden test; `NoiDatTruoc` cho phép `NULL` (tài sản mới), `NoiDatHienTai` `NOT NULL`, hợp thực tế.
- Mọi `expected` đều tính lại bằng tay từ dữ liệu vào và khớp: đề 1 (TS01, TS06, TS12, TS21, TS32), đề 2 (Lê Ngọc Ánh; Phan Thùy Dương; Tăng Mỹ Linh; Giáp Thị Vân với KetQua `null` và Âu Dương Khải; Sầm Thu Hiền và Từ Anh Khoa), đề 3 (Đà Nẵng, Cần Thơ, Nha Trang, Đà Lạt, Quy Nhơn, Vũng Tàu). Thứ tự giá trị trong từng hàng khớp thứ tự cột của `answer`; `ordered: false` hợp lý vì đề không đòi sắp xếp.
- Mỗi `catches` đều qua cả hai unit test của đề (tính tay) và trượt đúng hidden test chứa nó: đề 1 test 3, 4, 5; đề 2 test 3, 4, 5; đề 3 test 3, 4, 5.
- Mọi đề tự đủ thông tin: tên bảng nêu trong đề, cột nêu theo thứ tự, không đọc thẳng điều kiện SQL, số viết liền theo quy ước (2000000), không dùng `GETDATE()`, mốc ngày cố định, ngày trong YAML có nháy. `resultTypes` khớp kiểu cột (đề 3: `decimal(12,0)` ra `"3500000"` đúng cách `grade.ts` quy ra chuỗi).
- Không đề nào dùng từ khóa ngoài danh sách chương (`WHERE`, `=`, `>=`, `N'…'`, ngày `yyyymmdd`, `AS` của bài 2.1) trong `answer` và `faultySql`. Chỉ `catches` mới lấn sang bài sau (F2).
- Cấu trúc chương khớp quy-uoc: 3 đề (1 Dễ, 2 Vừa, 0 Khó), đúng một đề Dễ mở chương (order 1), đúng một đề tìm lỗi (order 3).
- Khai báo bảng nhất quán với dữ liệu thử và chuỗi tiếng Việt trong `answer` có `N`.

## 5. Bảng tiền đề từng đề

| Đề | Kiến thức cần | Đã dạy ở | Ghi chú |
|---|---|---|---|
| 1 `tai-san-tang-5` | `SELECT cột FROM bảng`, chọn hai cột theo thứ tự | Bài 2.1 | Đủ |
| | `WHERE cột = giá trị` | Bài 2.2 mục "Cấu trúc mới trong bài" | Đủ |
| | Chuỗi tiếng Việt có dấu viết `N'Tầng 5'` | Bài 2.2 mục "Vận dụng" (lọc theo trạng thái), bài 1.3 | Đủ; ví dụ trong bài là `N'Đã nghỉ'` |
| | Chọn đúng cột "hiện tại" thay vì "trước" | Đọc đề và tên cột | Không phải kiến thức SQL; xem F3 |
| 2 `ket-thuc-thu-viec` | Chọn ba cột theo thứ tự | Bài 2.1 | Đủ |
| | `WHERE cột >= mốc` | Bài 2.2 mục "Lọc từ một ngày" | Đủ, gồm lời giải thích "giữ cả mốc" |
| | Mốc ngày `'20261015'` (`yyyymmdd`) và chuyển kiểu ngầm | Bài 2.2 mục "Lọc từ một ngày", bài 1.3 | Đủ |
| | Hiểu ô trống ở `KetQua` không loại dòng | Đề tự nói; bài 1.4 giới thiệu `NULL` | Đủ vì không phải lọc cột đó |
| | Chọn đúng cột ngày (`NgayKetThuc` thay `NgayBatDau`) | Đọc đề và tên cột | Lộ ra ở unit test; xem F1 |
| 3 `thuc-chi-tu-muc` | Đọc thông báo `Invalid column name` và nguyên nhân dùng bí danh trong `WHERE` | Bài 2.2 "Hay nhầm ở đâu" số 1 | Có, nhưng bài tập cuối bài chỉ dẫn về mục "Vận dụng"; xem gợi ý bên dưới |
| | `AS [tiêu đề]` trong `SELECT` | Bài 2.1 | Đủ |
| | `WHERE cột >= số` | `>=` ở bài 2.2 (với ngày) | Số không nháy chưa minh họa; xem F5 |
| | So số tiền thực chi và dự kiến, chọn đúng cột | Đề nêu "thực chi" | Đủ |
| | Phát hiện lỗi gõ `200000` thay `2000000` | Đọc kỹ đề với câu lệnh | Không cần kiến thức SQL mới |

Gợi ý nhỏ cho bài 2.2: đoạn dẫn của mục "Bài tập" nên thêm một câu trỏ về "Hay nhầm ở đâu" khi có đề sửa lệnh lỗi; hiện chỉ nhắc xem phần "Vận dụng". Đây là chỉnh sửa của bài, không bắt buộc cho đề.

## 6. Giới hạn của review này

- Không chạy SQL Server, `check:arcade`, `npm test` hay giao diện; mọi kiểm `expected`, `catches` và kết quả unit test của câu lỗi là tính tay. Chưa xác minh bằng máy rằng giao diện hiển thị `faultySql` nạp sẵn đúng định dạng (chuỗi YAML có dòng trống, theo quy tắc gập dòng sẽ thành xuống dòng đơn, nên đọc được; chưa kiểm hiển thị thực tế).
- Tôi dựa vào mã nguồn `arcade-check.ts` (đọc, không chạy) để hiểu rằng câu lỗi chạy báo lỗi được tính là trượt unit test; chưa xác minh bằng chạy thật.
- Không xét thang độ khó so với các chương khác; chỉ đánh giá trong chương 2-2 và so với bài 2.2.
- Không đối chiếu giới hạn thời gian thử việc theo luật lao động với dữ liệu giả (một số khoảng thử việc trong dữ liệu dài hơn 60 ngày). Đây là dữ liệu mô phỏng; tôi chưa xác minh quy định nên không coi là lỗi.
- Không đọc bài học ngoài 2.2 trừ vài mục tra cứu ở 1.3; không đọc file seed, `.env` hay secret.
