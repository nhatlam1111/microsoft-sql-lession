# Review nguồn độc lập — 3.10, 3.13, 3.16, 3.17, 3.18

Phạm vi: source MDX và YAML hiện hành sau chuyển bài; mốc diff được giao `9650fdc`. Reviewer được giao vai Business Consultant; đây là lượt review nguồn, không phải kết luận kiểm phát hành. Cấu hình/model thực tế không có bằng chứng xác minh trong ngữ cảnh reviewer. Không đọc report cũ, seed hay secret, không chạy SQL/API, không mở browser, không sửa sản phẩm/Git. Build đang chạy theo thông tin giao, không được xem kết quả build. Đề 3.10 đã vô tình hiện kèm answer khi kiểm cấu trúc YAML trước bước lọc; các đề còn lại được đọc bản lọc answer trước, tự xác định cách làm rồi mới đối chiếu answer. Do đó không nhận giải độc lập trước answer cho 3.10.

## Finding

1. **Sai dẫn chiếu sau chuyển bài — 3.10, dòng 671.** “Tổ chức nhiều bước có tên bằng CTE học ở bài 3.12”; CTE hiện là 3.11, còn 3.12 là chọn hợp đồng bằng ROW_NUMBER. Người học tìm nhầm bài tiền đề. Cùng đoạn nói “câu con tương quan của bài 3.10” ngay trong chính bài 3.10; đổi sang chỉ phần SELECT của bài. Kiểm mọi liên kết số bài theo nội dung hiện hành.
2. **Luồng 3.16 đánh nhầm kết quả — MDX, bước CTE sau dòng 75.** `focus` là `NhanSu AS`, nhưng `sql`, `columns`, `rows` là bốn dòng `QuaTrinh`; `NhanSu` thực tế chỉ gồm ba mã DISTINCT. Thẻ tiếp theo gọi FROM nhưng đã kết hai nguồn và trả số khớp; các bước lọc, đếm độc lập Phong/Luong không hiện. Người học không lần được việc tạo từng bảng và dễ tưởng `NhanSu` chứa các giai đoạn. Trình bày kết quả đúng từng nguồn có tên và kết quả kết, tách logic tính cột; dựng lại/kiểm tài nguyên minh họa theo tác động.
3. **Luồng 3.17 gộp bước lọc vào thẻ JOIN — MDX, bước `INNER JOIN`.** Câu `sql` của bước này đã có cả điều kiện WHERE loại ngày đảo và ORDER BY, còn nhãn là kết. Với dữ liệu hiện tại H09 không có dòng cùng người để tạo cặp, nên bảng không làm lộ sai khác; tuy vậy mô tả thứ tự logic và câu kiểm bước không thể chứng minh kết trước lọc. Tách bước WHERE và cho câu kiểm JOIN phản ánh đúng đầu ra sau kết, sau đó kiểm hình và bảng tương ứng.
4. **Hướng dẫn cũ 3.13 — dòng 416.** “Khi đổi sang hợp đồng ở bài tập ... như bài 3.13”; cả ba đề hiện dùng bảng lương, bài tự dẫn chính mình và nói tới dòng đầu/cuối không thuộc đề. Người học không biết đang cần bài nào. Bỏ hoặc thay bằng hướng dẫn phục vụ đề hiện tại.
5. **Điều kiện lấy giá trị ở đề 3.16-2 mơ hồ khi thiếu/multiple — YAML `hrm-3-16-2`.** Đề nói “lấy phòng, mức lương ... khi mỗi nguồn khớp đúng một dòng. Mã không đủ điều kiện để NULL”, có thể hiểu cả hai cột chỉ được trả khi cả hai nguồn cùng có đúng một dòng. Answer xét độc lập từng nguồn; nếu phòng khớp hai và lương khớp một, answer vẫn trả lương. Dữ liệu hiện hành chỉ có cả hai cùng bằng một, nên kết quả mẫu không phân biệt. Ghi rõ điều kiện áp dụng độc lập từng cột nếu đó là ý định, nhất quán lời bài dòng 35.
6. **Khoảng cách giữa mục tiêu thiết kế và phạm vi 3.16.** Spec nêu xác định nhân viên có hiệu lực tại ngày chốt, nhưng bài chỉ lấy danh sách mã từ QuaTrinh, không xét ngày vào/ngày nghỉ của nhân viên; mẫu được mô tả là ba nhân viên và giai đoạn liên tục. Cần nêu rõ đây là giả định ba người đều thuộc phạm vi tại ngày chốt, hoặc dạy và kiểm riêng việc chọn nhân viên nếu mục tiêu giữ nguyên. Không suy rằng kiểm phòng/lương đã chứng minh người đang làm.

## Tiền đề từng đề và cách tự xác định

| Đề | Cách làm / tiền đề được tìm thấy | Nhận xét |
|---|---|---|
| 3-10-1 | COUNT không GROUP BY, điều kiện mã và trạng thái trong SELECT con; 3.10 phần đầu và vận dụng | Đủ theo source; answer đã lộ sớm, không nhận tự giải trước. |
| 3-10-2 | SUM tương quan, điều kiện trạng thái và khoảng nửa mở, giữ NULL; 3.10 dòng 341–343 | Đủ theo source; giới hạn answer như trên. |
| 3-10-3 | MAX tương quan theo mã và mốc, giữ NULL; 3.10 dòng 341–343 | Đủ theo source; giới hạn answer như trên. |
| 3-11-1 | Nhóm/đếm trong FROM, lọc ngoài, sắp xếp; 3.10 phần FROM | Đủ theo source; giới hạn answer như trên. |
| 3-11-2 | Lọc đơn, nhóm SUM rồi lọc tổng ngoài; 3.10 dòng 663–667 | Đủ theo source; giới hạn answer như trên. |
| 3-11-3 | Nhóm SUM các kỳ rồi lọc, không lọc nhân viên/kỳ; cùng phần FROM | Đủ theo source; giới hạn answer như trên. |
| 3-14-1 | Lọc hai kỳ, LAG theo mã và thứ tự kỳ; 3.13 phần cấu trúc | Đã dạy, answer phù hợp khi đọc source. |
| hrm-3-13-2 | Ngày công hiện tại trừ LAG; phép trừ NULL, 3.13 dòng 468 | Đã dạy; answer phù hợp. |
| 3-14-3 | Giữ hai kỳ trong CTE, LEAD, lọc tháng 8 ngoài; 3.13 dòng 355–369 | Đã dạy, answer phù hợp; phân biệt dòng sau và tháng sau. |
| hrm-3-16-1 | Lọc hai đầu tính cả ngày biên hoặc NULL mở; đếm riêng từng nguồn, giữ ba mã; 3.16 dòng 33–37 | 31/08: ba mã đều (1,1); answer phù hợp theo source. |
| hrm-3-16-2 | Như trên cộng CASE khi nguồn khớp một; 3.16 dòng 35 | 14/09 NV002 có 10 triệu, NV001 phòng KT; xem finding 5. |
| hrm-3-16-3 | Giữ danh sách mã, LEFT JOIN và COALESCE số thiếu; 3.16 dòng 35 | 31/07 cả ba mã (0,0); answer phù hợp theo source. |
| hrm-3-17-1 | Self join mã nhỏ trước, loại ngày đảo, hai điều kiện giao, sau đó liền/gián đoạn; 3.17 dòng 33–37 | Bốn cặp lần lượt giao, liền, gián đoạn, giao (cuối mở); answer phù hợp. |
| hrm-3-17-2 | Lọc DenNgay < TuNgay, NULL không thỏa; 3.17 dòng 37 | H09 duy nhất; answer phù hợp. |
| hrm-3-17-3 | Self join và lọc ngày đảo, xuất đủ hai đầu; 3.17 SQL và bước JOIN | Bốn cặp, P08 có đầu cuối NULL; answer phù hợp. |
| hrm-3-18-1 | Chuyển cả bốn mốc sang tháng 8; 3.18 dòng 25, 33–47 | Đủ cách làm; chưa xác minh giá trị trên database. |
| hrm-3-18-2 | Đổi mốc tháng 10; bình quân hai mốc, phép chia thập phân, NULLIF và ROUND; 3.18 dòng 35, bài 2.9 dòng 31–37 | Tiền đề NULLIF đã dạy tại 2.9; answer phù hợp theo source, chưa chạy SQL. |
| hrm-3-18-3 | Cùng bốn số tháng 9; đầu + vào − nghỉ − cuối; 3.18 dòng 27, 110 | Đã dạy; answer phù hợp theo source. |

## Phần giữ được và giới hạn

3.10 giải thích rõ scalar một ô, COUNT rỗng là 0 còn SUM/MAX rỗng là NULL, phạm vi bí danh và hai tầng câu con; phần FROM có tóm tắt rõ dữ liệu sau gộp. 3.13 nói rõ LAG/LEAD đọc dòng chứ không tự đảm bảo tháng trước, và giữ hai kỳ trước khi lọc hiển thị. 3.16 xử lý ngày 14/09, 15/09 và NULL cuối mở đúng theo quy tắc ví dụ; đếm nguồn riêng hạn chế nhân dòng. 3.17 phân biệt giao tại ngày biên, liền và hở ngày, không mặc định trùng là sai nghiệp vụ. 3.18 xác định rõ ngày nghỉ là ngày đầu không làm, đầu kỳ hết ngày trước kỳ, mẫu là bình quân hai mốc; bài 2.9 đã giải thích NULLIF, chia số nguyên và ROUND.

Kiểm source là đọc tĩnh, không chứng minh số tổng hợp trên database thật, kết quả engine, hình GIF, HTML, bố cục, thao tác UI, runner, bộ chấm hay bản build. Các finding về luồng dựa trên cấu trúc dữ liệu source; chưa xem giao diện render. Chưa kiểm độc lập toàn bộ schema/dữ liệu hoặc SQL live. Không lấy review này làm quyền push/deploy.
