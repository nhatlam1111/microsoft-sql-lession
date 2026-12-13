# Slide tổng hợp Phần 2

Bản bàn giao dựa trên main tại 17f7a2a. Bộ `co-ban` tham chiếu 12 bài 2.1–2.12, mỗi bài gồm một slide cấu trúc và một slide thực hành. Khóa học dùng cơ chế liên kết hiện có của Phần 1. Danh mục sắp theo số bài nguồn đầu tiên rồi theo slug. Mục slide không tăng số bài hay tiến độ.

- [Review 2.5](../reviews/2026-12-13-co-ban-null.md) đã đối chiếu sơ đồ với bài nguồn. Minh họa lọc ngày nghỉ bằng IS NULL rồi so hai email qua COALESCE. Đã kiểm hình học SVG, xem khung chiếu trên Chrome và kiểm nội dung ở cả hai bản HTML.
- [Review tích hợp](../reviews/2026-12-13-co-ban-tich-hop.md) nêu nguy cơ nhầm ngày vào làm của NV040. Đã đưa giả định hai người cùng vào 04/08/2025 vào câu hỏi luôn hiện ở ví dụ WITH TIES, bên cạnh GIF. Phần giải thích nêu ngày thật của NV040 và số dòng trên dữ liệu gốc. Đã kiểm lại sau sửa.
- Các vòng trước ghi lại [tiền đề từng câu hỏi](2026-12-13-co-ban-12-bai.md), [bố cục 24 slide](2026-12-13-co-ban-24-slide.md) và [sơ đồ hàm](2026-12-13-so-do-ham.md). Số liệu và hash ở các vòng trước chỉ áp dụng cho phiên bản của vòng đó.

## Kiểm tra trên bản cuối

- 80 tệp, 758 test đạt. Astro check không lỗi hoặc cảnh báo. Build 232 trang. check:dist kiểm 333 trang và 5.586 liên kết.
- Kiểm liên kết trong 12 trang nguồn. Trên Chrome đã mở mục Slide tổng hợp từ thanh bên bài 2.5, kiểm thứ tự Phần 1 và 2 trên trang bài giảng, mở sơ đồ 2.5 qua mục lục, kiểm hai cửa sổ, đồng bộ tình huống, tải lại và toàn màn hình.
- Kiểm 24 slide và 17 câu hỏi trên Chrome ngoại tuyến. So byte của 15 GIF với bài gốc. Thử phóng to, dừng/phát, SQL từng bước, tắt JavaScript, giảm chuyển động và lỗi tải hình. Đối chiếu SQL thực hành với bài gốc, không chạy SQL trên cơ sở dữ liệu.
- HTML độc lập cho lớp lưu ngoài Git, SHA-256 `2D5700D5C88836B29EEE8E4C19AC7839D8B3BCC6D8F91F22AB630CD1CFD48959`. Mã nguồn web nằm trong collection presentations và dùng lại GIF của bài học.
