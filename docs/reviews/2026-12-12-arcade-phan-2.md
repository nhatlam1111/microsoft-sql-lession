# Luyện SQL cấp Cơ bản theo 12 bài phần 2

Bản nền `origin/main` `9650fdc` (PR #22, phần 2 có 12 bài). Nhánh `claude/arcade-phan-2`, worktree `E:/Projects/SQL-Lession-wt/arcade-phan-2`. Chưa commit, chưa push.

## Phạm vi và quyết định

- Yêu cầu: bài học đơn giản có 2–3 đề, bài cần tư duy có 3–5 đề; cập nhật arcade theo phần 2 mới, ưu tiên giữ đề cũ; đề có bẫy thay vì một chiều; thêm dạng tìm lỗi.
- Mỗi bài phần 2 có một chương, cùng số. Chương ngày cũ `2-8` chuyển thành `2-11`, CASE `2-9` thành `2-12`, ba đề hàm ngày cơ bản sang chương mới `2-10`. `isUnlocked` giữ đề đã xong và mở đề chèn sau đề đã xong.
- Luật `id` (theo review tích hợp R1, ghi vào quy ước §2.8): đáp án cũ còn đúng thì giữ `id`; đổi bảng hoặc đáp án thì đặt `id` mới. Mười hai đề nhận `id` mới: `ky-luong-dau-tien` (từ `cuoi-thang-luong`), `giay-phep-het-han-30-ngay` (`het-han-trong-30-ngay`), `chung-chi-can-gia-han` (`bao-cao-tong-hop`), `sua-danh-sach-vao-lam-2025` (`ngoac-doi-ket-qua`), `khoa-can-giang-vien-thay` (`thay-o-trong`), `ket-thuc-thu-viec-thuc-te` (`ket-thuc-thu-viec`), `phong-va-khoa-dang-ky` (`cap-phong-chuc-danh`), `chi-nhanh-dang-co-nguoi` (`o-trong-mot-dong`), `tim-khach-khong-dau` (`tim-khong-dau`), `ty-le-chuyen-can-giua-khoa` (`ty-le-chuyen-can`), `qua-sinh-nhat-thang-sau` (`sinh-nhat-thang-sau`), `trang-thai-tai-ngay-chot` (`o-trong-trong-nhanh`). Đề tìm lỗi 2-10 `sua-loc-thang-11` chưa từng phát hành, thay bằng `sua-han-nop-ho-so`.
- Số đề: 3 đề cho 2.1, 2.2, 2.6; 3–5 đề cho các bài khác. Tổng còn 43 đề (Dễ 12, Vừa 20, Khó 11): bỏ 18 đề một chiều, thêm 11 đề. Mỗi chương mở bằng một đề Dễ và có một đề tìm lỗi.
- Dạng tìm lỗi: trường tùy chọn `faultySql`, hiện bằng `Sql` (tiêu đề “Câu lệnh cần sửa”) dưới đề và nạp vào khung soạn khi chưa có nháp hay bài đã nộp. `check:arcade` báo lỗi nếu câu lỗi đạt mọi unit test, bị bộ chặn từ chối, hoặc máy chạy lỗi dịch vụ. Schema báo lỗi nếu câu lỗi trùng đáp án, dùng ngày hiện tại hoặc thiếu `N`. `tests/arcade-content.test.ts` chặn từ khóa của chương sau trong `answer` và `faultySql` cấp Cơ bản, và câu lỗi chứa giá trị chỉ có ở hidden test.
- `chung-chi-can-gia-han` (trước là `bao-cao-tong-hop`) viết lại sang chứng chỉ an toàn để không trùng đề cuối bài 2.12; `giay-phep-het-han-30-ngay` (trước là `het-han-trong-30-ngay`) đổi sang giấy phép lao động, mốc 10/12/2026, để không lặp câu chính bài 2.11.
- Quy ước §2.8, README, `tests/arcade-play.test.ts`, `tests/arcade-content.test.ts` cập nhật theo bố cục mới.

## Bằng chứng

| Nội dung | Kết quả | Giới hạn |
|---|---|---|
| Hành vi SQL dùng làm bẫy, `SELECT` hằng số trên database khóa học | `''`, `'   '` đổi sang `date` ra `1900-01-01`; mã 101 đọc `03/04/2026` thành 4/3; `NULLIF('   ', '')` ra `NULL`; `ROUND(1/3, 2) * 100` ra `33` | Database arcade kiểm gián tiếp qua `check:arcade` |
| `check:arcade -- --write` từng chương 2-1 đến 2-12 | Mọi đề đạt; đã đọc `expected` bằng mắt | |
| `check:arcade` toàn bộ, không ghi | 49 đề đạt (43 Cơ bản, 6 Trung cấp) | Chạy trước lần sửa `danh-muc-co-loc` ở dưới; 2-6 đã chạy lại riêng |
| `npx vitest run` | 78 file, 746 test đạt | |
| `npm run check`, `npm run build` | Đạt | |
| `npm run check:dist` lần 1 | Trượt: câu lỗi của `danh-muc-co-loc` chứa `Chờ duyệt`, giá trị của hidden test | Đổi câu lỗi và catches test 6 sang `Từ chối` |
| Sau sửa: `check:arcade -- 2-6`, `npm --prefix api run build`, `npm run build`, `npm run check:dist` | 2-6 đạt cả 3 đề; API đóng gói 49 đề; build đạt; `check:dist` đạt (311 trang, 5184 link) | `npx vitest run` chạy lại sau lần sửa: 78 file, 746 test đạt |
| Sau lượt sửa theo review 1: `check:arcade -- --write` từng chương 2-1 đến 2-12, rồi `check:arcade` toàn bộ | Từng chương đạt; toàn bộ 49/49 đề đạt (43 Cơ bản, 6 Trung cấp) | |
| Sau lượt sửa theo review 1: `npx vitest run`, `npm run check`, `npm run build`, `npm run check:dist` | 78 file, 752 test đạt; check 0 lỗi; build đạt; `check:dist` đạt (311 trang, 5182 link) | Giao diện chưa thử lại; các thay đổi lượt này chỉ ở YAML, checker và test |
| Giao diện bản build (`astro preview`, cổng 4324), đề `sua-doc-ngay-cham-cong` | Khối “Câu lệnh cần sửa” hiện dưới đề; khung soạn nạp sẵn câu lỗi; 3 hidden test hiện “(khóa)”. Ở 390 px khối câu lệnh cuộn ngang bên trong, phần thân đề không tràn | Trang rộng 938 px ở 390 px do nút menu tiến độ trên thanh đầu trang; có cả ở trang chủ, nhánh này không sửa thanh đầu trang (lỗi cũ, PR #15). Chưa chạy câu lệnh vì cần mã truy cập và API |

## Review độc lập lượt 1

Cấu hình: Claude Sonnet, effort high, ngữ cảnh mới, mỗi chương một agent và một agent tích hợp (13 agent, chạy nền). Gói giao chỉ có đường dẫn, quyết định đã duyệt, cách làm và giới hạn; không có lịch sử viết. Report gốc giữ nguyên: `docs/reviews/2026-12-12-arcade-p2-chuong-<chương>-review.md` và `docs/reviews/2026-12-12-arcade-p2-tich-hop-review.md`.

Kết quả chung: không report nào thấy `expected`, `catches` hay câu lỗi sai so với đề. Nhận xét lặp lại: đề gần câu chính hoặc bài tập của bài học, `catches` là lỗi người học chương đó không thể mắc, đề nói thẳng bẫy, vài chỗ bài học chưa dạy đủ.

| Report | Nhận xét | Xử lý | Căn cứ hoặc việc đã làm |
|---|---|---|---|
| Tích hợp R1 | Giữ `id` cho đề đổi hẳn nội dung | Làm theo | Luật `id` ở trên, mười hai đề đổi `id` |
| Tích hợp R2 | `checkFaulty` coi lỗi dịch vụ là câu lỗi đã trượt | Làm theo | Sửa cả `checkFaulty` và `checkCatches` (lỗi có từ trước); thêm 2 test |
| Tích hợp T1–T5 | Thiếu kiểm từ khóa theo chương, `N`, ngày hiện tại, rò hidden vào câu lỗi, chương khớp tiền tố bài | Làm theo | Schema và `arcade-content.test.ts`; T4 (thứ tự nháp, câu lỗi) không thêm test vì chỉ một biểu thức `??` |
| Tích hợp B1 | Trung cấp vẫn cấm `ROUND` | Không làm | Thuộc cấp Trung cấp, nhánh `feat/arcade-trung-cap-dot-2` đang sửa cùng file; báo người làm khóa học |
| Tích hợp B2, B3 | Nút sao chép của câu lỗi tắt; quy ước chưa nói bài đã nộp thay câu lỗi | B2 không làm, B3 làm theo | Câu lỗi đã nạp vào khung soạn nên không cần chép; sửa câu quy ước |
| 2-1 B1 | `catches` dùng `DISTINCT`, `WHERE`, `TOP` | Không làm | Bài 2.1 chỉ có bẫy chọn cột, các cặp cột gần tên đã do hidden test khác bắt; giữ làm lưới an toàn |
| 2-1 B2, B3, B4 | Đề gợi bẫy dòng trùng; dữ liệu đi hai tỉnh cùng ngày; `LyDo` ghi trạng thái | Làm theo | Đổi câu thành “không bỏ dòng nào”; hai dòng trùng thành nhập trùng cùng tuyến; `LyDo` thành lý do thật |
| 2-2 F1 | `ket-thuc-thu-viec` lặp bài tập 2-2-3, không có bẫy thật | Làm theo | Viết lại thành `ket-thuc-thu-viec-thuc-te`: ngày dự kiến và ngày thực tế, hidden bắt chọn nhầm cột ở `SELECT` và ở `WHERE` |
| 2-2 F2, F3 | `catches` dùng `LIKE`, `OR`; tên `NoiDatTruoc` hai nghĩa | F2 không làm, F3 làm theo | Đề Dễ đã có bẫy cột gần tên; đổi thành `NoiDatCu` |
| 2-2 F4, F5 | Hidden 4 của đề tìm lỗi dư; số trần chưa có ví dụ ở bài 2.2 | Không làm | F4 reviewer đề nghị giữ; F5 thuộc bài học, ghi ở việc còn lại |
| 2-3 S1 | Mẫu `LIKE` chỉ khớp đầu tên vẫn đạt | Làm theo | Thêm hidden test 7 với “Huấn luyện An toàn lao động” |
| 2-3 T1, D1, B8 | Số trần trong `BETWEEN`; `OR` giữa hai cột; câu dẫn Bài tập | Không làm | Thuộc bài học, ghi ở việc còn lại |
| 2-3 B1, B2, B4, B6, B7 | Thiếu mốc 31/12; tên đề chỉ chỗ lỗi; “khoản” hai nghĩa; đề đọc mẫu từng ký tự; câu “và hoặc” | Làm theo | Thêm ngày 31/12/2025; tên đề trung tính; “ba loại cố định”; bớt “bất kỳ”, nói rõ còn mã cũ; viết lại đề Khó thành thư mời |
| 2-3 B3, B5 | Lỗi thiếu ngoặc trùng “Hay nhầm”; đề 3 gần ví dụ cuối bài | Không làm | Lỗi mốc 30/11 là phần mới; đề 3 ở mức Vừa hợp lý |
| 2-4 B2, B4, B6 | Đề Khó thiếu ca ít hơn n dòng; `catches` không thật; dữ liệu “Tiền A” | Làm theo | Thêm hidden 7 (nhầm `OR`, chỉ một dòng đạt); `ba-khoan-lon-nhat` hidden 4 bắt thiếu tiêu chí phụ, hidden 5 bắt `WITH TIES` thừa; đổi tên khoản chi |
| 2-4 B3 | Không nói mỗi người một dòng mỗi quý | Làm theo | Thêm câu vào đề |
| 2-4 B1, B5 | Hai hidden chồng nhau; catch dựa vào thứ tự dòng hòa | Không làm | Chồng nhau không sai; `check:arcade` xác nhận catch trượt trên máy chấm, ghi là giới hạn |
| 2-5 B1, B2 | `thay-o-trong` trùng câu chính, hidden không thật | Làm theo | Viết lại thành `khoa-can-giang-vien-thay`: `OR` với `IS NULL` cần ngoặc, `LIKE` quá rộng, thiếu mốc trên |
| 2-5 B3, B4, B7 | Thiếu “mã không trùng”; số điện thoại 4 chữ số; `lessons` thừa | Làm theo | Thêm câu, đủ số, gọn `lessons` |
| 2-5 D1, B5, B6, B8 | `COALESCE` nhiều cột ít ví dụ; “không có”; catch đuôi email; đề tìm lỗi gần Vận dụng | Không làm | D1 thuộc bài học; B5 không có dữ liệu chuỗi rỗng; B6 giữ làm test kết quả rỗng; B8 reviewer đề nghị giữ |
| 2-6 B1 | Đề Dễ chép câu chính (`MaPB`, `MaCD`) | Làm theo | Viết lại thành `phong-va-khoa-dang-ky` (phòng và khóa đăng ký) |
| 2-6 B2, B3 | Đề nói sẵn kết quả `NULL`; hidden chỉ chống viết cứng | Làm theo | Viết lại thành `chi-nhanh-dang-co-nguoi`: thêm trạng thái, hidden bắt `<>` bỏ mất `NULL`, `= N'Đang làm'`, `= NULL` |
| 2-6 B4 | Catch dùng `OVER` | Không làm | Reviewer đề nghị giữ; test kiểm đúng ý trùng một cột |
| 2-7 B2 | Hidden 3 của `bo-khoang-trang-thua` không thật | Làm theo | Unit test bỏ dấu cách; hidden 3 bắt quên `RTRIM`, 4 bắt đếm trên chuỗi gốc, 5 bắt quên `LTRIM` |
| 2-7 B3 | Tên đề lộ lỗi; hidden 5 tự tạo; bối cảnh pháp chế | Làm theo | Tên trung tính, hồ sơ nhân sự, hidden 5 bắt giữ lại lọc năm 26 |
| 2-7 B4 | `tim-khong-dau` gần bài tập 2-7-2, tên dữ liệu không thật | Làm theo | Viết lại thành `tim-khach-khong-dau`: thêm dấu cách đầu tên, phải bỏ cả ở lọc và ở cột ra |
| 2-7 B1, B5, D1 | Đề Dễ nói sẵn bẫy, gần câu chính; tên collation khó nhớ | Không làm | Đề Dễ cho phép một yêu cầu thẳng; collation đã có trong phần giảng |
| 2-8 F1 | `'2026-09-30'` với mã 103 có ra `NULL` không | Không làm | Đã chạy: `TRY_CONVERT(date, '2026-10-05', 103)` ra `NULL`; `check:arcade` đạt |
| 2-8 F2, F3, F7 | Dạng ngày gọn, lý do của `NULLIF`, cắt dấu cách thừa | Không làm | Thuộc bài học; đưa dạng gọn vào unit test sẽ làm lộ bẫy của hidden 4 và 5 |
| 2-8 F4 | Thiếu “mã không trùng” | Làm theo | Thêm câu |
| 2-8 F5, F6, F8 | Đáp án gần câu chính; “dấu cách”/“khoảng trắng”; catch trượt nhiều test | Không làm | Phần khó nằm ở đọc triệu chứng; đề theo chữ của bài 2.7 |
| 2-9 B1 | `ty-le-chuyen-can` lặp câu chính | Làm theo | Viết lại thành `ty-le-chuyen-can-giua-khoa`: chia số buổi đã diễn ra, hidden bắt nhầm cột tổng số buổi |
| 2-9 B5 | Catch `ROUND 2` của đề tìm lỗi yếu | Làm theo | Đổi sang làm tròn trước khi nhân |
| 2-9 T1, B2, B3, B4 | Trừ với `NULL`; bẫy làm tròn chưa có ở bài; chia nguyên; chữ `NULL` trong đề | Không làm | Thuộc bài học hoặc reviewer đề nghị giữ |
| 2-10 F1 | `sua-loc-thang-11` trùng câu chính và “Hay nhầm” | Làm theo | Thay bằng `sua-han-nop-ho-so`: cộng 30 ngày thay một tháng (lộ ở unit), mốc `< 30/09` bỏ mất ngày cuối quý (hidden) |
| 2-10 F2 | Ngày cuối tháng của `DATEADD(month)` chưa dạy ở 2.10 | Làm theo | Unit test 2 thêm 31/07 ra 30/09; các catch vẫn hợp lệ |
| 2-10 F6 | Câu chữ “ngày sau…”, bối cảnh phòng mua hàng | Làm theo | Sửa câu, đổi sang đề xuất mua sắm tài sản |
| 2-10 F3, F4, F5 | Catch thứ tự hòa, catch lọc thêm, nhãn Vừa | Không làm | Đề cũ bị thay; F4, F5 reviewer không bắt buộc |
| 2-11 B2, B4 | Đề Khó gần bài tập, cột số tháng không có lý do | Làm theo | Viết lại thành `qua-sinh-nhat-thang-sau`: chỉ người đang làm (ngày nghỉ sau mốc vẫn tính), hidden bắt bỏ phạm vi, chỉ `IS NULL`, `>=`, thiếu ngoặc; nói rõ số tháng in trên thiệp |
| 2-11 B5 | “Giấy phép không thời hạn” | Làm theo | Đổi thành “chưa ghi ngày hết hạn thì không đưa vào” |
| 2-11 D1, B1, B3, B6, B7 | Thiếu ví dụ `DATEDIFF(month)`; đề Dễ gần câu chính; đề gợi hàm; catch gộp hai biên; thứ tự hòa | Không làm | D1 thuộc bài học; đề Dễ cho phép; B3 cần để đề một nghĩa; B6, B7 reviewer đề nghị giữ, `check:arcade` đạt |
| 2-12 F1, F4, F5 | Đề đọc thẳng `NULL`; hidden không thật; nhãn trái nghiệp vụ | Làm theo | Viết lại thành `trang-thai-tai-ngay-chot`: ngày chốt, ngày nghỉ báo trước; hidden bắt bỏ qua ngày, `<` ở mốc, thiếu `ELSE` |
| 2-12 F2, F6, F9 | `(NULL)` trong đề; biên lệch một phía dưới; thiếu chữ “sau” | Làm theo | Bỏ `(NULL)`; thêm 499, 299, 19, 4 và 14/12/2026 vào hidden có sẵn |
| 2-12 F3, F7, F8 | So sánh số chưa dạy; đề 4 gần Vận dụng; câu dẫn Bài tập của bài | Không làm | Thuộc bài học hoặc reviewer đề nghị giữ |

## Review chung lượt 2

Theo yêu cầu người làm khóa học “làm 1 lượt rồi hãy review 1 lần”: một agent Sonnet, effort high, ngữ cảnh mới, review mọi phần sửa sau lượt 1 (9 đề viết lại hoặc viết mới, các đề sửa nhỏ, checker, test và quy ước). Agent dừng một lần vì hết hạn mức rồi chạy tiếp đúng lượt đó. Report gốc: `docs/reviews/2026-12-13-arcade-p2-luot-2-review.md`. Không có `expected` hay `catches` sai.

| Nhận xét | Xử lý | Căn cứ hoặc việc đã làm |
|---|---|---|
| T1 Cuối tháng của `DATEADD(month)` chưa dạy ở 2.10 | Làm một phần | `hai-thang-thu-viec` (đề 2, đứng trước) đã có unit test 31/07 ra 30/09; `sua-han-nop-ho-so` thêm ví dụ 31/08 ra 30/09 vào đề. Không đưa ca này vào unit test vì sẽ làm hỏng catch cộng 31 ngày. Câu dạy ở bài 2.10 thuộc việc của bài học |
| D1 `LTRIM` mỏng ở bài 2.7 | Không làm | `TRIM` cũng đạt; reviewer không bắt buộc |
| E1 Hai đề Dễ gần câu chính (`giay-phep-het-han-30-ngay`, `phong-va-khoa-dang-ky`) | Không làm | Đề Dễ được là một yêu cầu thẳng theo quyết định đã duyệt; hidden test vẫn có bẫy biên và `NULL`. Người làm khóa học có thể đổi nếu muốn |
| E2 `catches` gượng ở đề Dễ | Làm một phần | `chua-co-email` hidden 5 đổi sang `ISNULL(Email, '') = ''` với ô chỉ có dấu cách, đề nói rõ ô dấu cách là nhập sai. Giữ `OVER` ở `phong-va-khoa-dang-ky` và `LIKE` ở `tai-san-tang-5` vì ở đề Dễ đó mọi lỗi tự nhiên đã lộ ở unit test |
| E3 Hidden 4 của `ba-khoan-lon-nhat` phụ thuộc thứ tự dòng hòa | Không làm | Đã thử cả hai thứ tự chèn: chèn C32 trước thì máy chấm trả C31 trước và catch không bị bắt; chèn C31 trước thì catch bị bắt. Đổi theo đề xuất sẽ làm gate báo lỗi. Catch thiếu tiêu chí phụ luôn phụ thuộc engine; `check:arcade` chạy lại sẽ báo nếu hành vi đổi |
| E4 Tên `ngoai-ba-khoan-phuc-loi` còn “khoản” | Làm theo | Tên đề thành “Phúc lợi ngoài ba loại cố định” |
| E5 `ty-le-chuyen-can-giua-khoa` câu mở lệch yêu cầu, cột “đã học” hai nghĩa | Làm theo | Câu mở thành rà tỷ lệ của từng học viên; cột thành `SoBuoiDaDienRa` (đề chưa phát hành) |
| E6 Mốc 10/12/2026 dễ đọc ngược | Làm theo | Viết “ngày 10 tháng 12 năm 2026” |
| E7 Thử việc gia hạn và kéo dài | Làm một phần | Luật chỉ cho thử việc một lần, nên `ket-thuc-thu-viec-thuc-te` bỏ chữ gia hạn: chỉ còn kết thúc sớm (ký hợp đồng chính thức sớm hoặc dừng thử việc), dòng NV321 đổi theo. Giữ thử việc “hai tháng” vì là cách ghi phổ biến |
| C2 Vòng unit test của `checkCatches` vẫn gộp lỗi dịch vụ | Làm theo | Dùng `serviceFault` cả ở vòng unit; thêm test |
| C3 Bộ chặn từ khóa hở | Làm theo | Thêm phép tính số từ 2-9, `<` từ 2-10, `<=` từ 2-11, `YEAR`, `DAY`, `REPLACE`, `CHARINDEX`, `FORMAT`, `IIF`, `PERCENT` không dùng ở cấp Cơ bản; thêm ca thử cho từng nhóm. Bảng chương §2.8 thêm `<=` ở 2-11 |
| C4 `checkCatches` không chạy chiều chèn ngược | Không làm | Catch thiếu tiêu chí phụ chỉ bắt được theo một chiều (xem E3); chạy hai chiều sẽ cấm luôn loại bẫy này của chương 2-4 |
| C5 Test rò rỉ không bắt ngày; so trùng đáp án quá chặt; không kiểm `COLLATE` | Làm một phần | Test rò rỉ so cả dạng `yyyymmdd`, bỏ qua ngày đã có trong đề dạng `dd/mm/yyyy` (lần chạy đầu đã bắt `'20260930'` của đề 2-10, là mốc cuối quý có trong đề). So trùng đáp án bỏ qua hoa thường, khoảng trắng và dấu chấm phẩy cuối. Không thêm kiểm `COLLATE`: có `COLLATE` trong câu lỗi không đồng nghĩa với dựa vào collation |
| C6 Câu chữ luật `id` | Làm theo | Quy ước: “đáp án cũ vẫn đúng thì giữ `id`; đáp án cũ không còn đúng thì đặt `id` mới” |

Bằng chứng sau lượt sửa này: `check:arcade -- --write` các chương 2-2, 2-3, 2-5, 2-9, 2-10, 2-11 đạt, đã đọc `expected` đổi; `check:arcade` toàn bộ 49/49 đề đạt; `npx vitest run` 78 file, 753 test đạt; `npm run check` 0 lỗi; `npm run build` đạt; `npm run check:dist` đạt (311 trang, 5182 link). Giao diện không thử lại vì lượt này chỉ đổi YAML, checker và test.

## Việc còn lại

1. Người làm khóa học thử các chương trên site chạy cục bộ, rồi quyết định commit và push.
2. Bài học, người làm khóa học quyết định: số viết trần khi so sánh (`>= 2000000`, `BETWEEN` số) chưa có ví dụ ở bài 2.2, 2.3; bài 2.8 chưa nói chuỗi rỗng đổi sang ngày ra `1900-01-01` (lý do của `NULLIF`) và mã 103 đọc được `5/6/2026`; bài 2.9 chỉ nói phép chia với `NULL`, chưa có “làm tròn trước khi nhân” ở “Hay nhầm”; bài 2.10 chưa có ví dụ `DATEADD(month)` ở cuối tháng và `DATEDIFF(month)`; bài 2.5 chỉ một câu cho `COALESCE` có cột dự phòng.
3. Nhánh `feat/arcade-trung-cap-dot-2` cũng sửa `src/data/arcade.ts` và `tests/arcade-content.test.ts`. `NOT_TAUGHT_YET` của Trung cấp còn chặn `ROUND` dù bài 2.9 đã dạy.
4. Khi commit: `git add -A src/content/arcade` để lấy cả file mới và file đổi tên.
