# Review độc lập: Luyện SQL (Arcade) cấp Cơ bản, chương 2-1 "Chọn cột"

Ngày: 12/12/2026. Cấu hình: Claude Sonnet, effort high, ngữ cảnh mới (theo gói giao; công cụ không xác nhận model thực tế nên không khẳng định thêm).
Bản nền origin/main 9650fdc, thay đổi chưa commit, thư mục `E:/Projects/SQL-Lession-wt/arcade-phan-2`.

## 1. Phạm vi và cách làm

- Đã đọc: `docs/quy-uoc.md` §2.8 và §4.5; toàn bộ bài `src/content/lessons/2-1-chon-cot-dat-ten-cot.mdx` (kể cả `Mistakes`, `Apply`, `Memo`, `AnimatedFlow`); `src/lib/arcade-types.ts`; bộ bài tập trong bài `src/content/exercises/2-1-chon-cot-dat-ten-cot.yaml` (để kiểm trùng); bài 1.3 và 1.4 ở mục NULL/NOT NULL (tra đúng mục). Dòng chương 2-1 trong `src/data/arcade.ts` (3 đề).
- Ba đề: `bang-ke-cong-tac` (order 1, Dễ), `doi-chieu-tam-ung` (order 2, Vừa), `sua-danh-sach-goi` (order 3, Vừa, có `faultySql`).
- Với từng đề: đọc title/prompt/columns/bảng khai/unit test như học viên, tự định cách làm, kiểm tiền đề, rồi mới so với `answer`, `catches`, hidden test; tính lại `expected` bằng tay từ dữ liệu vào; kiểm từng `catches` qua unit test 1-2 và trượt đúng hidden test của nó.
- Chỉ đọc file. Không chạy SQL, npm, `check:arcade`, browser. Không đọc seed/secret.

## 2. Kết luận ngắn

Cả ba đề đạt về kỹ thuật: `expected` đúng khi tính tay, mọi `catches` qua hết unit test và trượt đúng một hidden test của nó, đề tìm lỗi có lỗi lộ ở unit test (thiếu dấu phẩy gây 2 cột thay vì 3) và lỗi ẩn (nhầm cột di động) chỉ hidden test 3 bắt. Mọi từ khóa trong `answer` (SELECT, FROM, danh sách cột) và kiểu cột (varchar, nvarchar, date, decimal, NULL/NOT NULL) đã dạy tới 2.1. Không có finding mức Sai có căn cứ hay Thiếu tiền đề. Còn bốn điểm Biên tập, đều nhỏ.

## 3. Phát hiện

### Sai có căn cứ

Không có.

### Thiếu tiền đề

Không có cho `answer` hay cho bài làm của học viên. (Các câu `catches` dùng `DISTINCT`, `WHERE ... IS NOT NULL`, `TOP` chưa dạy tới 2.1, xem B1; đó là câu sai để chấm, không phải kiến thức học viên phải dùng.)

### Đã dạy nhưng khó tìm

Không có. Cơ chế "thiếu dấu phẩy thì tên cột sau thành bí danh" của đề 3 nằm đúng ở mục "Hay nhầm ở đâu", mục 1 của bài, hiện sẵn trong thân bài (không nằm trong drawer).

### Biên tập

**B1. Hidden test chỉ bắt câu sai mà người học 2.1 không thể viết ra** (nhẹ, theo quy ước thì hợp lệ).
- Vị trí: `bang-ke-cong-tac.yaml` test 5 (`catches: ... DISTINCT ...`); `doi-chieu-tam-ung.yaml` test 5 (`... WHERE SoTienDuyet IS NOT NULL`); `sua-danh-sach-goi.yaml` test 4 (`WHERE DiDongBanDau IS NOT NULL`) và test 5 (`TOP (3)`).
- Tác động: người chưa học `DISTINCT`, `WHERE`, `IS NOT NULL`, `TOP` sẽ không bao giờ tự viết ra các câu này, nên bốn hidden test này thực tế không bao giờ làm ai trượt ở cấp 2.1. Về kỹ thuật chúng đúng (đã kiểm: mỗi câu qua unit test 1-2 và trượt đúng test của nó). Chúng chỉ chặn đáp án gian lận/ngoài phạm vi. Dòng bảng §2.8 cho chương 2-1 ("dòng trùng phải giữ", "ô NULL trong cột được chọn") yêu cầu các bẫy này, nên đây là hệ quả của quy ước chứ không phải lỗi đề.
- Đề xuất: giữ nếu coi hidden test là lưới an toàn; nhưng đừng coi chúng là bẫy dạy học. Nếu muốn bẫy thật cho 2.1, bẫy đáng giá là các cặp cột gần tên, mà cả ba đề đã làm tốt (xem mục 4).

**B2. Câu "kể cả các dòng giống nhau ở bốn cột này" gợi trước bẫy dòng trùng.**
- Vị trí: `bang-ke-cong-tac.yaml`, `prompt`, câu cuối.
- Câu gốc: "Lấy mọi dòng đang lưu, kể cả các dòng giống nhau ở bốn cột này."
- Tác động: quy ước nói "không gợi ý trong đề"; nhưng quy ước cũng buộc đề nói rõ phạm vi dòng. Với người học Excel, câu này lạ: bài 2.1 chưa nói SELECT giữ dòng trùng, cũng chưa nhắc chuyện loại trùng. Người đọc có thể thắc mắc "sao đề nhắc dòng giống nhau, có phải phải làm gì đó?". Mức nhẹ vì phần lớn học viên sẽ hiểu là "không lọc gì".
- Đề xuất: giữ vì đúng nguyên tắc nêu phạm vi, hoặc rút gọn còn "Lấy mọi dòng đang lưu, không lọc, không bỏ dòng nào." Quyết định thuộc người làm khóa học.

**B3. Dữ liệu hidden test 5 của `bang-ke-cong-tac` kém hợp lý về nghiệp vụ.**
- Vị trí: `bang-ke-cong-tac.yaml`, test 5, CT31 và CT32.
- Câu gốc: cùng NV107, cùng ngày 2026-09-22, cùng đến Bình Dương, cùng 500000, nhưng một chuyến đi từ "Hà Nội", một chuyến từ "TP.HCM".
- Tác động: một người không thể xuất phát từ hai tỉnh khác nhau trong cùng một ngày; reviewer nghiệp vụ khó tính sẽ phản biện. Học viên không thấy dữ liệu này (hidden) nhưng nếu mở bằng xu thì sẽ thấy. Ngoài ra ở các test khác `NgayDi` luôn bằng `NgayVe` (công tác trong ngày) trừ CT21 (Đà Lạt); hơi đều, nhưng chấp nhận được vì đó là cách để bẫy `NgayVe` ở unit test không lộ.
- Đề xuất: cho CT31 và CT32 cùng `NoiDi` (hai chuyến cùng tuyến cùng ngày, khác mã chứng từ) hoặc đổi NoiDi của CT32 thành "Hà Nội" và ghi như hai lượt đi/về. Hai dòng vẫn trùng ở bốn cột được chọn nên test không đổi hiệu lực.

**B4. Giá trị `LyDo` "Đang chờ duyệt" trộn lý do và trạng thái.**
- Vị trí: `doi-chieu-tam-ung.yaml`, test 5, TU31, cột `LyDo`.
- Câu gốc: `"Đang chờ duyệt"` ở cột `LyDo` (lý do tạm ứng).
- Tác động: khai báo cột là lý do tạm ứng nhưng ô lại chứa trạng thái duyệt; người đọc kỹ dễ hỏi "bảng này có cột trạng thái không, sao ô lý do lại ghi thế?", và dễ nghĩ trạng thái lưu ở `LyDo`. Ảnh hưởng tới trọng tâm bài rất nhỏ vì `LyDo` không được chọn.
- Đề xuất: đổi thành một lý do thật (ví dụ "Mua vật tư"), để việc chưa duyệt chỉ thể hiện qua `NgayDuyet`, `NgayChi`, `SoTienDuyet` đều NULL.

(Ghi chú nhỏ, không đáng thành finding: đề 2 dùng từ "người nhận" còn bảng chỉ có `MaNV`; do bảng khai chỉ có đúng một cột mã nhân viên nên học viên vẫn suy ra được, và "người nhận khoản tạm ứng" là cách nói tự nhiên của kế toán.)

## 4. Phần giữ được

- Đúng cấu trúc §2.8: chương mở bằng đúng một đề Dễ (order 1), có đúng một đề tìm lỗi (order 3 có `faultySql`), 3 đề cho bài chỉ thêm cấu trúc thẳng; đề nào cũng 2 unit test visible và 3 hidden test, mỗi hidden test có `catches`.
- Đề không đọc thẳng SQL; bẫy nằm ở dữ liệu và cách hiểu: ba cặp cột gần tên (`NgayDi/NgayVe`, `SoTienDuKien/SoTienThucChi`; `NgayChi/NgayDuyet/NgayDeNghi`, `SoTienDuyet/SoTienDeNghi`; `DiDongBanDau/DiDongHienTai`), nơi đến/nơi đi (`NoiDen` với `NoiDi`), ô NULL ở cột được chọn.
- Cơ chế "cột gần tên" đúng như quy ước: unit test để hai cột trùng giá trị, hidden test mới khác nhau. Đã kiểm lại cả sáu cặp, đều đúng (xem phần kiểm tay bên dưới).
- Riêng `NoiDi`/`NoiDen` ở đề 1 lộ ngay ở unit test (khác nhau), là lựa chọn hợp lý: học viên nhầm cột sẽ trượt ngay unit test, thay vì phải tốn xu mở hidden.
- Đề 3 thiết kế tốt: triệu chứng ("file chỉ có hai cột") dẫn tới thiếu dấu phẩy, còn lỗi thứ hai được gợi qua chữ "hiện tại" trong đề; cả hai đều suy ra được chỉ từ đề và bảng khai. Học viên sửa dấu phẩy mà quên đổi cột sẽ qua unit test và trượt hidden test 3, đúng ý đồ "lỗi còn lại chỉ lộ khi đối chiếu với yêu cầu".
- Nội dung YAML dùng đúng quy ước: ngày có nháy, chuỗi tiếng Việt chỉ nằm trong dữ liệu, tên cột không có khoảng trắng, số viết liền, kiểu cột chỉ trong bốn kiểu 1.3 đã dạy, `ordered: false` hợp lý vì đề không đòi thứ tự dòng, `resultTypes` khớp.
- Không trùng bài tập trong bài (bài tập dùng `HopDong`, `NhanVien`, `ChucDanh`); đề Arcade dùng bảng riêng, tự khai.
- `faultySql` YAML nháy kép nhiều dòng sẽ gấp thành hai dòng (`SELECT ...` xuống dòng `FROM UngVien;`) đúng ý; đọc kết quả gấp dòng bằng quy tắc YAML, chưa chạy máy để xác nhận.
- Bài học 2.1 nhất quán với ba đề; không thấy câu sai kiến thức hoặc câu mơ hồ ở các phần đã đọc (thiếu dấu phẩy thành bí danh, nháy đơn thành chuỗi, thứ tự dòng không đảm bảo khi chưa có `ORDER BY`).

## 5. Kiểm tay (tóm tắt)

`expected` tính lại từ dữ liệu vào, khớp ở mọi test:

| Đề | Test | Kết quả kiểm |
|---|---|---|
| bang-ke-cong-tac | 1, 2 | Khớp. `NgayDi`=`NgayVe` và `SoTienDuKien`=`SoTienThucChi` ở mọi dòng nên chỉ cột đúng mới qua |
| bang-ke-cong-tac | 3 | CT11 thực chi 1320000 khác dự kiến 1500000 nên câu `SoTienDuKien` trượt; qua test 1, 2 |
| bang-ke-cong-tac | 4 | CT21 đi 18/09, về 20/09 nên câu `NgayVe` trượt; qua test 1, 2 |
| bang-ke-cong-tac | 5 | CT31, CT32 trùng ở bốn cột; câu có `DISTINCT` trả 2 dòng thay vì 3 nên trượt; qua test 1-4 |
| doi-chieu-tam-ung | 1, 2 | Khớp. `SoTienDeNghi`=`SoTienDuyet`, `NgayDuyet`=`NgayChi`; `NgayDeNghi` khác `NgayChi` nên nhầm `NgayDeNghi` lộ ngay ở unit test |
| doi-chieu-tam-ung | 3 | TU11 đề nghị 6000000, duyệt 4500000: câu `SoTienDeNghi` trượt; qua test 1, 2 |
| doi-chieu-tam-ung | 4 | TU21 duyệt 21/08, chi 25/08: câu `NgayDuyet` trượt; qua test 1, 2 |
| doi-chieu-tam-ung | 5 | TU31 (chưa duyệt) có NgayChi, SoTienDuyet NULL: câu `WHERE SoTienDuyet IS NOT NULL` mất dòng nên trượt; qua test 1, 2 (không có NULL ở SoTienDuyet) |
| sua-danh-sach-goi | 1, 2 | Khớp. Câu lỗi trả 2 cột (MaUV bị đổi tên thành HoTen) nên trượt unit test; `DiDongBanDau`=`DiDongHienTai` ở mọi dòng |
| sua-danh-sach-goi | 3 | UV0111 đổi số 0911000222 thành 0966888222: câu `DiDongBanDau` trượt, và câu lỗi sau khi sửa dấu phẩy mà không đổi cột cũng trượt đúng test này; qua test 1, 2 |
| sua-danh-sach-goi | 4 | UV0121 `DiDongBanDau` NULL: câu có `WHERE DiDongBanDau IS NOT NULL` mất dòng nên trượt; qua test 1, 2 |
| sua-danh-sach-goi | 5 | 4 dòng: `TOP (3)` cắt còn 3 nên trượt; qua test 1 (2 dòng) và 2 (đúng 3 dòng) |

## 6. Bảng tiền đề từng đề

| Đề | Kiến thức cần | Bài/mục đã dạy |
|---|---|---|
| bang-ke-cong-tac | Chọn bốn cột theo thứ tự tùy ý, tên bảng sau `FROM`, dấu phẩy giữa cột; không lọc thì lấy mọi dòng; đọc khai báo bảng | 2.1 "Cấu trúc mới trong bài" (SELECT, FROM, thứ tự cột, dấu phẩy); 2.1 "Bạn có thể trả lời chị Hạnh" (không lọc dòng thì đủ dòng); 1.2 (bảng, dòng, cột); 1.3 (kiểu `date`, `decimal`, `varchar`, `nvarchar`) |
| doi-chieu-tam-ung | Như trên, phân biệt ba cột ngày và hai cột tiền gần tên; hiểu ô NULL là "chưa có giá trị" nên dòng vẫn được lấy | 2.1 như trên; 1.4 "NULL và NOT NULL" (NULL là chưa có giá trị, không phải 0); 2.1 mục 3 "Hay nhầm" (đối chiếu đúng cột trước khi tin kết quả) |
| sua-danh-sach-goi | Đọc câu SELECT hiện có để thấy thiếu dấu phẩy khiến cột tiếp theo thành bí danh; chọn đúng cột "hiện tại" | 2.1 "Hay nhầm ở đâu" mục 1 (thiếu dấu phẩy, bỏ `AS` vẫn chạy), mục 3 (không tin tiêu đề, đối chiếu cột thật); 1.2, 1.3 (kiểu và cột của bảng) |

Không đánh dấu chỗ nào phải dùng kiến thức chưa dạy tới 2.1 trong lời giải.

## 7. Một nghĩa của đề

Đã kiểm cột, thứ tự cột, phạm vi dòng, cách hiểu ô trống, thứ tự dòng, mốc ngày:
- Đề 1: thứ tự cột nêu rõ; "mọi dòng"; không có thứ tự dòng (khớp `ordered: false`). Không thấy cách đọc khác hợp lý.
- Đề 2: thứ tự cột nêu rõ; "kể cả khoản chưa được duyệt" khóa phạm vi dòng; ô trống ở kết quả cho phép NULL. "Ngày tiền được chi ra" chỉ khớp một cột (`NgayChi`).
- Đề 3: ba cột và thứ tự nêu rõ; "mọi dòng"; "số di động hiện tại" khớp duy nhất `DiDongHienTai`. Không phụ thuộc ngày hiện tại.

## 8. Giới hạn

- Không chạy `check:arcade`, SQL, test, build hay trình duyệt; mọi xác nhận là đọc và tính tay. Chưa xác minh bằng máy: cách YAML gấp `faultySql`, hiển thị NULL trong khung kết quả, việc khung soạn nạp sẵn `faultySql`, bộ chấm bỏ qua tiêu đề cột, `resultTypes` do `--write` ghi.
- Không xem `src/data/arcade.ts` ngoài dòng chương 2-1, không đọc bài sau 2.1, trừ so sánh khai báo bảng cùng tên ở 2-2, 2-5, 2-9 (mỗi đề tự khai bảng riêng, không mâu thuẫn trong từng đề).
- Không kiểm hoạt ảnh `AnimatedFlow` hay GIF của bài 2.1; chỉ đọc nội dung chữ.
