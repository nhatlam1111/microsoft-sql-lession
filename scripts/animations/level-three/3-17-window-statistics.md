# Phiếu cảnh 3.17 · Thống kê cửa sổ

Unit `3-17-window-statistics` đọc `query/steps` của [bài 3.17](../../../src/content/lessons/3-17-thong-ke-cua-so.mdx). Khóa dòng là cặp `MaNV/KyLuong`. Sau khi lọc kỳ `2026-09`, hai dòng NV017 và NV039 cùng thực lĩnh 15.693.000 đồng. Kiểm hai mã này qua lọc, tỷ lệ tích lũy và vị trí tương đối, rồi lần dòng thứ ba và thứ tư đến hai ngưỡng P75. Giữ câu SQL trên bảng và tô đúng phần đang dùng.

## Cảnh

| Thời điểm | Trước chuyển động | Khi thay đổi | Khung dừng |
|---|---|---|---|
| 0–2,60 s | Hiện sáu dòng mẫu và kỳ lương | Giữ đủ khóa và số tiền trong lúc đọc nguồn | Sáu dòng trích trong 86 dòng, gồm hai kỳ của NV017 |
| 2,60–8,45 s | Các dòng còn đủ ba cột | Đánh dấu bốn dòng đạt. Gạch rồi thu NV021 tháng 9 sai mã và NV017 tháng 8 sai kỳ | Còn bốn dòng kỳ 2026-09 |
| 8,45–11,65 s | Bốn dòng giữ cùng vị trí | Thu cột kỳ và mở bốn ô chỉ số cạnh mỗi dòng | Mã và thực lĩnh giữ nguyên |
| 11,65–16,80 s | Ghim NV017 và NV039 | Đánh dấu ba mức nhỏ hơn hoặc bằng 15.693.000, nối đến ô tỷ lệ của NV017 | Hai dòng bằng nhau cùng nhận 0,75. Đủ bốn giá trị 0,25, 0,75, 0,75, 1 |
| 16,80–21,95 s | Vẫn giữ hai dòng đồng hạng | Nối mỗi mức thực lĩnh đến ô vị trí của dòng đó | Hai dòng nhận 1/3. Dòng đầu nhận 0, dòng cuối nhận 1 |
| 21,95–28,10 s | Nêu vị trí P75 liên tục 3,25 | Đánh dấu dòng 3 và 4 rồi nối hai đầu vào về ô nội suy | Hiện 16.086.250 ở cả bốn dòng |
| 28,10–33,25 s | Giữ kết quả liên tục và cột tỷ lệ | Đánh dấu hai giá trị tích lũy 0,75 và nối mức đầu tiên đạt ngưỡng | Hiện 15.693.000 ở cả bốn dòng |
| 33,25–37,65 s | Giữ đủ sáu cột | Tô `ORDER BY` cuối câu | NV017 đứng trước NV039. Cả bốn mã và các chỉ số giữ nguyên |

Trong hình, cột vị trí tương đối viết gần đúng `0.3333…`. Kết quả SQL và bảng HTML giữ giá trị trả về. Đọc thử ở 720 px tại 6,30 s, 12,65 s, 23,25 s, 28,09 s và gần cuối vòng lặp. Ở màn hình hẹp, kiểm bảng HTML và liên kết ảnh gốc.

Dựng từ gốc repo bằng `node scripts/animations/render-level-three.mts 3-17-window-statistics`. Cảnh và dữ liệu ở [nguồn dựng](3-17-window-statistics.mts) và [MDX](../../../src/content/lessons/3-17-thong-ke-cua-so.mdx). Khi đổi số liệu hoặc bước, chạy lại các câu đối chiếu trong MDX và xuất lại unit.
