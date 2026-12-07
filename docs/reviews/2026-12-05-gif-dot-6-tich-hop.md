# Review tích hợp GIF đợt 6 — 3.8–3.10

## Kết luận theo phạm vi được kiểm

- **Đáp ứng yêu cầu nội dung hình ở các mốc đã xem:** không phát hiện sai lệch trọng yếu; hai nhánh UNION, phép giữ/bỏ trùng, IN và hai ô COUNT theo khóa đều nhất quán với dữ liệu bàn giao. Không suy rộng thành nghiệm thu toàn bộ kiểm phát hành.
- **Chất lượng:** không có finding cần sửa có căn cứ trong phạm vi source và các khung đã chọn. Giải thích giữ được phân biệt dữ liệu trích/toàn bộ, thứ tự logic/thực thi thật và phạm vi nghiệp vụ. Chưa kết luận chất lượng toàn bộ chuyển động/UI vì chưa tự chạy tương tác hoặc xem liên tục.

## Đối chiếu source và dữ liệu

Đã đọc ba MDX, YAML, các source dựng `union-story.mts`, `3-9-subquery-in.mts`, `3-10-scalar-subquery.mts`, `branch-story.mts`, `render-level-three.mts` và diff được giao; không đọc seed/report reviewer cũ. Dữ liệu SQL do lượt cha bàn giao `temp/gif-batches-5-7-integration/sql-live-8-9-10.json` có SHA-256 `23e8a5fc455dd8f104cf5617ce2998e89904258f2ac92ec5fdc2662d70a9b33e`: nhánh 9 và 76, UNION 41, ALL 85; NV005 có một dòng ở mỗi nhánh và hai trong ALL; NV017 có 19 ở nhánh chấm công, 19 trong ALL và một trong UNION. IN có 9 hồ sơ, NV005 có và NV001 không; COUNT cho NV021 = 3 và NV047 = 0 trong 48 dòng. Không tự chạy SQL, và đối chiếu này chỉ xác minh các giá trị/tổng nêu trên, không chứng minh mọi ô hoặc mọi truy vấn phụ.

Source cảnh IN lấy danh sách hiển thị từ các dòng sau lọc ngoài; với dữ liệu bàn giao, chín mã đầu ra trùng chín mã nhánh đơn, do đó minh họa hiện tại đúng. Nếu dữ liệu/câu truy vấn đổi, cần đối chiếu trực tiếp danh sách câu con, đặc biệt khi có mã lặp hoặc không có hồ sơ ngoài khớp. Source scalar đưa 3 và 0 vào đúng hàng trước khi thu MaPB; `ORDER BY` sắp toàn bộ kết quả logic, hình chỉ sắp phần trích có nhãn. Hai ví dụ scalar trả nhiều dòng/nhiều cột vẫn hiện trong phần Hay nhầm; EXISTS là đoạn điều kiện thay thế riêng.

## Bằng chứng hình, HTML và giới hạn

SHA-256 bốn GIF public lần lượt `37541c05e0c350211ccf81d51836696d1642648218339a6e66603bc8a9a951c9`, `b558edb743a0621990e0c6840c66c5e2578e665a7ffc77a91da24de42aa6f2ea`, `1404d7211e76901bac6b5fa274a4f7c996089d81cb873418b06ee0583e3f3736`, `99dbe6f96c99a89671b530658f851f53b83acf87a54708f7533ceda5d2bc324a`, khớp `decoded.json` và snapshot được giao. Đã xem các contact sheet 720 px tại `temp/gif-dot-6/decoded/` gồm cảnh đầu, giữa, cuối: UNION chồng hai nguồn rồi bỏ hai bản lặp trong phần trích; ALL giữ; IN đánh dấu NV005/NV001; scalar ghim từng mã, nhận 3/0 rồi thu cột và sắp. Đây là ảnh trích đã giải mã do tác giả chuẩn bị; chưa tự giải mã lại, xem liên tục hay đối chiếu tất cả poster/still với GIF.

Đọc `dist/bai/3-8-union-gop-danh-sach/index.html`: cả hai đường dẫn GIF hiện diện, bốn bảng có nhãn `Đầu vào bước 3` tổng cộng cho hai unit. Chưa tự chứng minh điều khiển độc lập, hành vi bàn phím, 390 px, tắt JS, giảm chuyển động hay lỗi ảnh; HTML không chứng minh UI. Log tác giả ghi build 204 trang, 170 test pass và check:dist OK; đây là kết quả được bàn giao, không phải lệnh reviewer chạy. Chưa kiểm toàn bộ liên hệ hash build/phụ thuộc ngoài các hash ghi ở trên; kiểm lại khi source/dữ liệu/font/encoder thay đổi.

## Tiền đề từng đề và tự kiểm

Tôi đã đọc toàn bài và đề, đối chiếu vị trí giải thích; do lần đọc toàn văn có chứa answer trước khi cô lập từng đề, không thể xác nhận đã tự giải tất cả đề **trước** khi thấy đáp án. Bảng sau là kiểm tiền đề sau khi đọc, không thay thế quy trình độc lập đó.

| Đề | Tiền đề có trong phần bài trước đề |
|---|---|
| 3.8-1 | Hai nhánh, UNION bỏ trùng và ORDER BY cuối; lọc kỳ từ kiến thức trước. |
| 3.8-2 | UNION ALL giữ từng lần, khóa BangLuong theo kỳ–mã giải thích hai lần. |
| 3.8-3 | Chọn nhãn Unicode theo vị trí, trùng toàn bộ cột và sắp tên cột chung. |
| 3.9-1 | IN nhận câu con một cột, lọc đơn và giữ mỗi hồ sơ một lần. |
| 3.9-2 | EXISTS, điều kiện liên hệ và AND ngoài/câu con được giải thích ở Vận dụng. |
| 3.9-3 | NOT EXISTS, liên hệ và giới hạn kỳ trong câu con được giải thích ở Vận dụng. |
| 3.10-1 | COUNT theo mã, điều kiện trong câu con và 0 trên tập rỗng. |
| 3.10-2 | SUM theo mã, điều kiện phạm vi và NULL khi rỗng trong Vận dụng. |
| 3.10-3 | MAX theo mã, lọc ngày trong câu con và NULL khi rỗng trong Vận dụng. |
| 3.8 tự kiểm 1–3 | UNION/ALL, trùng toàn bộ cột, vị trí/kiểu và ORDER BY trong Cấu trúc/Vận dụng. |
| 3.9 tự kiểm 1–3 | Một cột IN; EXISTS liên hệ; NOT EXISTS chỉ trong phạm vi đã lọc ở Cấu trúc/Vận dụng. |
| 3.10 tự kiểm 1–4 | Một cột/tối đa một dòng; COUNT rỗng; thiếu liên hệ; SUM rỗng ở Cấu trúc/Vận dụng/Hay nhầm. |

Giới hạn: nguồn và tài nguyên khóa tại snapshot, không sửa sản phẩm/test/Git và không tự chạy SQL/API. Kết quả này không khẳng định đã xác minh model/effort thực tế hoặc quyền push/deploy.
