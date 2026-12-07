# Kiểm lại finding đợt 5 — cảnh tự kết 3.7

**ADDRESSED** trong phạm vi finding gốc: trước khi chuyển hai cặp, source hiện thêm cảnh ON với cả hai `links` và toàn bộ `accepted`; cảnh trước đó vẫn riêng NV005 → NV004. Ảnh tĩnh xuất `step-2-2.png` thể hiện hai đường nối qua `nv.MaQuanLy` → `ql.MaNV`: NV005 → NV004 và NV001 → NV005; dòng NV004 bên trái không có cặp giữ màu trung tính. Lời trên hình cũng gọi tên cả hai cặp. Vì vậy người học có thể phân biệt hai quan hệ trước cảnh chuyển.

Bằng chứng tự kiểm: đọc `.superpowers/sdd/2026-12-04-tao-lai-gif-chuong-2-3/task-5-fix-1-diff.txt`, source và xem ảnh tĩnh đã xuất. Giải mã GIF bằng Pillow trong bộ nhớ: frame 18 ở 7300 ms giống từng pixel RGB với `step-2-2.png` (sai khác trung bình 0); GIF có 83 frame, tổng 31170 ms. Hai file GIF và ảnh tĩnh ở thư mục `temp/gif-dot-5/3-7-self-join` có hash trùng bản `public` tương ứng. Không ghi thêm ảnh hoặc sửa report gốc.

- SHA-256 source `3-7-self-join.mts`: `dd9b4dee328dbb09a41732c50ad63e57ee20d54b2569371c1f3eab7e391c1813`.
- SHA-256 GIF: `24d8cc0f0b499bc0066b35c6ee30f22ace9368765d5ae114845583841e268214`.
- SHA-256 `step-2-2.png`: `366e0b3bdbed38c13e0c1aeafb6cd01886a11a3b142f3e4a65a02f36f16a3c98`.

Điều phối báo đã chạy `npm test -- tests/animation-level-three-unit.test.ts tests/animated-flow.test.ts` sau sửa, 42/42 đạt; reviewer không tự chạy và chưa đối chiếu log/hash của lần chạy. Điều phối cũng báo có kiểm browser bốn unit ở đợt gốc, nhưng chưa có evidence chi tiết để kết luận cho bản sửa này. Kiểm lại này chỉ xử lý finding hai cặp: không xem toàn vòng và mọi khung giữa GIF, không tự kiểm UI/HTML/API/SQL live, không kết luận các gate nghiệm thu khác. Report gốc vẫn giữ nguyên.
