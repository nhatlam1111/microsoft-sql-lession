# Review độc lập tích hợp đợt 10b · bài 3.19

## Kết luận và phạm vi

Không phát hiện lỗi nội dung hoặc sai lệch có căn cứ trong phạm vi source, ba câu SQL và các khung ảnh được giao. Đây không phải xác nhận toàn bộ kiểm phát hành hoặc giao diện. Reviewer được giao `gpt-6.1-terra`, effort `high`, `fork_turns: none`; không có bằng chứng công cụ để tự xác minh model thực tế.

## Tiền đề từng đề và câu tự kiểm

| Đề | Cách tự xác định trước khi đọc đáp án | Tiền đề trong phần luôn hiện |
|---|---|---|
| 4-6-1 | Nhóm số xuất hiện nhiều hơn một lần, dùng CTE và INNER JOIN lấy hồ sơ, xếp mã. | Mục “Nhóm trùng khác các hồ sơ mang giá trị trùng” giải thích nhóm và kết lại hồ sơ, không kết luận cùng người. |
| 4-6-2 | Giữ mọi hồ sơ, nhóm phòng và cộng 1/0 theo điều kiện thiếu. | Mục “Quy ước thiếu, sai ngày và cách đếm theo luật” giải thích NULL, TRIM, SUM/CASE, phòng có 0 và phạm vi phòng có hồ sơ. |
| 4-6-3 | Đếm hồ sơ thuộc nhóm trùng, hồ sơ thiếu email và hợp đồng đảo ngày bằng ba nhánh UNION ALL. | Cùng mục giải thích đơn vị từng nhánh, nhánh 0, bí danh và không cộng thành số người. |

Năm câu tự kiểm đều có tiền đề và câu trả lời: `SoHoSo = 2` là hai hồ sơ trong một nhóm; NULL cần IS NULL bên cạnh TRIM; ngày bằng hoặc NULL không khớp dấu `<`; giữ đầu vào để phòng không thiếu vẫn có nhóm; và số theo luật không phải số người riêng biệt.

## Phần giữ được

Ba unit nối đúng câu SQL → luồng → lý do → Result. Cảnh nhóm có đủ NV015 và NV038, NV016 là đối chứng; kết quả là một nhóm có hai hồ sơ. Ảnh che tám chữ số đầu và nói rõ đang che; bước SELECT/ORDER BY và Result trong MDX giữ giá trị đầy đủ của SQL. Cảnh email giữ NV044/VH và NV045/KD với NULL, không biến chuỗi rỗng hoặc toàn dấu cách thành dữ liệu thực tế. Cảnh hợp đồng giữ mã, nhân viên và hai ngày của HD2025-003; ngày kết thúc đứng trước ngày bắt đầu. Các cảnh cuối dùng đúng đơn vị nhóm, hồ sơ và hợp đồng.

## Bằng chứng và giới hạn

- **Source:** đọc toàn bài, YAML, ba nguồn cảnh và phiếu cảnh; đối chiếu diff được giao. Tự giải các đề từ phần đề riêng trước khi xem YAML. Không sửa bài, test, SQL hay Git.
- **SQL:** không tự chạy SQL/API. Tự so ba câu trong MDX với tập SELECT gốc được giao: nguyên văn khớp, số dòng 1/2/1, không bị cắt. Tập SELECT bổ sung cho 48 hồ sơ, 47 nhóm, 55 hợp đồng và thành viên NV015/NV038; hash hai tập khớp chứng cứ JSON công khai. Kết quả email và hợp đồng cũng khớp MDX. Đây là kiểm lại bằng chứng có sẵn, không phải tự xác minh kết nối live hoặc trạng thái dữ liệu hiện tại.
- **Ảnh:** tự xem chín bảng khung mẫu 720 px đã giải mã, gồm khung chuyển và cuối của ba unit. Có thể lần mã, giá trị và đơn vị trong những khung được xem. Không tự xem toàn bộ vòng, kiểm pixel poster/ảnh tĩnh hay kiểm manifest.
- **HTML/build:** chưa tự kiểm HTML build hoặc chạy test/build; bằng chứng tác giả tại `docs/verification/2026-12-06-gif-dot-10b.md` ghi kết quả riêng và hash MDX/YAML khớp các prefix hiện tại. Không suy từ source thành kiểm HTML.
- **UI:** không tự thử trình duyệt, 390 px, bàn phím, tắt JavaScript, giảm chuyển động, lỗi tải hay điều khiển độc lập. Bằng chứng UI của bản build trước có thể khác sau sửa bố cục; cần đánh giá theo bản tương ứng. Không suy Ready là kiểm kỹ thuật hay quyền push.
