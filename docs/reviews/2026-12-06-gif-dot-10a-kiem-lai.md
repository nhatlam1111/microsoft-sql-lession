# Kiểm lại điểm chặn 390 px · 10a · bài 3.18

**Điểm chặn UI ban đầu được xử lý theo bằng chứng tác giả cung cấp**, trong phạm vi mở và lần dữ liệu trên trang bài nguyên vẹn; đây không phải xác nhận thiết kế responsive hoàn chỉnh. Report gốc `2026-12-06-gif-dot-10a-tich-hop.md` được giữ nguyên.

## Đối chiếu

- Diff `narrow-layout-diff.txt` và source hiện tại `src/layouts/LessonLayout.astro` khớp nội dung: dưới 1024 CSS px, `.lesson-layout` có `min-width: 1024px`. Do đó trang giữ bố cục máy tính và cần điều hướng ngang. Spec site hiện hành được giao nói dưới 1024 px hiện thông báo máy tính nhưng vẫn cho xem.
- `narrow-red.log` ghi khung ảnh rộng 0 và assertion thất bại trước sửa. `final-native-390.log` ghi ba lượt khung 424 px, chi tiết bài và ảnh PNG gốc mở được; tác giả giao rằng các lượt gồm 3.18 PIVOT, 3.19 và 3.16. Script `narrow-access.mjs` tạo viewport Playwright 390 × 844, vào trang, mở chi tiết bằng Enter, tìm ô ngày trong bước cuối, cuộn để ô vào vùng nhìn, rồi mở ảnh gốc và kiểm chiều rộng tự nhiên 1080 px. Script có nhánh chèn CSS thử nghiệm `inject`; kết luận trang nguyên vẹn dựa trên mô tả tác giả rằng log cuối chạy bản build, không dùng nhánh đó.
- Hai dòng đầu log sau sửa ghi `window.innerWidth = 1024`, dòng thứ ba ghi 390, mặc dù script khai báo viewport 390. Đây là khác biệt giữa viewport mô phỏng và kích thước cửa sổ/layout được script báo; không diễn giải log là ba cửa sổ CSS đều rộng 390. Log không in slug, unit hoặc tham số mode nên không tự liên kết từng dòng với bài hay chứng minh mode không inject; việc gán lượt 3.18 và bản build không inject dựa trên thông tin tác giả bàn giao.

## Giới hạn

Reviewer chỉ đọc diff, source, script và log; không chạy lại browser, SQL hay test. Bằng chứng cho thấy một ô khóa ngày của bước cuối và liên kết ảnh gốc được tiếp cận, không chứng minh toàn bộ bài, mọi thiết bị, ảnh động hay mọi thao tác điều khiển được kiểm ở 390 px. Thay đổi áp dụng layout chung cho các bài, không chỉ 3.18; review này không thay review tích hợp toàn site hoặc các kiểm hồi quy riêng. Không đánh giá lại các nhận xét khác trong report gốc.
