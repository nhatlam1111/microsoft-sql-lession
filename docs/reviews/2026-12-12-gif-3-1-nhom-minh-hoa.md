# Review độc lập GIF 3.1 — một nhóm minh họa

Phạm vi: base `ba089351a36ecf1db776412fcd334f2491b3d3b8` và diff 3.1 được giao; đọc toàn bộ bài MDX và đề đã che đáp án trước khi tự lần cách giải; không mở YAML gốc. Review từ góc nhìn người mới biết Excel. Cấu hình model/effort thực tế không được công cụ trong phiên này xác nhận.

## Finding

### Lỗi có thể gây hiểu nhầm về thứ tự

- `scripts/animations/level-three/3-1-aggregate.mts`, cảnh WHERE, cũng hiện ở `step-2.png` và HTML: “Chín đơn đạt giữ nguyên thứ tự và bốn cột.” Câu này không nói giới hạn là thứ tự trong hình. Câu SQL không có `ORDER BY`; người học có thể hiểu SQL bảo đảm các dòng sau lọc giữ thứ tự của bảng nguồn. Đề xuất nói “Trong hình, thu ba dòng trượt; chín đơn còn lại vẫn hiện theo thứ tự minh họa”, hoặc giải thích tương đương rằng thứ tự dữ liệu không được bảo đảm. Không cần thay SQL hay dạy sắp xếp ở đây.

### Biên tập

- Không có đề xuất biên tập bắt buộc khác. Khung chuyển động CASE ở 720 px có thời điểm giá trị đang chuyển nằm chồng lên giá trị nguồn (chẳng hạn `2.0` và `1`); đây là khung trung gian ngắn, còn cảnh dừng và lời chú thích phân biệt được hai giá trị. Có thể cân nhắc nếu muốn chuyển động dễ đọc hơn; chưa đủ căn cứ coi là sai kết quả.

## Điều giữ được

- SQL và chú thích đặt cạnh minh họa; `GROUP BY` được giới hạn là cách hình dung cả tập, không nói câu này có mệnh đề đó. Chín mã sau WHERE khớp các dòng trong bài; DP001 và DP002 lần lượt cho `1`/`NULL` ở CASE đếm, `2.0`/`0.0` ở CASE cộng. Bảy ô lần lượt là 9, 16.0, 1.78, 1.0, 3.0, 5, 12.0; tên cột ở cuối đúng thứ tự SELECT. AVG được tính trước CAST; phần giải thích cũng phân biệt NULL, 0 và tập rỗng.
- Phần chính giải thích cấu trúc trước câu SQL, hình sát SQL, tóm tắt trước bảng kết quả; drawer làm rõ phép tính mà không giữ riêng tiền đề cốt lõi. Các số tự tính từ chín dòng: bốn đơn 1 ngày, ba đơn 2 ngày, hai đơn 3 ngày; tổng 16, phần đạt ngưỡng 5 đơn và 12 ngày. Phạm vi bắt đầu tháng 9 và quy tắc tính trọn đơn được nêu rõ.

## Tự lần tiền đề từng đề

| Đề | Cách tự làm và tiền đề đã thấy |
|---|---|
| 3.1.1 | Lọc trạng thái Đang làm, đếm dòng và email khác NULL trên cùng tập; bài 3.1 mục đếm dòng/giá trị, 2.2 WHERE và chuỗi Unicode, 2.5 NULL. Không lọc email ở WHERE. |
| 3.1.2 | Trạng thái và hai mốc tháng 8 nối AND, năm phép tổng hợp theo thứ tự; 3.1 mục phạm vi và chọn cột, 2.2 ngày, 2.3 AND. Đề bảo giữ bình quân gốc nên không CAST. |
| 3.1.3 | Giữ mọi trạng thái, lọc hai mốc tháng 11, chọn năm hàm và giữ NULL; 3.1 mục không dòng qua WHERE và 2.2/2.3. Không cần dựa vào số dòng thực tế để viết câu. |
| 3.1.4 | Không WHERE; hai CASE theo trạng thái bên trong COUNT, thêm COUNT dòng; 3.1 mục đếm có điều kiện và bỏ ELSE, 2.9 CASE, 2.2 Unicode. COUNT trả 0 nếu không có trạng thái phù hợp. |
| 3.1.5 | WHERE IN hai kỳ, COUNT dòng và SUM CASE theo ngưỡng với ELSE 0; 3.1 mục cộng có điều kiện, 2.3 IN, 2.9 CASE. Đề quy định dòng không đạt góp 0; nếu cả tập rỗng, SUM vẫn NULL như bài giảng. |
| 3.1.6 | WHERE IN ba mã, hai COUNT CASE kiểm IS NOT NULL/IS NULL và COUNT dòng; 3.1 mục đếm có điều kiện và Vận dụng, 2.5 kiểm NULL/chuỗi rỗng, 2.3 IN. Chuỗi rỗng thuộc nhóm có giá trị. |

Bốn câu tự kiểm: (1) hai số đếm 9 do SoNgay NOT NULL; (2) 3 dòng, 2 giá trị, trung bình 1; (3) SUM NULL và COUNT 0 khi không có dòng; (4) ELSE 0 làm COUNT thành 9. Các tiền đề đều có trong phần chính/Vận dụng trước câu hỏi.

## Bằng chứng và giới hạn

- Source: đã đọc toàn bộ MDX, đề che đáp án, nguồn cảnh và diff liên quan, đối chiếu các đoạn tiền đề 1.3, 2.1, 2.2, 2.3, 2.5, 2.8, 2.9; không chạy test hay SQL/API. Không kiểm tính đúng của dữ liệu thật, kiểu cột hoặc đáp án/bộ chấm bằng database.
- Ảnh: đã xem contact sheet GIF được giải mã do gói giao, các khung chuyển động 720 của nhóm, CASE đếm/cộng, khung mở/thu và cuối; xem poster và các ảnh tĩnh bước trong public. Hai chú thích nhóm đầu trong PNG 720 là bản cũ như gói giao nêu; dùng contact sheet hiện tại cho câu chữ. Đây là kiểm các khung được cung cấp, không phải tự giải mã toàn bộ GIF hoặc đo thời gian phát thực tế; không kiểm 390 px.
- HTML: đã đọc HTML build cho SQL, figure, alt/caption, đường dẫn ảnh, drawer, bảng bảy ô và điều khiển. Không thử tương tác UI, bàn phím, phát GIF, tải lỗi hay reduced motion; HTML không chứng minh các hành vi đó. Không kiểm các thay đổi 3.11 ngoài phạm vi. Không xem report cũ, seed hoặc secret; không sửa sản phẩm/test/Git.
