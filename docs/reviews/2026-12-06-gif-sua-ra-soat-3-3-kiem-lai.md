# Kiểm lại finding nhãn KD của bài 3.3

**Rút finding 1 trong report gốc:** nhận định mã KD biến mất là sai. Ảnh cắt `temp/gif-fix/integration/3-3-review-key-crop.png` cho thấy rõ KD tại cả ba mốc 34,85 s, 37,85 s và 41,75 s. Lỗi đến từ việc tôi quan sát không chính xác các hình thu nhỏ; xin đính chính và giữ nguyên report gốc để đối chiếu.

Tôi kiểm lại GIF `temp/gif-fix/having/preview/animation.gif` có SHA-256 `211c54b48b36ff61496fa736bbb60ade5248725aa003e676a9c1bb0775189924`, trùng GIF trong report gốc. Giải mã độc lập theo thời gian bằng Pillow: các frame 83, 92, 101 sau khi thu 720 × 727 khớp từng pixel với ba ảnh `it-count-settled.png`, `other-groups-before.png`, `six-groups.png` đã dùng. Nhãn KD có mặt trên hàng 13 ở các mốc đó.

**Finding 2:** các dòng chồng khi GROUP BY tại 12,35 s trong GIF này vẫn giữ nguyên. Bản xem thử sau sửa đang được tác giả xử lý; lượt kiểm lại này chưa xem hoặc kết luận về bản mới.

## Kiểm bản GIF cuối sau sửa chuyển động

Đã xem `public/lesson-animations/3-3-having/animation.gif`, SHA-256 `9f8522ae028b6cf719215a269206614b3093c22b4d888f7427a53187d762328b`, 204 frame, 65.500 ms. Giải mã bằng Pillow, thu về 720 × 727 và đối chiếu pixel xác nhận các ảnh nêu dưới `temp/gif-fix/having/review-after` đúng các frame của GIF này.

**Finding 2 — đã xử lý phần không lần được dòng đang chuyển.** Ở các frame đã xem, mỗi lần chỉ một dòng KD được nhấn mạnh; nguyên dòng NV013, NV016 và NV045 đang di chuyển đọc được, thứ tự và ranh giới nhóm ở khung dừng rõ. Không thấy mất mã đang theo dõi hoặc số liệu ở các khung đối chứng. Không còn nhiều dòng KD cùng chồng như bản trước.

**Quan sát còn lại:** ở `nv013-moving.png` 12,35 s, dòng NV013 che một phần chữ trên các dòng IT nền đang dịch xuống; hiện tượng tương tự tại `nv016-moving.png` 14,25 s và `last-move.png` 21,45 s. Các dòng chi tiết đọc lại được ở khung dừng `group-settled.png`. Đây là giới hạn đọc dòng nền trong lúc chuyển, không phải mất dòng đang theo dõi hay sai kết quả. Mục tiêu kế hoạch nói đọc được dòng khi chuyển động; người phụ trách tích hợp quyết định có cần loại bỏ che tạm thời này theo phạm vi nghiệm thu hay không.

Đối chứng: ở 32,65 s nhóm KD đủ 13 thành viên góp 1; ở 43,05 s dòng KD có số 13 vẫn hiện khi đếm IT. Bảng sáu nhóm ở 49,95 s giữ `KD | 13`; khung cuối 64,95 s là `KD | 13` dưới tiêu đề `MaPB | SoHoSo`. Chỉ kiểm các khung được nêu, không tự chạy HTML/UI hoặc SQL. Tác giả báo regression HTML Astro mục tiêu đã qua; reviewer chưa tự chạy lại.
