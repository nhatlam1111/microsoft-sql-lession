# Nghiệm thu bài 3.17 · Thống kê cửa sổ

Đã biên soạn bài đầy đủ, ba đề truy vấn và một minh họa bốn hàm. Bản dựng local có 19 bài đầy đủ ở Chương 3. Tình huống tính trên bốn dòng kỳ 2026-09. Bài tập mở rộng tới cả kỳ và phân vùng theo mã phòng hiện lưu. Các số đo, câu tự kiểm và ba đề nối với kiến thức đồng hạng ở 3.13 và cửa sổ theo phòng ở 3.15. [Kế hoạch](../superpowers/plans/2026-12-07-bai-3-17-thong-ke-cua-so.md) · [MDX](../../src/content/lessons/3-17-thong-ke-cua-so.mdx) · [YAML](../../src/content/exercises/3-17-thong-ke-cua-so.yaml).

## Kết quả kiểm

| Lớp | Bằng chứng |
|---|---|
| Source | `npm test` qua 675/675 test trong 72 tệp. Hai ca 3.17 bảo vệ bốn dòng và hai ngưỡng P75, số liệu đồng hạng, tính khớp SQL–luồng–Result và từng điều kiện lọc. `npm run check` có 0 lỗi, 0 cảnh báo, 10 gợi ý. |
| SQL chỉ đọc | Câu kiểm trong MDX cho 86 dòng nguồn, 4 dòng qua lọc, 4 dòng sau SELECT và 4 dòng có thứ tự cuối. Đối chiếu đúng cột và các dòng trích. Đếm độc lập có 43 dòng đúng kỳ, 7 dòng đúng mã và 4 dòng đúng cả hai. Dòng NV017 tháng 8 có thực lĩnh 16.506.000 đồng. P75 liên tục 16.086.250, P75 rời rạc 15.693.000 đồng. Ba đáp án chạy đúng số dòng và cột, lần lượt 43, 43 và 16 dòng. Đề theo phòng cho 9 dòng IT và 7 dòng KT. |
| API và dữ liệu | `npm --prefix api run build` dựng 91 bài tập. `npm --prefix api run check:exercises` qua cả bộ, gồm hai câu ghi chạy trong giao dịch hoàn tác. `npm --prefix api run check:data` xác nhận số dòng và checksum của cả bảy bảng khớp chuẩn. Bộ kiểm API dùng YAML có cùng SHA-256 ở hai lượt review. |
| Ảnh xuất | GIF lặp 37,65 giây, 1080 × 655 px, 58 khung giải mã. Bìa trùng khung mở. Cả 7 ảnh bước trùng khung trong GIF. Ở 720 px, đã xem sáu dòng nguồn, hai dòng bị loại khi đang thu, các nhịp tô nguồn–hiện ô cho bốn hàm và bảng kết thúc. Lời cảnh và bảng cho biết dòng 3/4 nguồn nội suy, mức đầu tiên đạt 0,75 và hai giá trị đích. [Phiếu cảnh](../../scripts/animations/level-three/3-17-window-statistics.md) · [Manifest](../../public/lesson-animations/3-17-window-statistics/manifest.json). |
| HTML | `npm run build` dựng 207 trang. `npm run check:dist` qua 289 trang và 4.822 liên kết. Đi từ Menu khóa học trên trang chủ tới bài 3.17 và ba trang bài tập. Đường cũ của bài soi chất lượng dữ liệu mang số 3.17 chuyển đúng sang 3.19. Bảng cuối trong drawer và bảng Result khớp từng ô với MDX. |
| UI | Chrome 158 qua phát tự động, dừng và phát lại bằng bàn phím, mở chi tiết, giải mã 7 ảnh bước, giảm chuyển động, tắt JavaScript, lỗi tải và thử lại. Nút Sao chép gửi đúng SQL và tab vào API clipboard mô phỏng trong trang kiểm. Ở ngữ cảnh mobile 390 px, đã đóng hộp chào bằng cách chạm ngoài, mở bảng cuối, cuộn ngang bằng bàn phím và mở ảnh gốc 1.080 px. Khung bài dùng chung có chiều rộng tối thiểu 1.024 px nên màn hình hẹp vẫn cần cuộn. |

Log SQL, kiểm Chrome và các khung trích nằm ở `temp/gif-3-17/`. Kiểm UI thực hành dừng ở việc mở ba trang và đọc đề. Đáp án được chạy qua bộ kiểm API ở hàng riêng.

## Review và xử lý

- **Bảng soi WHERE.** Làm theo báo cáo, thêm dòng NV021 sai mã và NV017 sai kỳ. Gắn khóa đối chiếu theo mã và kỳ để hai dòng NV017 được kiểm riêng. SQL chỉ đọc xác nhận các kết quả 43/7/4. Test, GIF và HTML được chạy lại.
- **Ý nghĩa P75.** Làm theo báo cáo, gắn P75 với mốc 75% trong dãy tăng dần ngay trước hai quy tắc xác định ngưỡng. Giữ con số ví dụ và phần giới hạn phạm vi.
- Reviewer lượt đầu ghi rõ đã nhìn thấy answer trước khi tách phần tự giải. Lượt độc lập sau đọc đề và câu tự kiểm trước, lập bảng tiền đề rồi mới đối chiếu đáp án. Lượt sau xác nhận đủ tiền đề và không mở thêm phát hiện. Cả hai lượt được giao `gpt-6.1-terra`, effort `high`, ngữ cảnh mới. Báo cáo giữ riêng kết luận source với kết quả SQL/HTML/UI của tác giả. [Report gốc](../reviews/2026-12-07-lesson-3-17.md) · [Kiểm tiền đề](../reviews/2026-12-07-lesson-3-17-kiem-tien-de.md).
- Phạm vi xuất bản local gồm nội dung, ba định danh thực hành mới và một unit. Dùng định danh bài, trình phát, runner và trang thực hành chung đã có. Các ca danh mục, tiến độ, chuyển hướng và UI bảo vệ phần này theo §4.4 và §4.5.

## Phiên bản đã kiểm

Bản local trên HEAD `9d81ff1344bb9fd860162c3868d90b813e007f67` cùng thay đổi trong workspace. SHA-256 của các tệp chính.

| Tệp | SHA-256 |
|---|---|
| MDX | `4bd48d633cd1d4e27611fbe4ae02c358b6f6e69b773e69184077604aa46f5055` |
| YAML | `26035426125e904bf032204b5148408b71d91d491357cb99ec9a3abc57913f6f` |
| Kịch bản dựng | `7323f40887630f8f2642087e5c587cc122179d983ac501286568b4db0c3e5021` |
| Manifest | `ac3f676b53e23289ce79617c30cd032adbda9f5b6fbb8c59c9c52d384bca2e19` |
| GIF | `824e2034d0e5686a0a6b5791701d1511114bfe7e8f60b77034cfc41bc6b4bc23` |
| HTML bài 3.17 | `93e1622552355463e5854a76a4013fb1b0332c430496da189a056c40548be073` |

Manifest lưu dấu vân tay của bộ dựng, font, token, dữ liệu bước và ảnh xuất. Chạy lại kiểm tương ứng nếu các đầu vào đổi. Ghi nhận tác giả theo phiên Codex này. Hai lượt reviewer có cấu hình trong prompt, còn log token theo vai và số lần đọc chưa có số đo chuẩn hóa.
