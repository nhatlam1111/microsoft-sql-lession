# Kiểm lại finding ô khóa tháng — GIF đợt 9

**Rút finding trong báo cáo gốc:** không còn bằng chứng cụ thể cho nhận định ô khóa tháng không phủ dòng tổng. Tôi đã đọc nhầm ranh giới của ô khóa trong ảnh; nhận định và kết luận chưa đạt dựa trên finding đó ở [báo cáo ban đầu](2026-12-06-gif-dot-9-tich-hop.md) không còn giá trị. Giữ nguyên báo cáo gốc để bảo toàn lịch sử.

Tôi xem lại ảnh giải mã 720 px `temp/gif-dot-9/3-16-monthly-input-15440.png` và `3-16-monthly-input-18100.png`. Ở cả hai mốc, cạnh dưới vùng khóa tháng 8 nằm cùng ranh giới dưới của dòng tổng `14`; vùng khóa tháng 9 và 10 cũng kết thúc ở đáy dòng tổng tương ứng. Ảnh phù hợp yêu cầu §2.6a kéo dài khóa gộp qua dòng tổng khi dòng được chèn.

Bằng chứng hình học Chromium do tác giả cung cấp tại `temp/gif-dot-9/merged-thang.json` củng cố cách đọc này: tại tiến độ 0,625, đáy ô gộp và đáy dòng tổng lần lượt trùng nhau ở tháng 8 `542,469`, tháng 9 `846,234`, tháng 10 `968,016`; khi ổn định ở tiến độ 1, tương ứng `550,703`, `862,703`, `992,703`. Các mốc tiến độ 0,25, 0,5 và 0,75 trong tệp cũng có các đáy trùng nhau cho từng nhóm. Tôi không tự chạy lại phép đo Chromium; đây là bằng chứng của tác giả, được đối chiếu với ảnh đã cung cấp.

Phạm vi lượt này chỉ là finding về ô khóa tháng. Không kết luận lại các kiểm SQL, HTML, UI, test, build hoặc toàn bộ nghiệm thu GIF; không sửa sản phẩm.
