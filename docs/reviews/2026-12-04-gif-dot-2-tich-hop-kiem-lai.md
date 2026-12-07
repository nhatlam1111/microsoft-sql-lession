# Kiểm lại finding P2 — manifest GIF đợt 2

**Kết luận: finding đã được xử lý trong phạm vi ba unit 2.4–2.6.** Mỗi entrypoint truyền chính đường dẫn của mình vào `dependencies`; `render-table-flow.mts` đưa danh sách đó vào `sources` trước khi tính fingerprint. Ba manifest hiện ghi đúng `render-order-top.mts`, `render-null.mts` và `render-distinct.mts` tương ứng. Vì `readAnimation` băm nội dung các nguồn trong manifest, thay đổi nội dung entrypoint sẽ làm fingerprint không còn khớp.

Tự kiểm bằng cách đọc source và manifest, rồi gọi `loadLessonUnits` và `readAnimation` cho ba unit hiện tại: cả ba fingerprint và hash tài nguyên khớp. Hash GIF ghi trong ba manifest trùng các hash được ghi tại lần review trước. Bài kiểm `fingerprints the entrypoint of each site animation rendered by render-table-flow` có trong source test; thông tin kiểm RED trước sửa và GREEN sau sửa là bằng chứng tác giả cung cấp, reviewer không tự chạy lại hoặc tái tạo hai trạng thái đó.

Kiểm lại chỉ xét finding này, không đánh giá lại toàn bộ bộ dựng, nội dung bài, hình, SQL live, HTML hoặc UI. Không mở browser, chạy SQL/API hay thao tác Git. Tài nguyên hoặc source thay sau lượt kiểm này cần được kiểm lại.
