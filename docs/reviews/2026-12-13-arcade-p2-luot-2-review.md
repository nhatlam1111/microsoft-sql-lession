# Review độc lập lượt 2: Luyện SQL (Arcade) cấp Cơ bản, chương 2-1 đến 2-12

Reviewer: Claude Sonnet 5.5 trong phiên Agent, ngữ cảnh mới. Công cụ không xác nhận effort, nên không ghi nhận effort high là đã xác minh. Thư mục làm việc: `E:/Projects/SQL-Lession-wt/arcade-phan-2` (nền origin/main 9650fdc, thay đổi chưa commit). Không đọc `E:/Projects/SQL Lession`.

## 1. Phạm vi và cách làm

- Đọc `docs/quy-uoc.md` §2.8 và §4.5, `src/lib/arcade-types.ts`, `src/lib/grade.ts` (cách so ô), `api/src/arcade-check.ts`, `scripts/check-dist.mjs` (`hiddenOnlyValues`).
- **Phần A** (9 đề): đọc title, prompt, faultySql, columns, bảng và unit test như học viên; tự định cách làm trước khi nhìn `answer`; tra tiền đề trong bài học của chương (và bài trước khi đề cần); tính lại tay mọi `expected` (kể cả đếm ký tự `LEN`, số ngày `DATEADD`, độ chính xác `decimal` ở 2-9); chạy từng `catches` trên từng unit test bằng tay (phải qua) rồi trên hidden test của nó (phải trượt).
- **Phần B** (nhóm đề sửa nhỏ): các thư mục 2-8 và 2-9 trong worktree chưa được git theo dõi (đề mới) nên không có diff; tôi đọc toàn bộ file và kiểm đúng chỗ được nêu cộng với `expected`/`catches` quanh chỗ đó.
- **Phần C**: đọc diff với 9650fdc; chạy `npx vitest run tests/arcade-check.test.ts tests/arcade-schema.test.ts tests/arcade-content.test.ts tests/arcade-play.test.ts`: 4 file, 54 test đạt (tôi tự chạy).
- Bằng chứng của tác giả (không phải tôi kiểm): `check:arcade` toàn bộ 49/49 đề đạt (43 Cơ bản, 6 Trung cấp); `npx vitest run` 78 file 752 test đạt; build, `check:dist` đạt.
- Không chạy SQL, API, build hay browser; không đọc seed hay secret.

## 2. Kết luận ngắn

Không tìm thấy lỗi `expected` hay `catches` sai trong 9 đề Phần A và các đề Phần B. Mọi `catches` tôi kiểm tay đều qua hết unit test của đề và trượt đúng hidden test của nó (trừ ba câu phụ thuộc thứ tự dòng đồng hạng, xem mục 3 Rủi ro kiểm thử). Đề có bẫy thật, nêu nhu cầu nghiệp vụ, và người học giải được từ đề cộng bảng đã khai. Còn bảy điểm cần người làm khóa học quyết hoặc sửa: một thiếu tiền đề nhẹ (hành vi cuối tháng của `DATEADD(month …)` chỉ dạy ở bài 2.11, nhưng hai đề chương 2-10 cần), hai đề Dễ gần như sao lại câu chính của bài, vài `catches` không phải lỗi người học chương đó có thể mắc, một hidden test phụ thuộc cách engine xếp dòng đồng hạng, và các chỗ hở của bộ chặn từ khóa theo chương. Về code, cơ chế `serviceFault` đúng ý; còn hai chỗ rủi ro nhỏ.

## 3. Phát hiện: đề (Phần A và B)

### Sai có căn cứ

Không có. Đã tính lại tay toàn bộ `expected` (xem bảng ở mục 5), kể cả `LEN` của chuỗi có dấu, khoảng cách ngày, thang `decimal(31,14)` ở 2-9 và các dòng biên.

### Thiếu tiền đề

**T1. Cuối tháng khi cộng tháng chỉ dạy ở 2.11, trong khi 2-10 đã cần**
- Vị trí: `2-10/sua-han-nop-ho-so.yaml` (đề cần “tháng sau không có ngày đó thì lấy ngày cuối tháng”; hidden 4 có 2026-08-31); `2-10/hai-thang-thu-viec.yaml` (cùng yêu cầu).
- Câu gốc ngắn: “tháng sau không có ngày đó thì lấy ngày cuối tháng”.
- Tác động: bài 2.10 chỉ nói đơn vị `day`, `month`, `year` của `DATEADD` và không có ví dụ `DATEADD(month, …)` nào. Việc `DATEADD(month, 1, '2026-08-31')` tự ra 2026-09-30 chỉ được nói ở 2.11 (mục “Tìm sinh nhật tháng kế tiếp”, đoạn “Nếu tháng đích thiếu ngày tương ứng, hàm lấy ngày cuối tháng đó”). Người học chỉ tới 2.10 vẫn gõ được `DATEADD(month, 1, …)` và đạt, nhưng không có cách tự biết mình đúng; người cẩn thận có thể đi tìm lời giải với `EOMONTH` (nặng hơn nhiều) hoặc nghi ngờ lời giải đúng. Giảm nhẹ: `hai-thang-thu-viec` (order 2) có dòng 31/07 → 30/09 ngay ở unit test 2 và ở câu ví dụ trong đề; `sua-han-nop-ho-so` là đề order 4, không có dòng nào ở unit test.
- Đề xuất: thêm một câu vào 2.10 (cộng tháng vào ngày 31 thì ra ngày cuối của tháng đích, kèm ví dụ), hoặc đưa một dòng cuối tháng vào unit test của `sua-han-nop-ho-so`. Đây là quyết định của người làm khóa học; tôi không tự coi là lỗi nặng.

### Đã dạy nhưng khó tìm

**D1. `LTRIM` chỉ xuất hiện bên trong `LTRIM(RTRIM(Email))`**
- Vị trí: `2-7/tim-khach-khong-dau.yaml` (đề nói “bỏ dấu cách ở đầu”).
- Tác động: bài 2.7 dạy `TRIM` ở mục chính và nhắc `LTRIM`/`RTRIM` một lần ở mục vận dụng (bảng email giả lập). Người học dùng `TRIM(HoTen)` vẫn đạt (dữ liệu chỉ có dấu cách đầu), nên không gây sai. Ghi nhận: tiền đề có, nhưng mỏng.
- Đề xuất: không bắt buộc.

### Biên tập

**E1. Hai đề Dễ gần như sao lại câu chính của bài (cần người làm khóa học quyết)**
- `2-11/giay-phep-het-han-30-ngay.yaml`: câu chính bài 2.11 là “ngày kết thúc từ hôm nay đến mốc sau 30 ngày, lấy cả hai đầu … xếp ngày kết thúc gần nhất trước, cùng ngày thì xếp mã tăng dần”, kèm đoạn nói `NULL` bị loại. Đề Arcade là đúng yêu cầu đó trên bảng khác (GiayPhepLD), mốc khác, bỏ cột “số ngày còn lại”. Các hidden test (thiếu cận dưới, `DATEADD(month, 1)`, `>`/`<` hai đầu, thiếu tiêu chí phụ) đều là các lỗi bài đã nói sẵn.
- `2-6/phong-va-khoa-dang-ky.yaml`: lặp cấu trúc câu chính 2.6 (`DISTINCT` hai cột trên một bảng khác).
- Quyết định đã duyệt viết “Đề không trùng câu chính… (đề Dễ được là một yêu cầu thẳng)”. Hai đề này là yêu cầu thẳng, nhưng đề 2-11 trùng cả cấu trúc, cách xếp và cả điều kiện `NULL` của câu chính nên người học có thể chép câu chính và đổi tên. Đề xuất: giữ nếu người làm khóa học coi đây là “Dễ”; nếu không, đổi góc nhìn của đề 2-11 (ví dụ giấy phép đã hết hạn trong 30 ngày trước mốc, hoặc thêm một điều kiện mới) để người học phải suy ra mốc.

**E2. Một số `catches` không phải lỗi người học chương đó có thể mắc**
- `2-6/phong-va-khoa-dang-ky.yaml` hidden 3 và 4: `MIN(…) OVER (PARTITION BY …)`. Người học ở 2.6 không biết `OVER` (chương Trung cấp còn cấm từ khóa này). Hidden 5 dùng `DISTINCT TOP (2)`, ít khả dĩ hơn nhưng còn nằm trong kiến thức đã dạy. Cả ba hiện không đại diện cho sai sót thật nào của đề Dễ này (mọi lỗi tự nhiên như bỏ `DISTINCT` hay chọn một cột đều trượt ngay ở unit test).
- `2-2/tai-san-tang-5.yaml` hidden 4: `LIKE N'Tầng 5%'`; `LIKE` dạy ở 2.3, người học 2.2 không viết ra câu này. Hidden 3 và 5 (nhầm `NoiDatCu`/`NoiDatHienTai`) mới là lỗi chương 2-2.
- `2-5/chua-co-email.yaml` hidden 5: `Email IS NULL OR Email LIKE '%@mail.khac'` với dữ liệu mà `expected` rỗng. Câu này không giống lỗi nào người học có thể gặp ở chương NULL; hidden 3 (chuỗi rỗng) và 4 (chữ `NULL`) đã đủ bẫy chính.
- Tác động: hidden test vẫn đúng và không chặn người giải đúng; chỉ là bẫy không nhắm vào sai sót thật. §2.8 viết “Ưu tiên lỗi người học chương đó có thể mắc”.
- Đề xuất: thay bằng lỗi trong chương (ví dụ ở `chua-co-email`: so với `N'NULL'` có dấu cách thừa, hoặc `Email <> ''` bỏ dòng `NULL`); với đề Dễ DISTINCT chấp nhận một vài catch “gượng” cũng được, nhưng nên ghi quyết định.

**E3. Hidden test phụ thuộc cách engine xếp dòng đồng hạng (rủi ro kiểm thử, chưa xác minh được)**
- `2-4/ba-khoan-lon-nhat.yaml` hidden 4: catch `TOP (3) … ORDER BY SoTien DESC` (thiếu tiêu chí phụ) với hai dòng đồng hạng ở vị trí thứ ba, chèn theo thứ tự C35, C33, C31, C32. Kết quả của catch ở dòng thứ ba là C31 hay C32 do engine quyết; `expected` cần C31. Thứ tự chèn đang đặt dòng đúng (C31) trước dòng sai (C32), nên nếu engine giữ thứ tự chèn thì catch trả đúng và gate sẽ báo “không bắt được”. Tác giả báo 49/49 đạt, nên engine đã trả C32 ở lần chạy đó; tôi không chạy được để xác nhận và không thể coi là ổn định trên mọi kế hoạch thực thi.
- Cùng kiểu: `2-11/giay-phep-het-han-30-ngay` hidden 6 và `2-12/chung-chi-can-gia-han` hidden 7, nhưng hai đề này chèn dòng sai (GP-152, CC-162) trước dòng đúng, nên theo thói quen engine vẫn trượt như ý. `checkAnswer` có chạy đáp án với thứ tự chèn ngược (`reverse`), `checkCatches` thì không.
- Tác động: chỉ làm hidden test đôi khi không bắt được một câu thiếu tiêu chí phụ (không làm câu đúng bị trượt, vì `expected` cố định).
- Đề xuất: đổi thứ tự chèn của `ba-khoan-lon-nhat` hidden 4 để dòng sai đứng trước (C32 trước C31), cho giống hai đề kia; xem mục C4.

**E4. Tên đề lệch chữ với đề: `ngoai-ba-khoan-phuc-loi`**
- Câu gốc: title “Phúc lợi ngoài ba khoản cố định”; prompt “không thuộc ba loại cố định”.
- Tác động: trong bảng `PhucLoi`, “khoản” là một dòng (cột `MaKhoan`), “loại” là giá trị `Loai`. Tên đề dùng “khoản” cho loại; người đọc kỹ có thể hiểu “ba dòng”. Prompt đã sửa đúng chữ “loại”; tên đề chưa.
- Đề xuất: đổi title thành “Phúc lợi ngoài ba loại cố định” (id giữ vì đáp án không đổi).

**E5. `2-9/ty-le-chuyen-can-giua-khoa.yaml`: câu mở đầu lệch với yêu cầu, và ánh xạ cột chỉ dựa vào tên**
- Câu gốc: “Phòng đào tạo nhắc những học viên chuyên cần kém…” rồi “…cho mọi dòng”. Đề không yêu cầu lọc chuyên cần kém; người đọc có thể thử lọc rồi trượt unit test.
- Câu gốc: “số buổi đã diễn ra tới nay” ứng với cột `SoBuoiDaHoc`; ở mọi unit test `SoBuoiKhoa = SoBuoiDaHoc` (đúng ý bẫy “cột gần tên” của quy ước), nên người học chỉ phân biệt được qua tên cột. “Đã học” có thể bị hiểu là buổi học viên đã học (cột `SoBuoiCoMat`).
- Đề xuất: sửa câu mở đầu (ví dụ “để rà tỷ lệ chuyên cần của từng học viên”); cân nhắc đổi tên cột thành `SoBuoiDaDienRa` (đề mới nên không vướng quy tắc `id`).

**E6. Mốc ngày dễ đọc ngược: `giay-phep-het-han-30-ngay`**
- Câu gốc: “Tại mốc cố định 10/12/2026”. Với 10/12, người học từng đọc ngày/tháng kiểu khác có thể hiểu ngày 12 tháng 10. Unit test (ngày 12/2026 và 01/2027) cho phép suy ra, nhưng đề nên không cần suy.
- Đề xuất: viết “10 tháng 12 năm 2026” hoặc đổi mốc thành ngày lớn hơn 12 (như 15/12 ở đề khác).

**E7. Thực tế nghiệp vụ thử việc (chưa xác minh với `docs/ho-so-cong-ty.md`)**
- `2-2/ket-thuc-thu-viec-thuc-te.yaml` có thử việc gia hạn đến hơn 120 ngày (NV321: 01/08 đến 30/11); `2-10/hai-thang-thu-viec.yaml` có thử việc 61 ngày. Theo Bộ luật Lao động 2019 (điều 25, hiểu theo trí nhớ, chưa tra lại) thử việc thường chỉ một lần và không quá 60 ngày với vị trí cần chuyên môn từ cao đẳng. Nếu hồ sơ công ty không quy định khác, người đọc rành luật có thể thấy dữ liệu lạ. Không ảnh hưởng đáp án.
- Đề xuất: bỏ qua hoặc để dữ liệu ngắn hơn; chỉ ghi nhận.

### Đã kiểm và đúng (công nhận)

- `ket-thuc-thu-viec-thuc-te`: cả ba catch trượt đúng chỗ (biên 15/10, cột dự kiến/thực tế, lọc nhầm cột); unit test đặt hai cột bằng nhau đúng như quy ước.
- `khoa-can-giang-vien-thay`: câu gốc “chưa phân công giảng viên” không đọc thẳng `IS NULL`; hidden 3 (thiếu ngoặc), 4 (`LIKE '%Châu%'` kéo “Trần Minh Châu”), 5 (thiếu cận trên, dòng 31/12 và 2027-01-08) đều đúng; nhãn “(chưa phân công)” đặt trong dấu nháy kép.
- `chi-nhanh-dang-co-nguoi`: bẫy `<>` mất dòng `NULL` được kiểm bằng ba cách viết (hidden 3, 4, 5); `NULL` đứng đầu khi `ASC` đã dạy ở 2.6; chi nhánh `NULL` được nêu rõ trong đề và hiện ở unit test.
- `tim-khach-khong-dau`: tên collation đúng như bài 2.7; unit test không có dấu cách đầu nhưng đề nói rõ; hidden 4 và 5 bắt đúng hai chỗ dùng `LTRIM` (lọc và hiển thị); `ngo%` với `CI_AI` khớp cả “Ngọc…” theo đúng luật đề viết.
- `ty-le-chuyen-can-giua-khoa`: `expected` khớp phép tính `decimal`; các catch bắt đúng: mẫu số 0 (lỗi chia), cột `SoBuoiKhoa`, làm tròn trước khi nhân, thiếu `ROUND` (77.777778 so với 77.78).
- `sua-han-nop-ho-so`: lỗi `DATEADD(day, 30, …)` hiện ở unit test; lỗi `< '20260930'` chỉ lộ ở hidden 3; câu triệu chứng khớp (tháng 7 và 8 lệch một ngày; tháng 9 không lệch nhưng đề nói “nhiều người”).
- `qua-sinh-nhat-thang-sau`: `DATEDIFF(month …)` đã định nghĩa trong đề (NV506: 12 dù chưa tròn năm); ngày nghỉ việc đúng mốc 15/12 bị loại như đề nói (hidden 5); thiếu ngoặc (hidden 6) và thiếu lọc `NgayNghiViec` (hidden 3, 4) đều bắt đúng. Kỹ thuật `MONTH(DATEADD(month, 1, mốc))` trùng bài tập 2.11 số 1 nhưng đề thêm bước qua năm, lọc trạng thái và số tháng gắn bó, nên không phải bản sao.
- `trang-thai-tai-ngay-chot`: `NULL` rơi vào `ELSE` đã dạy ở 2.12; ba catch bắt đúng (bỏ ngày, `<` thay `<=`, thiếu `ELSE`).
- Phần B: `bang-ke-cong-tac`, `doi-chieu-tam-ung` (TU31 giờ có `LyDo` không lộ), `tai-san-tang-5`, `khoa-hoc-quy-4` (phạm vi quý áp cho cả nhánh “An toàn”; hidden 7 đúng), `ma-dung-mau`, `ngoai-ba-khoan-phuc-loi` (ba catch đúng), `sua-danh-sach-vao-lam-2025` (hai lỗi, một lộ ở unit, một ở hidden 3), `thuong-dong-hang`, `top-sau-khi-loc` (hidden 7 đúng), `lien-he-du-phong` (số điện thoại đủ chữ số đúng dạng), `chua-co-email`, `bo-khoang-trang-thua` (`LEN` bỏ dấu cách cuối nên hidden 3 bắt qua cột họ tên, hidden 4 qua `LEN`), `ma-giua-trong-chuoi` (độ dài tiêu đề đã đếm lại), `tra-lai-ngay-sai`, `sua-ty-le-vuot-dinh-muc` (hidden 5 cho 3.00 so với 3.3), `hai-thang-thu-viec`, `so-ngay-giua-hai-moc`, `giay-phep-het-han-30-ngay`, `ba-muc-thuong`, `hang-nha-cung-cap`, `chung-chi-can-gia-han` đều đúng ở phần đã đổi; `expected` và `catches` còn khớp.
- Chưa xác minh được (do không chạy SQL): `TRY_CONVERT(date, '2026-09-30', 103)` ra `NULL` như `tra-lai-ngay-sai` giả định (kết quả `check:arcade` của tác giả bao quát điều này); cách UI nạp câu lỗi vào khung soạn (không thuộc phạm vi đọc).

## 4. Phát hiện: code và quy ước (Phần C)

Đã đọc diff `api/src/arcade-check.ts`, `src/lib/arcade-schema.ts`, ba file test và `docs/quy-uoc.md` §2.8.

**C1. (Biên tập, đúng) `serviceFault`.** Đúng ý: mọi `errorKind` trừ `timeout` (quota, unavailable, rate) được coi là lỗi dịch vụ, `timeout` và lỗi SQL vẫn tính là câu trượt, khớp `api/src/arcade.ts` dòng 78 và 100. Có test cho cả `checkCatches` lẫn `checkFaulty`.

**C2. (Rủi ro) Vòng unit test trong `checkCatches` vẫn gộp lỗi dịch vụ vào “trượt unit test”.** Phần được sửa chỉ nằm ở hidden test (`const caught …`). Đoạn ngay trên đó vẫn dùng `passes`, nên một lần máy lỗi trong lúc chạy unit test cho báo “catches … trượt unit test N”, đúng cái nhầm mà lần sửa muốn tránh. Tác động: báo sai nguyên nhân, người sửa đề đi tìm lỗi không có. Đề xuất: dùng `serviceFault` cả ở vòng unit; thêm một test tương tự `'SELECT flaky FROM T'` cho vòng này.

**C3. (Thiếu kiểm) Bộ chặn từ khóa theo chương `FIRST_TAUGHT` hở so với bảng chương.** Đã kiểm từng regex: không bắt nhầm (xem dưới), nhưng bỏ sót những thứ quy ước §2.8 nêu là “chỉ dùng khi bài học đã dạy”:
- `<`, `<=` không được chặn (bảng ghi `<` mốc sau ở 2-10); `>` được chặn từ 2-11, nhưng `>=` thì cố ý bỏ qua (dạy ở 2-2, đúng).
- Phép tính số (`+ - * /`, `100.0`), `YEAR(`, `DAY(`, `REPLACE`, `CHARINDEX`, `FORMAT`, `PERCENT`, `IIF` không có regex; một đáp án chương 2-3 dùng chúng sẽ lọt.
- Bảng chương ở §2.8: dòng 2-11 chỉ ghi `>` nhưng bài 2.11 dạy cả `<=` (đoạn “Chọn ngày ở biên”) và hai đề 2-11/2-12 dùng `<=`; nên thêm `<=` vào bảng. Dòng 2-12 dùng `<`, `<=` cũng nên ghi để bảng khớp bài học.
- Regex không bắt nhầm: `\bOR\b` không khớp `ORDER`; `LEFT\s*\(` không khớp `LEFT JOIN`; chuỗi `N'…'` và `[…]` được lược trước khi kiểm; `>=`, `<>` không bị tính là `>`.
- Test regex (`the chapter keyword guard ignores strings…`) chỉ có bốn khẳng định; không có ca nào cho `OR`/`IN`, `LEN`, `CAST`, `ROUND`, `CASE`.

**C4. (Thiếu kiểm) `checkCatches` không chạy catch với thứ tự chèn ngược.** Xem E3: các catch “thiếu tiêu chí phụ” phụ thuộc thứ tự chèn mà gate chỉ thử một chiều. Đề xuất: với catch trượt ở chiều xuôi, thử thêm chiều ngược; nếu hai chiều cho kết luận khác nhau thì báo “catch phụ thuộc thứ tự chèn”, buộc tác giả đặt dòng sai lên trước.

**C5. (Thiếu kiểm) Hai quy tắc câu lỗi chưa được bộ máy kiểm đúng như câu chữ quy ước.**
- “Không dựa vào ngôn ngữ phiên hay collation”: không có kiểm tra `COLLATE`, `SET LANGUAGE`, `SET DATEFORMAT` trong `faultySql`. Hiện không đề nào vi phạm (đã đọc cả sáu câu lỗi chương 2-2 đến 2-12 trong phạm vi), nhưng quy tắc chỉ nhờ người viết nhớ.
- Test “câu lỗi không chứa giá trị chỉ có ở hidden test” dùng `hiddenOnlyValues`: lấy ô chuỗi hoặc số từ bốn ký tự trở lên của hidden test. Ngày trong hidden test dạng `2026-09-30`, còn câu SQL viết `'20260930'`, nên rò ngày không bao giờ bị bắt; số ngắn hơn bốn ký tự (như ngưỡng `5`, `20`) cũng bị bỏ. Hiện vô hại (các giá trị trong câu lỗi đều có trong đề), nhưng test cho cảm giác bảo vệ hơn thực tế.
- “Câu cần sửa trùng đáp án” chỉ so chuỗi sau `trim`; khác hoa thường hoặc khoảng trắng bên trong vẫn lọt. Mức nhẹ.

**C6. (Biên tập) Quy tắc giữ/đổi `id` ở §2.8 chưa khớp thực tế.** Câu: “đổi bảng hoặc đáp án thì đặt `id` mới”. `2-2/tai-san-tang-5` đổi tên cột `NoiDatTruoc` thành `NoiDatCu` (đổi bảng khai) và hạ từ Vừa xuống Dễ nhưng giữ `id`; đáp án cũ vẫn chạy đúng, nên tiến độ giữ nguyên là hợp lý với mục đích quy tắc, chỉ là câu chữ nói rộng hơn. Đề xuất: sửa câu thành “đổi bảng hoặc đáp án khiến đáp án cũ không còn đúng thì đặt `id` mới”, và ghi rõ đổi độ khó có đổi thưởng hay không (Dễ 10 xu, Vừa 20 xu).
- Đã kiểm các `id` còn lại: mọi đề đổi bảng hoặc đáp án (`ket-thuc-thu-viec-thuc-te`, `ky-luong-dau-tien`, `qua-sinh-nhat-thang-sau`, `giay-phep-het-han-30-ngay`, `trang-thai-tai-ngay-chot`, `chung-chi-can-gia-han`, `ngoai-ba-khoan-phuc-loi`, `sua-danh-sach-vao-lam-2025`, `tim-khach-khong-dau`) đều có `id` mới; các đề giữ `id` (`khoa-hoc-quy-4`, `ma-dung-mau`, `ba-khoan-lon-nhat`, `bo-khoang-trang-thua`, `ma-giua-trong-chuoi`…) không đổi `answer`.

**C7. (Biên tập, đúng) Các test còn lại.** Test cấu trúc chương (2–5 đề, đúng một Dễ ở `order` 1, đúng một đề lỗi) khớp quy ước; test “mỗi bài phần 2 một chương, đúng thứ tự, tiền tố khớp bài học” dùng so sánh số nên 2-10 đến 2-12 xếp đúng. Test `arcade-play` khớp kích cỡ chương trong bảng §2.8.

## 5. Bảng tiền đề cho các đề Phần A

| Đề | Cần gì | Dạy ở đâu | Kết luận |
|---|---|---|---|
| `ket-thuc-thu-viec-thuc-te` (2-2, Vừa) | `WHERE`, `>=`, ngày `yyyymmdd` | 2.2 | Đủ |
| `khoa-can-giang-vien-thay` (2-5, Vừa) | `BETWEEN`, `AND`/`OR` và ngoặc, `N'…'`, `IS NULL`, `COALESCE` nhiều đối số, `AS [..]` | 2.2, 2.3; 2.5 (dòng “Khi có nhiều giá trị dự phòng”); 2.1 | Đủ |
| `phong-va-khoa-dang-ky` (2-6, Dễ) | `DISTINCT` nhiều cột | 2.6 (câu chính) | Đủ, nhưng trùng cấu trúc câu chính (E1) |
| `chi-nhanh-dang-co-nguoi` (2-6, Vừa) | `DISTINCT`, `ORDER BY … ASC`, `<>`, `OR`, `IS NULL`; `NULL` đứng đầu khi tăng dần | 2.6, 2.4, 2.3 (`<>`), 2.5, 2.6 (đoạn cuối “Vận dụng”) | Đủ |
| `tim-khach-khong-dau` (2-7, Khó) | `LTRIM`, `COLLATE Latin1_General_CI_AI … LIKE`, `ORDER BY` | 2.7 (`LTRIM` chỉ trong `LTRIM(RTRIM(..))`; `COLLATE` ở mục “Tìm họ tên khi chỉ gõ được chữ không dấu”), 2.3, 2.4 | Đủ, `LTRIM` mỏng (D1) |
| `ty-le-chuyen-can-giua-khoa` (2-9, Vừa) | `100.0 *`, `NULLIF` ở mẫu số, `ROUND(…, 2)`, chia `NULL` ra `NULL` | 2.9 (mục chính) | Đủ |
| `sua-han-nop-ho-so` (2-10, Khó, tìm lỗi) | `DATEADD(day/month)`, `<` mốc sau, `BETWEEN`/ngoặc, `ORDER BY`; cuối tháng khi cộng tháng | 2.10 (`DATEADD` chung, `>=` và `<`); cuối tháng chỉ ở 2.11 | **Thiếu một ý** (T1) |
| `qua-sinh-nhat-thang-sau` (2-11, Khó) | `MONTH`, `DATEADD(month)`, `DATEDIFF(month)` đếm ranh giới, `CAST`, `>`, `IS NULL`, ngoặc | 2.10, 2.8, 2.11 (mục “Tìm sinh nhật tháng kế tiếp”, đoạn qua năm) | Đủ; đề tự định nghĩa cách đếm tháng |
| `trang-thai-tai-ngay-chot` (2-12, Vừa) | `CASE WHEN … ELSE`, so ngày `<=`, `NULL` rơi vào `ELSE` | 2.12 (mục “Ghi riêng hồ sơ thiếu ngày”), 2.11 (`<=`), 2.2 | Đủ |

## 6. Phần giữ được

- Cách ra đề: nhu cầu nghiệp vụ thay cho điều kiện SQL, bẫy nằm ở dữ liệu (ô `NULL`, biên ngày, đồng hạng, cột gần tên), số liệu và tên trông như hồ sơ nhân sự thật.
- Unit test để hai cột gần tên bằng nhau, hidden test mới khác nhau, đúng quy ước.
- Hai đề tìm lỗi có lỗi lộ ở unit test và lỗi còn lại chỉ ở hidden test (`sua-han-nop-ho-so`, `sua-danh-sach-vao-lam-2025`, `sua-ty-le-vuot-dinh-muc`, `hang-nha-cung-cap`, `ma-giua-trong-chuoi`); câu triệu chứng không chỉ chỗ sai.
- Bộ chấm theo giá trị ô được dùng đúng: trạng thái cuối không dấu cách (`LEN`), số `decimal` so sau khi bỏ số 0 thừa, chuỗi có dấu cách thừa so từng chữ nên hidden 3 và 5 của `bo-khoang-trang-thua` thật sự bắt được.
- Phần chọn `ordered`: đề `ordered: false` không nói về thứ tự dòng, nhưng trang đề hiện “Thứ tự dòng: không chấm” (`src/pages/luyen-sql/[id].astro` dòng 45), nên không phải thiếu sót.

## 7. Giới hạn

- Không chạy SQL, `check:arcade`, API, build hay browser; mọi kết luận về kết quả truy vấn là tính tay, trừ 54 test vitest tôi tự chạy (không cần database).
- Hành vi engine chưa xác minh: thứ tự dòng đồng hạng (E3), `TRY_CONVERT` với kiểu ISO và mã 103, cách UI nạp câu lỗi.
- Nhận định luật lao động (E7) theo trí nhớ, chưa tra nguồn và chưa đối chiếu `docs/ho-so-cong-ty.md`.
- Các thư mục 2-8 và 2-9 chưa được git theo dõi nên không so được diff Phần B ở hai chương này; tôi đọc toàn file.
- Không chép nguyên văn `answer` vào report (chỉ nhắc đến cấu trúc).
