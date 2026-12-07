# Review tích hợp độc lập: JOIN và bộ dựng GIF

Phạm vi: HEAD `9d81ff1` và diff local tại thời điểm xem; đợt 1 phần JOIN (3.4–3.7, 3.15) và đợt 2 theo kế hoạch. Không review 3.3. Đây là review kỹ thuật tích hợp theo tác động, không phải review toàn văn từng bài hay nghiệm thu phát hành. Cấu hình reviewer do công cụ giao; không tự khẳng định đã xác minh model thực tế.

## Lỗi có bằng chứng

**P3 — Các cặp JOIN vẫn chồng nhau khi đi vào bảng ở 3.4, 3.6 và phần còn lại của 3.15.** `scripts/animations/level-three/3-4-inner-join.mts` đưa toàn bộ `moves` của năm cặp vào một cảnh. Khung giải mã 720 px tại 9.000 ms cho thấy các token tên phòng, mã và tên nhân viên chồng hoặc bị bảng che; ở 9.400 ms bảng dừng mới đọc được. Người học khó lần được tên phòng đi cùng đúng hồ sơ trong lúc di chuyển, dù giá trị khi dừng đúng.

Tương tự, `scripts/animations/level-three/3-6-multi-join.mts:66` và `:74` lần lượt chuyển ba cặp hợp đồng và hai cặp lương cùng lúc. Khung 6.720 ms và 16.050 ms cho thấy token chồng/khuất, không thể theo liên tục cặp NV021–HD2024-005 hoặc dòng lương tương ứng. Ở `scripts/animations/level-three/3-15-window-aggregate.mts`, cặp NV007 đầu được tách riêng, nhưng `copies.slice(1).flat()` cho bảy cặp còn lại chạy đồng thời; khung 8.000 ms che/chồng MaPB, mã và kỳ. Bảng dừng vẫn hiện đúng phần trích đã xem. Các hiện tượng này chưa đáp ứng mục tiêu lần từng cặp trong lúc chuyển; đề nghị tách nhịp theo cặp hoặc chọn đường/nhịp khác đủ đọc, rồi kiểm lại khung giữa và khung đến ở 720 px. Phần nhận định cần sửa là khả năng đọc trong chuyển động, không phải kết luận số liệu cuối sai.

Các khung trên nằm trong `temp/gif-fix/join/after/`; đã tự đối chiếu pixel các khung 3.4 tại 9.000 ms, 3.6 tại 6.720 ms và 3.15 tại 8.000 ms với GIF tương ứng trong `temp/gif-fix/integration/out` (giải mã bằng Pillow, resize LANCZOS về 720 px): trùng hoàn toàn. Chúng không phải bằng chứng cho bản được dựng lại sau khi sửa tiếp.

## Điểm đã kiểm và giữ được

- Source `scene.html` đặt tiêu đề/nhãn và ô bảng JOIN ở lớp trên token; tại các khung đã xem tiêu đề và nhãn đọc được. Giải pháp này bảo vệ chữ nhưng chưa giải quyết va chạm giữa các token đang đi cùng lúc.
- 3.5: source chia lần lượt ba cặp NV021, sau đó riêng NV048/NV047; đã xem 6.340, 6.540, 8.750, 10.960, 12.810 và 13.950 ms. Số cặp thay đổi theo nhịp, hai dòng thiếu hợp đồng có `NULL` tại đích. 3.7: source thể hiện NV005 dò NV004; đã xem 9.740, 10.140 và 12.200 ms, khung đích có đúng cặp và giữ riêng nhịp thiếu quản lý. 3.15: cặp NV007–IT được tách đầu tiên; khung đến 7.150 ms giữ mã, kỳ và phòng đúng theo source.
- Kiểm mẫu hồi quy khung 3.8 UNION 10.000 ms, UNION ALL 5.000 ms và 3.1 10.000 ms: không thấy lớp JOIN phá bố cục ở các khung đó. Đây là kiểm mẫu, không xác nhận toàn bộ layout hoặc toàn timeline.
- Ba renderer 2.1–2.3 dùng `render-single-table.mts` lấy `start`/`settled` từ timeline; preview tạo timeline theo tổng thời lượng các frame. Source yêu cầu hai font và hai subset trước chụp; hai bản `render-preview.mjs` có SHA-256 giống nhau `3d0df06ea56d11daf13e00e21cb63783bff8cd8e18c8c64fb455de9abc0a7620`. Palette được import bởi cả hai CSS, ghi trong source renderer; đã tự đọc 36 manifest trong thư mục integration và cả 36 khai báo palette cùng preview.
- Bằng chứng **tác giả**, không phải phép thử độc lập của reviewer: `docs/verification/2026-12-06-gif-sua-bo-dung.md` báo đã chặn WOFF, đổi token, kéo dài FROM và chạy ba kiểm cảnh. Hash bốn nguồn palette, single-table, wrapper và preview tại thời điểm review khớp hash ghi trong hồ sơ. Việc này không tự chứng minh từng lần kiểm đã chạy đúng source; kết luận về probe dựa trên hồ sơ tác giả.

## Giới hạn

Chỉ đọc source, manifest và xem mẫu ảnh GIF đã giải mã như nêu trên; không tự chạy renderer, font/palette/timeline probe, test/build, SQL/API, browser UI hay kiểm HTML. Không chứng minh bàn phím, 390 px, reduced motion, lỗi tải ảnh hoặc tính mới của toàn bộ đầu ra so với mọi phụ thuộc. Không kiểm tiền đề từng đề/YAML vì nhiệm vụ là review tích hợp kỹ thuật ảnh và công cụ, không thay review bài riêng. Cần kiểm lại ảnh và manifest nếu bất kỳ kịch bản, renderer hoặc dữ liệu liên quan đổi.
