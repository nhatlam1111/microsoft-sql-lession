# Review tích hợp slide Phần 2 — 13/12/2026

Phạm vi: HEAD `17f7a2a` và diff/chưa theo dõi trong worktree được giao; quan hệ bài nguồn, danh mục, tìm kiếm, tiến độ và component trình chiếu. Review tích hợp, không lặp review nội dung từng slide. Cấu hình reviewer do bên giao chọn; công cụ không cung cấp bằng chứng xác minh model/effort thực tế.

## Finding

- **Giả định bị giấu khi hình được chiếu:** `src/components/presentations/QueryFigure.astro`, prop `assumption` được render trong `details.steps` đóng mặc định; `Practice.astro` chỉ hiện `.media` sau khi mở lời giải. Ví dụ `co-ban.mdx`, slide 2.4 WITH TIES, ghi “Giả sử NV040 vào làm ngày 04/08/2025” trong prop đó: khi hình/GIF lời giải hiện, người xem không đồng thời thấy ngày giả định khác dữ liệu HRM_Demo; caption của bảng mẫu không còn hiện. Điều này có thể khiến hình bị hiểu là dữ liệu gốc và không đáp ứng §4.7 yêu cầu điều kiện ảnh hưởng kết luận hiện cùng ví dụ. Đề xuất hiển thị giả định cùng hình khi mở lời giải, kể cả bản không JavaScript; giữ thông tin trong chi tiết nếu hữu ích. Đây là kết luận từ source/HTML, chưa thử hiển thị thực tế.

## Phần giữ được

- Metadata `co-ban` tham chiếu đủ 2.1–2.12 theo thứ tự; outline có hai slide mỗi bài, 48 phút. `Slide.astro` tìm bài nguồn trong catalog; HTML trang lớp có hai liên kết bài nguồn cho mỗi bài, trang người giảng có ghi chú và liên kết. HTML trang lớp không có khối `data-presenter-notes`.
- `LessonLayout` chọn slide liên quan bằng `sourceLessons`; sidebar thêm slide ở cuối phần, còn tiến độ dùng catalog bài. Tìm kiếm tạo mục `presentation` riêng và liên kết URL riêng. Test được giao kiểm thứ tự phần 1/2, mục slide sau 2.12, 0/12 và tìm kiếm. Đọc mã không thấy slide tham gia catalog tiến độ.
- `temp/test.log` của tác giả ghi 80 file / 758 test đạt; `temp/check.log` ghi 0 errors, 0 warnings, 12 hints; `temp/dist.log` ghi check-dist OK (333 trang, 5586 liên kết). Đây là bằng chứng tác giả, không tự chạy lại; log không tự chứng minh phiên bản source/diff và mọi phụ thuộc tại lúc chạy.

## Giới hạn

Đã đọc source và HTML build được giao, không dùng browser, không chạy SQL/API hoặc test; không xác minh hành vi tương tác, bàn phím, đồng bộ cửa sổ, tiến độ lưu thực tế, SQL hay dữ liệu live. HTML không chứng minh tương tác hoạt động. Review này không thay review nội dung hoặc nghiệm thu UI theo §4.4–4.5. Khi source/component/build thay đổi cần đối chiếu và kiểm lại phần bị tác động.
