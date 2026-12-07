# Kế hoạch sửa GIF chương 2–3 sau rà soát

> Thực hiện từng đợt bằng superpowers:subagent-driven-development hoặc superpowers:executing-plans. Đánh dấu từng mục khi đã có bằng chứng nghiệm thu.

**Mục tiêu.** Người học đọc được các dòng và nhãn khi dữ liệu chuyển động. Bộ dựng dùng một nguồn token, báo khi font tải lỗi và xuất đúng ảnh tĩnh sau khi đổi thời lượng.

**Cách làm.** Sửa các cảnh đã xác nhận trên bản xem thử. Sửa bộ dựng và chạy các ca tái hiện cô lập. Sau đó xuất các bộ ảnh bị ảnh hưởng trong cùng lượt tích hợp và đối chiếu GIF, HTML, UI của bản dựng.

**Công cụ.** Node, Playwright/Chrome, Python/Pillow, Astro, Vitest và MCP Azure SQL chỉ đọc.

**Căn cứ.** [Quy ước §2.6a, §3, §4.4–4.5](../../quy-uoc.md), [kế hoạch 10 đợt](2026-12-04-tao-lai-gif-chuong-2-3.md), [review 2.1–3.7](../../reviews/2026-12-06-gif-ra-soat-2-1-3-7.md), [review 3.8–3.19](../../reviews/2026-12-06-gif-ra-soat-3-8-3-19.md) và [review bộ dựng](../../reviews/2026-12-06-gif-ra-soat-bo-dung.md).

## Phát hiện cần xử lý

| Ưu tiên | Hiện tượng đã đối chiếu | Tác động |
|---|---|---|
| P2 · 3.3 | Tại 11,95 s và 23,55 s, vùng đọc 720 px phải chứa 23 dòng chi tiết, các dấu +1 và hai dòng đếm. Source dựng ghép thêm danh sách mã ngoài dữ liệu bước. SQL chỉ đọc xác nhận đủ 23 mã, với KD 13 và IT 10. | Khó lần phép đếm trên hoạt ảnh. Hai nơi khai báo dòng dễ lệch khi cập nhật. |
| P3 · 3.4–3.7 và 3.15 | Các ô đi vào bảng đích che tiêu đề hoặc nhãn phạm vi. Mốc thấy lỗi gồm 3.4 ở 9,0 s, 3.5 ở 6,44–6,54 s và 11,72 s, 3.6 ở 6,72 s và 16,05 s, 3.7 ở 9,74 s, 3.15 ở khoảng 6,95 s. | Khó theo từng cặp và số dòng đã tới khi đang chuyển. Khung dừng thể hiện đúng số cặp và giá trị. |
| P2 · 2.1–2.9 | Chín bộ chương 2 lấy màu từ `single-table-scene.css`. Chỉ 27 bộ chương 3 khóa `select.css`. Đổi token chuẩn sẽ bỏ sót chín bộ chương 2 khi kiểm lỗi thời. | Có thể đóng gói hai bảng màu trong cùng bản dựng dù mọi manifest qua kiểm. |
| P2 · Bộ dựng | Khi chặn WOFF tiếng Việt trong bản thử cô lập, `document.fonts.ready` vẫn hoàn tất và bước chụp tiếp tục dù font ở trạng thái `error`. | Có thể xuất ảnh dùng font thay thế và ghi manifest hợp lệ, ảnh hưởng độ rộng cột và khả năng đọc dấu. |
| P2 · 2.1–2.3 | Khi kéo cảnh FROM của 2.1 từ 600 lên 2.600 ms trong bản thử, mốc cố định 3.450 ms rơi vào bảng còn `GioiTinh`. Ảnh tĩnh vẫn được gắn mô tả đã thu cột. | Một lần sửa thời lượng có thể làm ảnh tĩnh lệch bước. |

Các cảnh dày của 3.15, 3.16 và 3.18 được dùng làm ca kiểm thị giác khi xuất lại. Lượt xem chưa xác nhận chữ bị cắt hoặc sai số trong các cảnh đó. Bài 3.17 giữ phạm vi storyboard dành cho đề cương theo kế hoạch 10 đợt.

## Đợt 1 — Sửa cảnh 3.3 và JOIN

- [x] **Lưu khung tái hiện.** Giải mã 3.3 tại 11,95 s và 23,55 s, cùng các mốc JOIN trong bảng phát hiện. Lưu khung trước, giữa và sau tại 720 px. Xác định khung sau sửa bằng cảnh và trạng thái, vì thời lượng có thể khác.
- [x] **Gắn các thành viên 3.3 vào dữ liệu bước.** Sửa [MDX 3.3](../../../src/content/lessons/3-3-having-loc-sau-khi-gop.mdx), [FlowStep và checkFlow](../../../src/lib/run-flow.ts), [HTML của bước](../../../src/components/lesson/AnimatedFlow.astro) và [kịch bản 3.3](../../../scripts/animations/level-three/3-3-having.mts). Khai báo `animationRows` là tập dòng minh họa tùy chọn, cùng cột với bước WHERE, chứa đủ 23 dòng KD/IT. Dùng tập đó cho cảnh và bảng đối chiếu nhóm, giữ giới hạn của bảng mẫu thông thường. Cảnh nguồn ghép thêm NV020 từ bước FROM. Kiểm tập minh họa có mã duy nhất, tách đúng 13/10, là phần trích của 45 dòng qua lọc. Viết ca đỏ cho mã trùng, thiếu một mã hoặc sai nhóm trước khi thay nguồn dựng.
- [x] **Làm rõ phép đếm.** Dành một nhịp đọc cho từng nhóm để người xem theo đủ mã, dấu +1 và dòng tổng. Chỉ ra cách hai nhóm đã đếm nhập vào bảng sáu nhóm. Ở 720 px, reviewer đọc được mã đầu/cuối và đếm được các dấu +1 thành 13 hoặc 10. Xác nhận NV020 bị lọc, điều kiện `> 10` loại IT và bảng cuối là KD với `SoHoSo = 13`. Chạy lại câu SELECT kiểm 23 mã.
- [x] **Sửa di chuyển của JOIN.** Bảo vệ vùng chữ của tiêu đề và nhãn bảng đích trong [bộ vẽ dùng chung](../../../scripts/animations/level-three/scene.html). Chỉnh đường đi hoặc tách nhịp trong kịch bản khi các ô chuyển cùng lúc che mất mã cần lần. Chụp lại khung nội suy tại năm bài đã thấy lỗi. Kiểm 3.4 giữ đúng tên phòng. Ở 3.5, ba cặp khớp đến trước, nhãn đổi số khi dòng tới và `MaHD` hiện `NULL` sau khi NV048/NV047 vào bảng. Ở 3.6, kiểm cả lần kết hợp đồng và lần kết lương theo kỳ. Ở 3.7, lần được NV005 sang mã quản lý NV004. Ở 3.15, lần được cột `MaPB` về đúng dòng gồm mã nhân viên và kỳ lương.
- [x] **Dựng bản xem thử.** Chạy `node scripts/animations/render-level-three.mts 3-3-having temp/gif-fix/3-3-having`, lặp với `3-4-inner-join`, `3-5-left-join`, `3-6-multi-join`, `3-7-self-join` và `3-15-window-aggregate`. Lưu mốc trước/sau đã giải mã. Khi sửa bộ vẽ chung, đối chiếu thêm cảnh hai nhánh 3.8. Dùng test luồng và nội dung liên quan để kiểm ảnh hưởng tới 3.3.

## Đợt 2 — Sửa bộ dựng và ảnh tĩnh

- [x] **Dùng cùng nguồn màu.** Tách palette dùng chung ở `scripts/animations/animation-palette.css` để [single-table-scene.css](../../../scripts/animations/single-table-scene.css) và [select.css](../../../scripts/animations/select.css) cùng nạp. Giữ thông số layout theo scene. Khai báo tệp palette là đầu vào của ba renderer 2.1–2.3, [render-table-flow.mts](../../../scripts/animations/render-table-flow.mts) và [render-level-three.mts](../../../scripts/animations/render-level-three.mts). Trỏ §2.6a và hướng dẫn dựng tới tệp palette mới. Trong bản thử cô lập, đổi một token đang dùng. Các bộ 2.1, 2.9 và một unit chương 3 phải báo cũ. Dựng lại, kiểm qua manifest và đọc pixel ở vùng đổi màu để chứng minh màu và dấu vân tay cùng đổi.
- [x] **Dừng khi font tải lỗi.** Sửa [render-preview.mjs](../../../.agents/skills/sql-course-gif/scripts/render-preview.mjs) và đồng bộ bản tương ứng trong `.claude/skills` nếu có. Nạp rõ face UI/Code với mẫu chữ Latin và tiếng Việt rồi xác nhận trạng thái trước khi chụp. Dùng Playwright chặn một WOFF đang dùng. Renderer phải báo đúng font/subset lỗi và không tạo bộ xuất hợp lệ trong thư mục đích thử nghiệm. Bỏ chặn, dựng và xem dấu, dấu nháy SQL và chữ số cuối trong ảnh giải mã.
- [x] **Neo ảnh tĩnh theo trạng thái.** Sửa [render-select.mts](../../../scripts/animations/render-select.mts), [render-where.mts](../../../scripts/animations/render-where.mts), [render-conditions.mts](../../../scripts/animations/render-conditions.mts) và timeline của cảnh tương ứng. Tra khung đã ổn định theo trạng thái nguồn, lọc, chọn hoặc đổi bí danh. Trong bản thử, kéo FROM từ 600 lên 2.600 ms. `select.png` vẫn có đúng MaNV, HoTen, NgayVaoLam và `aliases.png` vẫn có ba bí danh. Ở 2.2, ảnh sau WHERE còn ba dòng KD. Ở 2.3, ảnh sau lọc giữ NV003 và NV043. Đối chiếu cả alt. Chạy ba script kiểm cảnh chương 2 trong [hướng dẫn dựng](../../../scripts/animations/README.md#kiểm-sau-khi-dựng).

## Đợt 3 — Xuất bộ site và kiểm tích hợp

- [x] **Xuất theo danh sách phụ thuộc.** `render-preview.mjs` nằm trong cả 36 manifest. Dựng 9 bộ chương 2 bằng các lệnh npm trong hướng dẫn và 27 bộ chương 3 bằng `node scripts/animations/render-level-three.mts <mã>`. Lấy mã từ [kiểm kê](../../verification/2026-12-06-gif-chuong-2-3-inventory.json). Kiểm đủ tệp và rà ảnh khác ngoài ảnh hưởng dự kiến. Cập nhật kiểm kê bằng phiên bản vừa kiểm.
- [x] **Kiểm ảnh và UI.** Giải mã từng GIF. Xác nhận ảnh bìa khớp khung mở, ảnh theo bước khớp khung mã hóa và mỗi bước có ảnh. Xem ảnh động ở 720 px và khung giữa các thao tác đã thay đổi. Trên bản preview, thử dừng, phát lại, bàn phím, giảm chuyển động, tắt JavaScript, lỗi tải/thử lại và điều khiển độc lập ở trang nhiều GIF. Ở 390 px, mở bảng cuối bằng bàn phím, cuộn để thấy giá trị và mở ảnh gốc rộng 1080 px.
- [x] **Chốt gói kiểm.** Chạy tuần tự `npm test`, `npm run check`, `npm run build`, `npm run check:dist`. Kiểm đủ 28 trang tới được từ trang chủ, 36 player có ID riêng và 3.17 hiển thị đề cương. Kiểm API theo §4.4 nếu đổi SQL, dữ liệu bài tập hoặc runner. Review 3.3 và review tích hợp bộ dựng theo §4.5 bằng Terra/high ngữ cảnh mới. Lưu report gốc, mốc ảnh và dấu vân tay phiên bản.

## Kết quả triển khai

Đã chốt cả ba đợt trên bản dựng local. Hồ sơ nghiệm thu ghi kết quả từng lớp, mốc kiểm lại JOIN, nhận xét còn lại ở khung chuyển động 3.3 và liên kết review độc lập. [Nghiệm thu sau rà soát](../../verification/2026-12-07-gif-chuong-2-3-sau-ra-soat.md).

## Bằng chứng của lượt rà soát

- **Ảnh và định tuyến.** Kiểm HEAD `9d81ff1` cùng thay đổi local. Kiểm kê khớp MDX, manifest và HTML. 28 bài tới được từ trang chủ. Đã giải mã 36 GIF và đối chiếu 36 bìa cùng 212 ảnh theo bước. Reviewer nhóm sau xem 206 cảnh của 20 GIF. Nhóm đầu xem timeline cách 1,5 giây và kiểm riêng khung giữa ở các nhịp ngắn được nêu trong report. Kiểm bổ sung xác nhận nhãn JOIN 3.15 bị che ở khung khoảng 6,95 s.
- **SQL live.** 112 truy vấn chỉ đọc cho 185 lượt đối chiếu câu chính, câu kiểm bước và storyboard 3.17. Kiểm cột, số dòng, giá trị mẫu, số lần xuất hiện và thứ tự ở các bước ORDER BY. Bốn truy vấn bổ sung cho 3.3, 3.15, 3.16 và 3.18 khớp đầy đủ lần lượt 23, 16, 20 và 20 dòng dựng ngoài mẫu HTML. Ở 3.1, đối chiếu theo giá trị số khi API JSON bỏ số 0 tận cùng của phần thập phân.
- **HTML và UI.** Chrome qua 36 player trên 27 bài. Đối chiếu bảng đầu vào/kết quả và tệp tải với MDX/manifest. Đã thử phát, dừng, phát lại, mở chi tiết bằng bàn phím, tắt JavaScript, giảm chuyển động và lỗi tải/thử lại. Ở khung 390 px giả lập mobile trên trang nguyên vẹn, đã mở bảng cuối bằng bàn phím, cuộn tới ô đầu và mở bìa gốc 1080 px cho đủ 36 player. Trang 3.17 có đề cương.
- **Bộ kiểm repo.** 665/665 test và ba check hình học chương 2 qua. Astro check báo 0 lỗi, 0 cảnh báo và 10 gợi ý. Build dựng 204 trang. check:dist duyệt 286 trang và 4.764 liên kết.
- **Giới hạn.** Xem mẫu khung nội suy, câu SQL gắn với GIF, storyboard, HTML và hành vi player. Phạm vi này chưa tái duyệt toàn văn và tiền đề từng đề/YAML ngoài tác động của minh họa. Log local ở `temp/gif-reaudit`. Các report độc lập lưu bằng chứng tái hiện và giới hạn của từng lượt.
