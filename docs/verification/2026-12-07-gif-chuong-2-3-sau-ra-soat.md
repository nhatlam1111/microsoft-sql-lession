# Nghiệm thu GIF chương 2–3 sau rà soát

Bản dựng local có 36 GIF trên 27 bài, 148 bước và 212 ảnh theo bước. Trang 3.17 hiển thị đề cương. Storyboard 3.17 lưu riêng trong nguồn. Đã xuất lại 36 bộ ảnh với phụ thuộc mới. Sáu GIF có nội dung động thay đổi. 30 GIF còn lại giữ nguyên SHA-256. [Kế hoạch sửa](../superpowers/plans/2026-12-06-gif-chuong-2-3-sua-sau-ra-soat.md) · [Kiểm kê phiên bản cuối](2026-12-06-gif-chuong-2-3-inventory.json).

## Cảnh 3.3 và JOIN

- **3.3.** Các ảnh và bảng chi tiết lấy cùng 23 hồ sơ từ bước WHERE. Dòng NV020 bị lọc. KD có 13 và IT có 10. Cảnh đếm tách hai nhóm, giữ dấu +1 cạnh từng mã, mở đủ sáu nhóm rồi chỉ giữ `KD | 13` qua `HAVING COUNT(*) > 10`. GIF cuối dài 65,50 giây. Ở 12,35 giây, dòng đang chuyển `KD | NV013 | Đang làm` đọc được ở 720 px. Khi dòng đi qua, một phần chữ của các dòng nền bị che thoáng qua rồi đọc lại được ở khung dừng. Kiểm ảnh cắt xác nhận nhãn KD hiện ở cả ba khung từng được báo mất. [Review gốc](../reviews/2026-12-06-gif-sua-ra-soat-3-3.md) · [Kiểm lại](../reviews/2026-12-06-gif-sua-ra-soat-3-3-kiem-lai.md).
- **3.4–3.7 và 3.15.** Trong lúc chuyển từng cặp, tiêu đề và phạm vi của bảng đích nằm trên dải riêng. Kiểm hình học 182 khung chuyển động, gồm 88 khung đi ngang vùng bảng đích. Review giải mã lại các mốc 8,98 giây ở 3.4, 17,79 giây ở 3.6 và 13,93 giây ở 3.15, đọc được cặp đang chuyển và khóa tại hàng đích. Ở 3.5, `NULL` hiện khi hồ sơ không có cặp tới đích. Ở 3.7, lần được mã quản lý NV004 của NV005. [Review gốc](../reviews/2026-12-06-gif-sua-ra-soat-tich-hop.md) · [Kiểm lại](../reviews/2026-12-06-gif-sua-ra-soat-tich-hop-kiem-lai.md).

## Kiểm theo lớp

| Phạm vi | Kết quả |
|---|---|
| Bộ dựng | Một tệp palette được cả hai chương nạp và khóa trong manifest. Đổi token thử buộc các bộ liên quan báo lỗi thời. Chặn một font tiếng Việt khiến renderer dừng trước khi chụp. Kéo cảnh FROM dài thêm hai giây vẫn lấy đúng ảnh nguồn, lọc, chọn cột và bí danh của 2.1–2.3. |
| SQL chỉ đọc | Qua 7 lượt kiểm câu chính và các bước của 3.3. Bốn lượt bổ sung xác nhận đủ 23 hồ sơ KD/IT, 16 dòng lương qua lọc và hai tập 20 đơn nguồn. Nội dung câu SQL và YAML bài tập giữ theo phiên bản đã duyệt. |
| Ảnh đã giải mã | Cả 36 GIF có khung mở khớp bìa, 212 ảnh theo bước khớp khung GIF và toàn bộ file khớp manifest. Số bước và ảnh giữ nguyên sau khi tích hợp. |
| HTML và Chrome | Kiểm đủ 36 trình phát và 148 bảng kết quả theo bước. Hai bảng thành viên KD/IT trong 3.3 khớp từng dòng. Thử phát, dừng, phát lại, bàn phím, giảm chuyển động, tắt JavaScript, lỗi tải và thử lại. Ở chế độ mobile 390 px trên trang nguyên vẹn, mở bảng cuối bằng bàn phím và mở ảnh gốc rộng 1080 px ở đủ 36 trình phát. |
| Bộ kiểm repo | 673/673 test trong 72 tệp. Astro check có 0 lỗi, 0 cảnh báo và 10 gợi ý. Build dựng 204 trang. `check:dist` duyệt 286 trang và 4.764 liên kết. Đi từ trang chủ tới đủ 28 bài chương 2–3. |

[Bằng chứng thử đổi token, chặn font và tăng thời lượng](2026-12-06-gif-sua-bo-dung.md) · [Review tích hợp bản cuối](../reviews/2026-12-06-gif-sua-ra-soat-ban-cuoi.md) · [Kiểm kê và hash log](2026-12-06-gif-chuong-2-3-inventory.json).

Ảnh đối chiếu và log chi tiết lưu local ở `temp/gif-fix`. SHA-256 của cả năm GIF JOIN trong `join/round-three` khớp chính xác bộ xuất trong `public`. Kiểm màn hình hẹp dùng Chrome giả lập mobile ở 390 px.
