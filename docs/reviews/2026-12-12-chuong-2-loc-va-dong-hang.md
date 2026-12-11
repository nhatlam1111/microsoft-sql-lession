# Cập nhật Chương 2 · Lọc loại trừ và đồng hạng

Bản nền `24f85a2`. Đợt này bổ sung ba minh họa và hai đề thực hành, sửa ba đề hiện có để học viên suy ra điều kiện từ yêu cầu nghiệp vụ. Bài 2.8 phân biệt chuyển chuỗi với tạo ngày từ ba thành phần. Bộ Luyện SQL nằm ngoài phạm vi.

## Xử lý review

[Review độc lập](2026-12-12-chuong-2-loc-va-dong-hang-review.md) được giao ở ngữ cảnh mới với cấu hình Terra/high. Dòng Ghi nhớ bài 2.4 nay nêu cả `TOP (5)` và tiêu chí phụ, với cách diễn đạt “tối đa 5 hồ sơ”. Assertion cho hàng Ghi nhớ thất bại trước sửa và đạt trong lần chạy lại toàn bộ test.

## Bằng chứng

| Phạm vi | Kết quả |
|---|---|
| SQL Server chỉ đọc | 2.3 cho 1 hồ sơ trong ví dụ và 22 ở đề 2-3-5. 2.4 cho 5 dòng trên dữ liệu thật, 6 dòng khi giả lập đồng hạng, 5 nếu cắt theo mã trên bộ giả lập. 2.5 cho 9 so với 1 dòng trong ví dụ và 35 so với 34 ở đề 2-5-4. `NOT IN` chứa `NULL` cho 0 dòng. |
| API | Build chứa 93 đề. Chạy `check:exercises` với 91 đề chỉ đọc đều đạt. Hai đề thay đổi dữ liệu vẫn có trong bản build đầy đủ sau lần kiểm. |
| Nội dung và HTML | `npm test` có 705 test đạt. `npm run check`, `npm run build` và `npm run check:dist` đạt. |
| GIF đã mã hóa | Đọc khung trước, giữa và sau thao tác ở 720 px. Ảnh cuối trùng với ảnh tĩnh tương ứng. |
| Trình duyệt | Kiểm cả hai trình phát của từng bài 2.3–2.5, bàn phím, giảm chuyển động, bảng HTML khi tắt JavaScript và liên kết ảnh gốc. Bố cục trang hiện có nén vùng bài ở 390 px. Bảng và liên kết đã được kiểm ở 390 px với trình phát đặt trong cột riêng. |

Truy vấn kiểm số liệu ở `scripts/animations/verify-chapter-two-variants-sql.mts`. Cách dựng lại ảnh và kiểm trình duyệt ở [hướng dẫn ảnh động](../../scripts/animations/README.md#dựng-lại-gif-vận-dụng-bài-2325).

### SHA-256 của GIF

- 2-3-exclusion · `1edd528216fb24e5fb8531f54df9c8496b5922377969bff4bab3c8434b1a9c33`
- 2-4-top-with-ties · `5926d6b1178c4fe7a3b3a91ace3678d6d178726c24ad91114eb7e490e08477f6`
- 2-5-exclusion-null · `b2df10560f5b17b9d2f8e8ec4dd4cf75ecff4619599aeaf237263ce29eb8c1b6`
