# Review độc lập chương Arcade cấp Cơ bản 2-9 "Tính toán và tỷ lệ" (12/12/2026)

Reviewer: Claude Sonnet, effort high, ngữ cảnh mới, theo §4.5 của quy ước. Cấu hình lấy từ gói giao, công cụ không tự xác nhận model thực tế.

## 1. Phạm vi và cách làm

- Thư mục làm việc: worktree `E:/Projects/SQL-Lession-wt/arcade-phan-2` (base origin/main 9650fdc, thay đổi chưa commit). Không đọc nhánh cũ.
- Đã đọc: `docs/quy-uoc.md` §2.8 (kể cả dòng 2-9 của bảng) và §4.5; bài `src/content/lessons/2-9-tinh-toan-ty-le.mdx` toàn bộ (gồm AnimatedFlow, Mistakes, Apply, ba `details` tự kiểm); `src/content/exercises/2-9-tinh-toan-ty-le.yaml` (để kiểm trùng bài tập); `src/lib/arcade-types.ts`; tra có chủ đích `2-5-null-o-trong.mdx`, `2-8-chuyen-kieu-du-lieu.mdx`, `1-3-kieu-du-lieu.mdx` và grep các bài 1.x, 2.x về phép tính với `NULL`.
- Ba đề, thứ tự chơi theo `order`: 1 `hoan-tam-ung` (Dễ), 2 `ty-le-chuyen-can` (Vừa), 3 `sua-ty-le-vuot-dinh-muc` (Khó, đề tìm lỗi). Khớp bảng §2.8: 3 đề (1/1/1), một Dễ, một đề có `faultySql`.
- Với mỗi đề: đọc đề, bảng khai và unit test như học viên, tự nghĩ cách làm trước, rồi mới xem `answer`; sau đó tính lại tay mọi `expected` và kiểm từng `catches` qua unit test rồi trượt hidden test của nó.
- Không chạy SQL, npm, API, browser. Mọi kết quả dưới đây là tính tay theo quy tắc kiểu dữ liệu của SQL Server; chưa xác minh bằng chạy thật.

## 2. Kết luận ngắn

Không có lỗi Sai có căn cứ. Cả 3 đề một nghĩa, `expected` tính tay đều đúng, mọi `catches` qua hết unit test và trượt đúng hidden test của nó, đề tìm lỗi trượt unit test ở lỗi thứ tự phép tính và hai lỗi còn lại chỉ lộ ở hidden test. Từ khóa dùng trong `answer` và trong các câu `catches` đều đã dạy tới 2.9. Có bốn ghi chú mức Biên tập/Thiếu tiền đề nhẹ (mục 3), đáng chú ý nhất: đề 2 gần như trùng câu chính và bài tập 2 của bài học.

## 3. Phát hiện

### Sai có căn cứ

Không có.

### Thiếu tiền đề

**T1. Quy tắc "trừ với `NULL` ra `NULL`" chưa được dạy ở đâu tới 2.9 (mức nhẹ).**
- Vị trí: `hoan-tam-ung.yaml`, trường `prompt` ("khi đó số phải hoàn cũng để NULL") và `answer`; bài `2-9-tinh-toan-ty-le.mdx` dòng 35.
- Câu gốc ngắn: bài chỉ nói "Phép chia cho `NULL` trả `NULL`". Phép trừ, cộng, nhân với `NULL` không được nêu ở bài 2.5, 2.8 hay 2.9; 2.5 còn hẹn "cách đếm và tính tổng khi có NULL học ở bài 3.1".
- Tác động: người chỉ biết Excel quen với ô trống bị coi là 0 khi trừ. Họ không có cơ sở trong khóa học để biết `SoTienTamUng - SoTienThucChi` tự ra `NULL`, nên có thể chần chừ giữa phép trừ trần và `COALESCE` (đã học ở 2.5). Đề đã bù một phần: `prompt` nói rõ kết quả mong muốn là `NULL` và `COALESCE` chỉ cho ra `0`, nên người đọc kỹ vẫn chọn đúng. Unit test lại không có dòng `NULL` nào để tự đối chiếu.
- Đề xuất: thêm một câu vào bài 2.9, ngay sau câu về chia cho `NULL`, nói quy tắc chung (phép tính số có một đầu `NULL` thì ra `NULL`), hoặc cho một unit test hiện dòng `NULL` ở đề này. Không cần sửa YAML nếu bài đã nêu quy tắc.

### Đã dạy nhưng khó tìm

Không có.

### Biên tập

**B1. Đề 2 `ty-le-chuyen-can` gần như lặp câu chính và bài tập 2 của bài học.**
- Vị trí: `ty-le-chuyen-can.yaml` `answer`; đối chiếu `2-9-tinh-toan-ty-le.mdx` câu `<Sql>` chính (`ROUND(100.0 * NgayCongThucTe / NULLIF(20, 0), 2)`) và `src/content/exercises/2-9-tinh-toan-ty-le.yaml` bài `hrm-2-9-2`, `hrm-2-9-3`.
- Tác động: khuôn lời giải giống hệt, chỉ đổi `20` thành một cột và đổi tên bảng/cột. Quy ước yêu cầu "đề không trùng câu chính hoặc bài tập trong bài học" (gói giao, bước 5). Với đề Vừa, người học làm gần như bằng chép khuôn. Bẫy riêng của đề (làm tròn trước khi nhân, thiếu `NULLIF`, thiếu `ROUND`) vẫn có giá trị, nhưng bẫy "mẫu số bằng 0" đã được bài tập 3 của bài học luyện trực tiếp.
- Đề xuất: giữ đề nhưng cho nó thêm một nhu cầu mới, ví dụ lấy cột là mức chênh so với chuẩn (đã thể hiện ở bài), hoặc đổi khuôn thành "tỷ lệ thang 100 của một tỷ lệ so với tổng khác" mà bài chưa có. Nếu người làm khóa học chấp nhận mức này cho đề Vừa thì ghi nhận, không phải lỗi.

**B2. Bẫy "làm tròn trước khi nhân" (đề 2, `catches` của test 5 và đề 3 test 5) không có chỗ nào trong phần "Hay nhầm ở đâu" của bài.**
- Vị trí: `2-9-tinh-toan-ty-le.mdx` mục "Hay nhầm ở đâu" (dòng 243-244) chỉ có hai lỗi: chia nguyên trước khi nhân `100.0` và đảo thứ tự khi trừ. Bảng §2.8 lại ghi "làm tròn trước khi nhân" là bẫy chính của chương.
- Tác động: đề không bất công, vì `prompt` đề 2 nói tỷ lệ "ghi trên thang 100 ... và làm tròn đến hai chữ số", đủ để suy ra làm tròn cuối. Nhưng bẫy này người học chưa được cảnh báo ở bài. Đây là tính khó mong muốn của đề, nên chỉ ghi nhận.
- Đề xuất: thêm vào bài (không bắt buộc) một dòng ngắn về chỗ đặt `ROUND` (làm tròn kết quả cuối, không làm tròn thương rồi nhân), hoặc chấp nhận bẫy này là phần học của Arcade.

**B3. Bẫy chia nguyên của bài học không xảy ra ở các bảng Arcade vì cột là `decimal`.**
- Vị trí: `ty-le-chuyen-can.yaml` (`SoBuoiKhoa`, `SoBuoiCoMat` là `decimal(3,0)`), `sua-ty-le-vuot-dinh-muc.yaml` (`decimal(12,0)`); bài học "Hay nhầm ở đâu" mục 1.
- Câu gốc ngắn: bài học nói chia hai số nguyên "bỏ phần lẻ"; SQL Server chia hai `decimal` giữ phần lẻ (tới 6 chữ số).
- Tác động: người học áp lời bài ("phải nhân `100.0` trước vì chia nguyên mất phần lẻ") sẽ không thấy bẫy đó lộ ra khi thử `SoBuoiCoMat / SoBuoiKhoa * 100` ở đề 2: câu này đúng tới hai chữ số ở mọi dữ liệu kiểm, và tính tay cho thấy nó qua cả 5 test. Điều đó hợp lý (kết quả đúng) nhưng làm "lỗi chia nguyên" trong bài trông như chưa từng cắn ở Arcade. Không phải lỗi đề.
- Đề xuất: không cần sửa đề. Nếu muốn bẫy này xuất hiện thật, có thể đặt cột là `int`, nhưng §2.8 hạn chế kiểu cột chỉ còn `varchar`, `nvarchar`, `date`, `decimal` nên không khả thi; bỏ qua.

**B4. Trong `prompt` đề 1 và đề 2 nói thẳng "NULL" của dữ liệu.**
- Vị trí: `hoan-tam-ung.yaml` ("ô thực chi chưa có giá trị (NULL)"), `ty-le-chuyen-can.yaml` ("tỷ lệ để NULL"), `sua-ty-le-vuot-dinh-muc.yaml` ("phần trăm vượt để NULL").
- Tác động: §2.8 muốn đề nêu nhu cầu nghiệp vụ, không đọc thẳng điều kiện SQL. Ở đây từ `NULL` chỉ mô tả kết quả mong muốn, không phải điều kiện lọc, và cần để đề một nghĩa. Không vi phạm, nhưng bẫy "`COALESCE` biến ô thiếu thành 0" gần như bị nói trước, nên `catches` test 5 của đề 1 chỉ bắt người đọc lướt.
- Đề xuất: giữ nguyên; nếu muốn bẫy sắc hơn, có thể bỏ ngoặc "(NULL)" ở `prompt` đề 1 và chỉ nói "chưa có giá trị", nhưng khi đó phải chắc chắn T1 đã được dạy.

**B5. Một vài chi tiết nhỏ.**
- `ty-le-chuyen-can.yaml`: `prompt` nói "của từng học viên", bảng có `MaKhoa` nên một học viên có thể nhiều dòng; `prompt` đã chốt "cho mọi dòng" nên không sai, chỉ đề xuất đổi "từng học viên" thành "từng dòng học viên - khóa" nếu muốn một nghĩa tuyệt đối. Mã khóa `EX03`, `AT02`, `KN01` hơi lẫn Anh-Việt nhưng đủ giống dữ liệu thật.
- `columns` đề 2 và đề 3 dùng tên cột nguồn (`MaHV`, `SoBuoiCoMat`, `MaCT`) còn đề 1 dùng tiêu đề tiếng Việt; không sai (bộ chấm không so tiêu đề), chỉ chưa đồng nhất.
- `sua-ty-le-vuot-dinh-muc.yaml`: `catches` của test 5 (đổi `1` thành `2` chữ số) không phải lỗi gieo trong `faultySql` (câu lỗi đã `ROUND(..., 1)`), nên nó chỉ bắt người học tự đổi số chữ số. Hợp lệ theo quy ước nhưng yếu hơn hai `catches` còn lại. Có thể thay bằng lỗi người học dễ mắc hơn, như làm tròn trước khi nhân.
- `faultySql` dùng chuỗi YAML nháy kép nhiều dòng có dòng trống và `\t`. Tôi đọc theo quy tắc YAML thì ra các dòng đơn giản, dòng hai thụt bằng một tab; việc nạp đúng vào khung soạn chưa được kiểm bằng giao diện.

## 4. Phần giữ được

- Chương mở bằng đúng một đề Dễ, có đúng một đề `faultySql`, khớp 1/1/1 và số đề trong `src/data/arcade.ts`.
- Cả ba đề một nghĩa: cột và thứ tự cột đều nêu rõ; thứ tự dòng không chấm nên khớp `ordered: false`; phạm vi "cho mọi dòng/mọi chuyến" chặn việc lọc; mốc ngày không có; ô `NULL` và mẫu số `0` đều được nêu kết quả mong muốn.
- Các unit test được thiết kế đúng ý §2.8: ở đề 1, `SoTienDeNghi` và `SoTienTamUng` trùng giá trị trong unit test, chỉ tách ở hidden test 3 (bẫy hai cột gần tên); ở đề 3 chuyến chi vượt và chi bằng định mức ở unit test, chuyến chi dưới định mức chỉ xuất hiện ở hidden test.
- Đề 3 làm đúng tinh thần đề tìm lỗi: triệu chứng ("phần trăm vượt lớn bất thường") không chỉ chỗ sai; lỗi thứ tự phép tính (`ThucChi - DinhMuc * 100.0 / DinhMuc` thành `ThucChi - 100`) lộ ngay ở unit test 1; hai lỗi còn lại (thiếu `NULLIF` và `WHERE ThucChi >= DinhMuc` loại chuyến dưới định mức) chỉ lộ khi đối chiếu `prompt` ("mọi chuyến", "số âm", "định mức bằng 0") và do hidden test 3, 4 bắt. Hai lỗi này không hiện ở unit test: không có định mức 0 và mọi dòng thỏa `>=`.
- `expected` kiểm tay đều đúng (xem 5). Định dạng số khớp quy tắc kiểu SQL Server: thương `decimal`/`numeric` ra 6 hoặc 14 chữ số thập phân, bộ chấm bỏ số 0 thừa nên khớp.
- Từ khóa trong mọi `answer` và mọi `catches` (`-`, `*`, `/`, ngoặc, `100.0`, `NULLIF`, `ROUND`, `COALESCE`, `WHERE`, `>=`) đều đã dạy; ngữ cảnh đào tạo, công tác phí, tạm ứng nằm trong nhóm mảng cho phép, dữ liệu giả, số liền không dấu chấm nghìn.
- Bài học bám sát: phép trừ, `100.0 *`, `NULLIF` và `ROUND` đều có trong bài; câu "nhân chia trước cộng trừ" và ví dụ `(NgayCongThucTe - 20) * 100.0 / 20` đủ để sửa đề 3 mà không dùng kiến thức ngoài.

## 5. Kiểm tay `expected` và `catches`

Cách làm: chia hai `decimal` giữ 6 chữ số thập phân (decimal(3,0)/decimal(3,0)); `100.0 * x / y` có thang 6 hoặc 14 tùy kiểu mẫu số; `ROUND` giữ kiểu. Dưới đây là chuẩn trị số sau khi bỏ số 0 thừa.

**Đề 1 `hoan-tam-ung`** (cách làm của tôi: `SoTienTamUng - SoTienThucChi`, ba cột `MaTU, MaNV`, hiệu)
- Test 1: 5000000-4350000=650000, 3000000-2100000=900000. Đúng. Test 2: 800000 và 0. Đúng.
- Test 3 (hidden, catches dùng `SoTienDeNghi`): dòng TU111 có TamUng 4500000, ThucChi 4100000 nên 400000; TU112 1500000-1250000=250000. Đúng. Câu `catches` cho 1900000 và 250000, trượt; ở unit test hai cột trùng nên qua. Đúng.
- Test 4 (hidden): 4000000-4650000=-650000; 2500000-2300000=200000. Đúng. `catches` thêm `WHERE TamUng >= ThucChi` làm mất TU121, trượt; ở unit test không dòng nào có hiệu âm nên qua. Đúng.
- Test 5 (hidden): TU131 thực chi `NULL` nên kết quả `NULL`; TU132 1200000-900000=300000. Đúng. `catches` dùng `COALESCE(..., 0)` ra 7000000 thay vì `NULL`, trượt; unit test không có `NULL` nên qua. Đúng.

**Đề 2 `ty-le-chuyen-can`** (cách làm của tôi: `ROUND(100.0 * SoBuoiCoMat / NULLIF(SoBuoiKhoa, 0), 2)`)
- Test 1: 18/20 ra 90; 15/20 ra 75. Test 2: 10/10 ra 100; 0/10 ra 0; 6/8 ra 75. Đúng.
- Test 3 (hidden): HV111 mẫu số 0 ra `NULL`, cột `SoBuoiCoMat` giữ `0`; HV112 19/20=95. Đúng. `catches` bỏ `NULLIF` gây lỗi chia cho 0, trượt; unit test không có mẫu 0 nên qua. Đúng.
- Test 4 (hidden): 10/12=83,333333 làm tròn 83,33; 12/12=100. Đúng. `catches` bỏ `ROUND` ra 83,333333, trượt; các unit test đều chia hết hai chữ số nên qua. Đúng.
- Test 5 (hidden): 5/6=83,33 và 6/6=100. Đúng. `catches` làm tròn thương trước khi nhân: 5/6=0,833333 làm tròn 0,83 nhân 100 ra 83, trượt; ở unit test 18/20, 15/20, 10/10, 0/10, 6/8 đều có thương hai chữ số nên làm tròn không đổi, qua. Đúng.
- Unit test 2 có dòng `HV106` (0 buổi có mặt trên 10) ra `0` chứ không phải `NULL`, phân biệt rõ "thiếu mẫu số" và "chưa tham dự". Đây là điểm tốt.

**Đề 3 `sua-ty-le-vuot-dinh-muc`** (cách làm của tôi: sửa thành `ROUND((ThucChi - DinhMuc) * 100.0 / NULLIF(DinhMuc, 0), 1)`, bỏ `WHERE`)
- Câu lỗi ở unit test 1: CT101 ra `2300000 - 100 = 2299900`, khác 15; trượt. Đúng, thỏa "ít nhất một lỗi lộ ở unit test".
- Test 1: (2300000-2000000)*100/2000000=15; chuyến bằng định mức ra 0. Test 2: (5000000-4000000)/4000000=25%; (840000-800000)/800000=5%. Đúng.
- Test 3 (hidden): CT111 định mức 0 ra `NULL`; CT112 10%. Đúng. `catches` bỏ `NULLIF` chia cho 0, trượt; unit test không có định mức 0, qua. Đúng.
- Test 4 (hidden): CT121 chi dưới định mức ra -10; CT122 ra 10. Đúng. `catches` thêm `WHERE ThucChi >= DinhMuc` mất CT121, trượt; unit test mọi dòng thỏa nên qua. Đúng.
- Test 5 (hidden): CT131 chi vượt 3,3333% làm tròn một chữ số 3,3; CT132 10. Đúng. `catches` làm tròn hai chữ số ra 3,33, trượt; unit test mọi giá trị chẵn nên qua. Đúng.
- Lỗi thứ hai và thứ ba của câu lỗi (`WHERE` và thiếu `NULLIF`) chỉ bị hidden test 3 và 4 bắt. Sau khi chỉ sửa thứ tự phép tính, câu vẫn trượt hidden 3 (lỗi chia 0) và hidden 4. Đúng ý quy ước.

## 6. Bảng tiền đề từng đề

| Đề | Kiến thức cần | Bài/mục đã dạy |
|---|---|---|
| 1 `hoan-tam-ung` | `SELECT` cột, `AS [tiêu đề]` | 2.1 |
| | Phép trừ hai cột trong `SELECT` | 2.9 mục "Cấu trúc mới trong bài" |
| | Hai cột gần tên (`SoTienDeNghi`/`SoTienTamUng`), đọc đúng cột theo nghĩa "đã tạm ứng" | 2.1 (chọn đúng cột); đề tự nêu nghĩa |
| | Trừ với `NULL` ra `NULL` | Chỉ dạy cho phép chia (2.9 dòng 35); phép trừ không có nơi nào — xem T1. Đề nêu kết quả mong muốn. |
| | Không lọc, "mọi dòng" | 2.2 (biết `WHERE` là lọc nên không dùng) |
| 2 `ty-le-chuyen-can` | `100.0 * tử / mẫu` ra thập phân | 2.9 mục "Cấu trúc mới" (dòng 33) |
| | `NULLIF(mẫu, 0)` chặn chia cho 0 | 2.8 (dòng 35 của bài 2.8) và 2.9 (dòng 35) |
| | `ROUND(số, 2)` ở ngoài cùng | 2.9 (dòng 37) |
| | Thang 100 và "95 nghĩa là 95%" | 2.9 (dòng 33) và `prompt` đề |
| 3 `sua-ty-le-vuot-dinh-muc` | Thứ tự phép tính, ngoặc | 2.9 (dòng 31) |
| | `NULLIF` ở mẫu số, `ROUND(…, 1)` | 2.9 (dòng 35, 37) |
| | `WHERE` và `>=` để nhận ra `WHERE` là loại dòng | 2.2 |
| | Phép tính số âm khi chi dưới định mức | 2.9 (ví dụ `-1` ở NV001) |
| | Đọc và sửa câu lệnh người khác | Không có bài riêng; đề nêu triệu chứng và yêu cầu, đủ để tự đối chiếu |

## 7. Giới hạn

- Chưa chạy SQL thật; mọi `expected` và kiểm `catches` là tính tay theo quy tắc kiểu và làm tròn của SQL Server. Chữ số thập phân 6 và 14 trong `expected` dựa trên quy tắc suy kiểu thương `decimal`, tôi không xác minh từng chữ số bằng máy; bộ chấm bỏ số 0 thừa nên khác biệt dạng này không đổi kết luận.
- Chưa thử giao diện: việc `faultySql` nạp vào khung soạn, cách hiển thị tab và dấu `\t`, trải nghiệm làm từng đề đều chưa kiểm.
- Không đọc seed, secret, API; không đối chiếu các chương khác ngoài phần tra tiền đề ở trên; chưa xem kết quả `check:arcade` hay `npm test` của chương này (chưa được giao).
- Không mở browser, không dùng animation GIF. Phần bài học được đọc nhằm kiểm tiền đề, không phải review chất lượng riêng bài 2.9.
