# Review độc lập: Arcade cấp Cơ bản, chương 2-12 (CASE WHEN)

Ngày 12/12/2026. Reviewer: Claude Sonnet (effort high theo gói giao; công cụ không xác nhận model thực tế, nên không khẳng định). Ngữ cảnh mới, không đọc report cũ.

## 1. Phạm vi và cách làm

- Bốn đề trong `src/content/arcade/2-12/`, theo `order`: `ba-muc-thuong` (1, Dễ), `o-trong-trong-nhanh` (2, Vừa), `hang-nha-cung-cap` (3, Vừa, tìm lỗi), `bao-cao-tong-hop` (4, Khó).
- Đã đọc: `docs/quy-uoc.md` §2.8 (kể cả dòng bảng 2-12) và §4.5; `src/lib/arcade-types.ts`; toàn bộ `src/content/lessons/2-12-case-when-ham-if.mdx` (gồm AnimatedFlow, drawer, Mistakes, Apply, tự kiểm tra); tra đúng mục ở bài 2.2, 2.3, 2.5, 2.10, 2.11 khi một đề cần kiến thức cũ. Có liếc tiêu đề các đề chương 2-5, 2-10, 2-11 để xem trùng chủ đề.
- Mỗi đề: tự hình dung cách làm từ đề và bảng khai trước khi xem `answer`; kiểm tiền đề; tính lại `expected` bằng tay từ dữ liệu vào; với mỗi `catches`, kiểm bằng tay nó qua hết unit test và trượt đúng hidden test của nó; kiểm đề có một nghĩa.
- Không chạy SQL, `check:arcade`, npm hay browser; mọi kết luận về kết quả chạy là suy luận bằng tay.

## 2. Kết luận ngắn

Cả bốn đề đúng về kỹ thuật theo phần kiểm bằng tay: `expected` của mọi test khớp, mọi `catches` qua unit test và trượt đúng hidden test của nó, không đề nào có hai cách hiểu hợp lý cho ra kết quả khác `answer`. Đề 3 (tìm lỗi) thiết kế tốt. Các vấn đề còn lại là về biên tập và độ chặt của đề: đề 2 gần như đọc thẳng điều kiện SQL và hidden test của nó bắt những lỗi người học khó mắc; hidden test các đề chỉ ghim biên từ một phía; bài học nêu bài tập không khớp bộ đề thực tế. Không có finding nào chặn đề.

## 3. Phát hiện

### Sai có căn cứ

**F1. Đề 2 đọc thẳng điều kiện SQL, trái §2.8 (đề có bẫy, không một chiều).**
- Vị trí: `o-trong-trong-nhanh.yaml`, `prompt`.
- Câu gốc: “NgayNghiViec là NULL thì ghi “Đang làm”, có ngày thì ghi “Đã nghỉ”, bất kể đó là ngày nào.”
- Tác động: §2.8 nói rõ ví dụ: viết “hồ sơ chưa nhập email”, không viết “dòng có Email là NULL”. Câu này nêu tên cột và chữ `NULL`, rồi câu “bất kể đó là ngày nào” gỡ nốt phần duy nhất người học có thể nghĩ khác (so ngày). Người học chỉ phải chép ra `IS NULL`. Bài 2.5 cũng đã có đúng câu “`NgayNghiViec IS NULL` đúng khi hồ sơ chưa có ngày nghỉ việc”, và mục Vận dụng của 2.12 đã có mẫu `WHEN Email IS NULL`. Nên đề này gần như không còn bẫy: cái duy nhất thử người học là biết dùng `IS NULL` thay `= NULL`, mà unit test 1 đã lộ.
- Đề xuất: viết theo nhu cầu nghiệp vụ, ví dụ “hồ sơ chưa ghi ngày nghỉ việc thì là Đang làm, đã ghi ngày thì là Đã nghỉ”, và cân nhắc thêm một biến thể có ý nghĩa hơn (xem F3) thay vì chỉ lật NULL thành nhãn. Làm tương tự với phần “(NULL)” ở đề 4 (xem F2).

**F2. Đề 4 nhắc `(NULL)` trong đề.**
- Vị trí: `bao-cao-tong-hop.yaml`, `prompt`.
- Câu gốc: “chưa có ngày hết hạn (NULL) ghi “Vĩnh viễn””.
- Tác động: nhẹ hơn F1, vì phần còn lại của đề là nghiệp vụ. Nhưng dấu ngoặc `(NULL)` gợi thẳng nhánh cần có, nên hidden test 3 (thiếu nhánh NULL) ít còn là bẫy: đề đã nói trước.
- Đề xuất: bỏ `(NULL)`; “chưa có ngày hết hạn” đã đủ rõ với người đọc bảng có cột `NgayHetHan NULL`.

### Thiếu tiền đề

**F3. Phép so sánh `>=`, `>` trên số chưa được dạy.** Mức nhẹ.
- Vị trí: đề 1 (`DoanhSo >= …`), đề 3 (`SoDon >= …`, và `SoDon > 20` trong `faultySql`).
- Hiện trạng: `>=` chỉ được dạy trên ngày, ở bài 2.2 (“từ một ngày trở đi”). `>` chỉ xuất hiện trong lời giải thích ở 2.11 (“dùng `>` ở biên dưới để bỏ ngày chốt”) và không có dòng định nghĩa như `>=`. Bài 2.12 chỉ dùng `<=` trên ngày. Không bài nào từ 2.1 đến 2.12 cho thấy một phép so sánh với số nguyên.
- Tác động: người từng dùng Excel suy ra được ngay, nên đề vẫn làm được. Nhưng §2.8 đòi mọi toán tử đã dạy; riêng đề 3 người học phải đọc ra `>` là “lớn hơn hẳn, không gồm 20” mới thấy lỗi thứ hai.
- Đề xuất: thêm một câu ở 2.2 hoặc 2.12 nói `>=`/`>` áp dụng cho cả số, hoặc ghi vào bảng tiền đề rằng ý này nằm ở 2.11. Không cần đổi đề.

### Đã dạy nhưng khó tìm

Không có.

### Biên tập

**F4. Đề 2: hidden test 3, 4, 5 bắt những lỗi người đọc đề khó mắc.**
- Vị trí: `o-trong-trong-nhanh.yaml`, `tests` 3–5.
- Chi tiết: ba `catches` lần lượt thêm điều kiện `NgayVaoLam >= '20240101'`, hoặc so `NgayNghiViec` với mốc `'20261031'`, hoặc `'20250101'`. Đề không nhắc `NgayVaoLam` và không có mốc ngày nào, nên người học không có lý do viết ra các câu này. Về hình thức chúng đúng yêu cầu (qua unit test, trượt hidden test), nhưng không dạy được gì.
- Lỗi thực tế người học có thể mắc ở đề này là so với ngày hiện tại (`GETDATE()`) vì trực giác nhân sự “ngày nghỉ trong tương lai chưa tính là đã nghỉ”. Hidden 4 (ngày nghỉ `2026-12-31`) chỉ bắt được kiểu làm đó khi chạy trước 31/12/2026; từ 2027 cùng dữ liệu sẽ không bắt được nữa. Chưa xác minh học viên thực tế có làm kiểu này.
- Đề xuất: đổi ngày của hidden 4 sang ngày xa hơn nhưng vẫn hợp lý (ví dụ cuối năm 2028), và thay hidden 3 và 5 bằng một lỗi có thể mắc thật. Hoặc nâng đề lên một bẫy khác, như ô trống ở cột thứ hai cần xử lý theo bài 2.5.

**F5. Quy tắc “có ngày nghỉ là Đã nghỉ, bất kể ngày nào” trái trực giác nhân sự.**
- Vị trí: đề 2, `prompt` và dữ liệu hidden 4 (`NV321` nghỉ `2026-12-31`).
- Tác động: một người đọc đề như người làm nghề sẽ thấy một hồ sơ có ngày nghỉ ở tương lai mà vẫn gọi “Đã nghỉ” là lạ; câu “bất kể” là chỗ vá. Không sai về SQL, nhưng ví dụ dễ làm người học tưởng đây là quy tắc chung.
- Đề xuất: nếu giữ, nói rõ nhãn này là theo cách ghi của sổ đối chiếu (đã ghi ngày nghỉ), hoặc đổi nhãn thành “Đã ghi ngày nghỉ” / “Chưa ghi ngày nghỉ” để không đụng nghĩa nhân sự.

**F6. Hidden test chỉ ghim biên từ một phía; lệch một về phía dưới biên không bị bắt.**
- Vị trí: đề 1 và đề 3 (đề 4 chỉ còn thiếu một phía ở mốc đầu).
- Chi tiết, tính bằng tay trên toàn bộ dữ liệu của mỗi đề:
  - Đề 1: dữ liệu có `500`, `300` nhưng không có `499`, `299`. Câu dùng `>= 499` hoặc `>= 299` vẫn qua cả 5 test dù sai (499 phải là B, 299 phải là C).
  - Đề 3: có `20`, `5`, `3`, `18` nhưng không có `19`, `4`. Câu dùng `>= 19` cho “Thân thiết” hoặc `>= 4` cho “Quen” vẫn qua cả 5 test dù sai.
  - Đề 4: ngày `2026-12-15` (đúng mốc) được kiểm, ngày `2026-12-14` thì không; câu `NgayHetHan < '20261214'` vẫn qua. Đầu trên 60 ngày thì đủ cả hai phía (`2027-02-13`, `2027-02-14`).
- Tác động: nhóm lỗi hay gặp thật (`>` với `>=`) được bắt, nhưng lỗi gõ nhầm mốc kiểu lệch một về phía dưới thì không. Không làm sai `expected`.
- Đề xuất: thêm một dòng vào hidden test sẵn có (ví dụ `499` vào hidden 3 của đề 1, `19` vào hidden 3 của đề 3, `2026-12-14` vào hidden 4 của đề 4) thay vì thêm test mới. Cần chạy lại `check:arcade` sau khi sửa.

**F7. Đề 4 gần như bản đổi tên của mục “Gắn nhãn hợp đồng theo ngày chốt” trong bài.**
- Vị trí: `bao-cao-tong-hop.yaml`; so với mục Vận dụng trong `2-12-case-when-ham-if.mdx` (“Hợp đồng còn hiệu lực trong chính ngày kết thúc… Khoảng sắp hết hạn lấy cả `2026-10-21` và `2026-11-20`”).
- Tác động: cùng khung (đã hết hạn nếu trước ngày chốt; sắp hết hạn gồm cả hai đầu; còn lại) và cùng ý “còn dùng được trong chính ngày hết hạn”. Bài chưa đưa SQL đầy đủ cho mục này, nên không chép được đáp án, nhưng người học đã đọc mục đó sẽ thấy đề 4 gần như lặp, và mức “Khó” giảm. Điểm thêm của đề (nhánh NULL, lọc loại chứng chỉ, sắp thứ tự phụ, 60 ngày) vẫn có giá trị.
- Đề xuất: giữ đề; cân nhắc đổi một yếu tố đủ khác (ví dụ thêm nhánh thứ năm cho chứng chỉ cấp sau mốc, hoặc đổi cách tính mốc) nếu muốn đề Khó thật sự khác bài.

**F8. Đoạn giới thiệu phần Bài tập của bài không khớp bộ đề.**
- Vị trí: `2-12-case-when-ham-if.mdx`, cuối bài.
- Câu gốc: “Mỗi đề chốt rõ mốc ngày, phạm vi và cách trả nhãn. Trả đúng vị trí cột, đúng chữ trong nhãn và xếp mã tăng dần; bộ chấm so thứ tự dòng, không so tên cột.”
- Tác động: ba trong bốn đề (1, 2, 3) không có mốc ngày và có `ordered: false` với câu “Thứ tự dòng không quan trọng”; chỉ đề 4 xếp thứ tự. Người học đọc câu trên rồi thấy đề nói ngược. Không gây làm sai (thêm `ORDER BY` vẫn đạt), nhưng câu chữ gây hiểu sai.
- Đề xuất: viết lại theo hướng chung cho mọi đề: đề nêu rõ cột, nhãn đúng chữ, và có đề so thứ tự dòng, có đề không.

**F9. Chi tiết nhỏ.**
- Đề 3: id `hang-nha-cung-cap` nhưng tiêu đề “Sửa nhóm nhà cung cấp” và đề dùng chữ “nhóm”. Giữ id để tiến độ không mất (quy ước §2.8 cho phép), chỉ cần biết khi đối chiếu.
- Đề 1: bảng `DoanhSo` có cột cũng tên `DoanhSo`. Đề đã nêu “Từ bảng DoanhSo… Cột DoanhSo”, nên không mơ hồ, nhưng người mới dễ hoang mang một lúc.
- Đề 4: “ngày cách mốc đúng 60 ngày” không ghi hướng (sau). Ngữ cảnh “từ mốc đến…” và quy ước 2.11 (“mốc sau 30 ngày”) đủ để suy ra, nên chỉ là gợi ý thêm chữ “sau”.
- Đề 3: lĩnh vực phòng mua hàng/nhà cung cấp hơi xa nhân sự, nhưng bảng `NhaCungCap` cũng đã dùng ở chương 2-5, nên không coi là lỗi.

## 4. Phần giữ được

- **Đề 1** đúng và công bằng: chuỗi nhánh xếp từ ngưỡng cao xuống thấp đúng với mẫu bài dạy; đơn vị “triệu đồng” được nêu và unit test cho thấy cỡ số; “Doanh số luôn có giá trị” chặn thắc mắc NULL. `expected` của cả 5 test đúng. Ba `catches` (`>= 501`, `>= 301`, `>= 200`) đều qua unit test và trượt đúng hidden test (500, 300, 250) của chúng.
- **Đề 3 (tìm lỗi)** là đề tốt nhất bộ này: câu lỗi trượt unit test 1 (`C01` có `30` đơn bị xếp “Quen”), còn lỗi thứ hai (`> 20` thay vì `>= 20`) chỉ lộ ở hidden 3 (`20` đơn), đúng yêu cầu “một lỗi lộ ở unit test, một lỗi do hidden test bắt”. Triệu chứng nêu trong đề đúng và chưa chỉ chỗ sai ở cú pháp. `catches` 3 cũng bắt cả cách sửa sai kiểu `BETWEEN 5 AND 20` đặt trước nhánh “Thân thiết”. Hidden 4 (`>= 6`) và hidden 5 (`BETWEEN 5 AND 15`) đều qua unit test và trượt đúng. Mọi `expected` tính lại đều khớp.
- **Đề 4**: tính lại ngày: 15/12/2026 cộng 60 ngày là `2027-02-13`; hidden 4 (`2026-12-15`, biên `<` hay `<=`), hidden 5 (`2027-02-14` và `2027-02-13`, phân biệt `60 ngày` với `2 tháng`), hidden 3 (nhánh NULL), hidden 6 (lọc hai loại chứng chỉ), hidden 7 (tiêu chí phụ) đều đúng ý. Unit test 1 và 2 không có dòng NULL, không có dòng đúng mốc, nên các catches đó qua unit test đúng như yêu cầu. Đề nêu rõ “gồm cả hai đầu” và “vẫn dùng được trong chính ngày hết hạn”, người học đọc đúng chữ chỉ có một cách hiểu hợp lý. `ordered: true` có tiêu chí phụ, đủ để không hòa.
- Cấu trúc chương khớp quy ước: 4 đề (1 Dễ, 2 Vừa, 1 Khó), đúng một đề Dễ mở chương (order 1), đúng một đề tìm lỗi, mỗi đề có ít nhất 2 unit test và 3 hidden test, đều có `catches`; mọi đề dùng mốc cố định, không `GETDATE()`.
- Từ khóa trong `answer` đều là thứ đã dạy: `CASE`/`WHEN`/`THEN`/`ELSE`/`END` (2.12), `IS NULL` (2.5), `IN`, `N'…'` (2.2, 2.3), `ORDER BY` (2.4), `DATEADD(day, …, CAST(… AS date))` (2.10 và 2.11).

## 5. Bảng tiền đề từng đề

| Đề | Kiến thức cần | Đã dạy ở |
|---|---|---|
| 1. Ba mức thưởng | `CASE … WHEN … THEN … ELSE … END`; thứ tự `WHEN` đúng đầu tiên thắng | 2.12 (mục “Thứ tự nhánh quyết định nhãn”) |
| | `AS [tên]` đặt tiêu đề | 2.1 |
| | `>=` so với số | 2.2 dạy `>=` trên ngày; số chưa có ví dụ (F3) |
| | Nhãn chữ trong dấu nháy (`'A'`, hoặc `N'A'` cũng chấm đạt vì so giá trị) | 2.2 (tiền tố `N`) |
| 2. Tình trạng ngày nghỉ việc | `CASE … ELSE`; `IS NULL` trong `WHEN` | 2.12 (Vận dụng: `WHEN … IS NULL`); 2.5 (`IS NULL`) |
| | `N'…'` cho chữ có dấu | 2.2 |
| 3. Sửa nhóm nhà cung cấp | `CASE` nhiều nhánh, thứ tự nhánh | 2.12 |
| | `>=` và `>` trên số; nhận ra `> 20` loại 20 | `>=`: 2.2 (ngày); `>`: chỉ nhắc trong 2.11 (F3) |
| | Đọc câu lỗi của người khác, `AS [Nhóm]` | 2.1 |
| 4. Báo cáo chứng chỉ bắt buộc | `CASE`, nhánh `IS NULL` đặt trước | 2.12, 2.5 |
| | `WHERE … IN (N'…', N'…')` | 2.3 |
| | `ORDER BY MaNV ASC, MaCC ASC` (tiêu chí phụ) | 2.4 |
| | `NgayHetHan < mốc`; ngày dạng `yyyymmdd` | 2.2, 2.10, 2.11 |
| | `DATEADD(day, 60, CAST('…' AS date))` hoặc tự tính ngày `2027-02-13`; hai đầu `<=` | 2.10, 2.11 (mẫu `DATEADD(day, 30, …)`, “lấy cả hai đầu”) |
| | Mốc `15/12/2026` đọc thành ngày | 2.8 (mã `103`) |

Không đề nào cần kiến thức sau 2.12.

## 6. Giới hạn

- Chỉ đọc file. Không chạy SQL, `check:arcade`, npm hay browser; mọi kiểm `expected` và `catches` là tính tay. Chưa xác minh YAML phân tích đúng (nhất là chuỗi `faultySql` nhiều dòng trong dấu nháy kép) và việc câu lỗi nạp đúng vào khung soạn như mong muốn.
- Hidden test 7 của đề 4 (bỏ `MaCC` khỏi `ORDER BY`) trượt nhờ động cơ trả hai dòng cùng `MaNV` theo thứ tự chèn ngược với đáp án; thứ tự này không phải bảo đảm của SQL Server. Chưa xác minh được trên máy chấm.
- Chưa có học viên thật thử nên các nhận định “khó mắc” (F4) là phán đoán của reviewer, không phải số liệu.
- Không đọc seed, secret, report cũ; không xem đồ họa hay giao diện làm bài.
