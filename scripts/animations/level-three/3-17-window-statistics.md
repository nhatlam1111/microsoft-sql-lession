# Storyboard 3.17 · Thống kê cửa sổ

Mã dự kiến `3-17-window-statistics`. Người học nhìn hai dòng có giá trị 20 và giải thích vì sao chúng có cùng tỷ lệ tích lũy, cùng vị trí tương đối, rồi chỉ được cách xác định hai ngưỡng phân vị 75%. Bài 3.17 hiện là đề cương. Mẫu này dùng bốn giá trị giả định `10, 20, 20, 40`, tách khỏi tình huống lương của bài. Chờ câu SQL, tập dữ liệu và kết quả của bài được kiểm trước khi gắn GIF lên site.

Đọc từ trên xuống theo `ViTriGoc`. Dùng khóa 1, 2, 3, 4 cho bốn dòng. Hai giá trị 20 đứng yên ở vị trí 2 và 3. Dải bên cạnh bảng đánh dấu vị trí trong cửa sổ sắp theo `GiaTri`. Giữ đúng giá trị khi dải đổi điểm nhấn. Đoạn SQL đang áp dụng luôn ở trên bảng.

## Cảnh

| Giây | Trước chuyển động | Khi thay đổi | Khung dừng |
|---|---|---|---|
| 0–2,5 | Hiện đủ bốn dòng nguồn và nhãn “Dữ liệu minh họa”. | Ghim khóa 2 và 3, kẻ một khung ôm cả hai giá trị 20. | Cả bốn khóa giữ nguyên, hai dòng 20 cùng nhóm giá trị. |
| 2,5–5,5 | Ghim dòng khóa 2. Cột `TyLeTichLuy` đang trống. | Khoanh ba dòng có giá trị ≤ 20, rồi ghi `3/4` vào đúng hai dòng 20. | Giữ `1/4, 3/4, 3/4, 4/4` cạnh các khóa tương ứng. |
| 5,5–8,5 | Giữ khung quanh hai giá trị 20. Mở cột `ViTriTuongDoi`. | Gán cùng hạng 2 cho hai dòng. Chuyển dấu ở vị trí 2 sang phép tính `(2 − 1) / (4 − 1)`. | Giữ `0, 1/3, 1/3, 1`. Hai dòng 20 vẫn có cùng kết quả. |
| 8,5–11,5 | Trên dải vị trí, ghi bốn điểm `1, 2, 3, 4` và bốn giá trị tương ứng. | Đánh dấu vị trí `1 + (4 − 1) × 0,75 = 3,25`. Nối vị trí 3 có giá trị 20 và vị trí 4 có giá trị 40 tới dấu một phần tư đoạn. | Hiện `20 + 0,25 × (40 − 20) = 25` dưới nhãn `PERCENTILE_CONT`. |
| 11,5–14,5 | Giữ dải bốn vị trí. Chuyển điểm nhấn sang `PERCENTILE_DISC`. | Theo tỷ lệ tích lũy, dừng ở giá trị đầu tiên có tỷ lệ ≥ 0,75. Nối hai dòng 20 cùng tỷ lệ 0,75 về đúng một giá trị ngưỡng 20. | Bảng vẫn đủ bốn dòng. Hai cột phân vị lặp `25` và `20` trên mọi dòng vì cùng một cửa sổ. |
| 14,5–18 | Giữ cả bảng và hai ngưỡng. | Dừng để người học đối chiếu dòng 2 với dòng 3. | Đọc được hai dòng 20 và hai ngưỡng `25`/ `20` trước khi lặp. |

## Kết quả dừng

| ViTriGoc | GiaTri | TyLeTichLuy | ViTriTuongDoi | NguongLienTuc | NguongRoiRac |
|---:|---:|---:|---:|---:|---:|
| 1 | 10 | 0,25 | 0 | 25 | 20 |
| 2 | 20 | 0,75 | 1/3 | 25 | 20 |
| 3 | 20 | 0,75 | 1/3 | 25 | 20 |
| 4 | 40 | 1 | 1 | 25 | 20 |

Dùng cùng mã màu cho hai dòng 20 và dấu gạch kiểu khác nhau cho hai phép chọn ngưỡng. Ở 720 px, cần đọc rõ `3,25`, dấu `≥` và hai cặp `0,75`/ `1/3` ở khung dừng. Khi dựng chính thức, giữ thứ tự, nhãn phạm vi, công thức và bảng kết quả của câu SQL đã duyệt trong bài.

## Phép đối chiếu trên dữ liệu giả định

Chạy trong phiên SQL Server chỉ đọc bằng bảng `VALUES`. `PERCENT_RANK` trả `0.3333333333333333` cho hai dòng 20. Bảng trên dùng `1/3` để giải thích. Dấu phẩy trong phần diễn giải là cách viết số thập phân tiếng Việt.

```sql
SELECT x.ViTriGoc, x.GiaTri,
  CUME_DIST() OVER (ORDER BY x.GiaTri) AS TyLeTichLuy,
  PERCENT_RANK() OVER (ORDER BY x.GiaTri) AS ViTriTuongDoi,
  PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY x.GiaTri) OVER () AS NguongLienTuc,
  PERCENTILE_DISC(0.75) WITHIN GROUP (ORDER BY x.GiaTri) OVER () AS NguongRoiRac
FROM (VALUES (1, 10), (2, 20), (3, 20), (4, 40)) AS x(ViTriGoc, GiaTri)
ORDER BY x.ViTriGoc;
```
