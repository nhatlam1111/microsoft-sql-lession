# Review tích hợp độc lập · 10a · bài 3.18

## Kết luận và finding chặn

**Chưa đủ điều kiện nghiệm thu UI 390 px.** Hồ sơ tác giả `docs/verification/2026-12-06-gif-dot-10a.md`, mục Kiểm giao diện Chrome, ghi: “khung bố cục bài co vùng nội dung về 0 px” ở viewport desktop giả lập 390 px. Sau đó tác giả tách nội dung ra khỏi khung để thử bảng và ảnh. Nếu khung này là đường đọc thực tế ở kích thước đó, học viên không đọc được bài; thử phần tách riêng không chứng minh đường đọc đầy đủ hoạt động. Cần xác định đây là lỗi bố cục thật hay hạn chế của cách giả lập; kiểm lại trang nguyên vẹn ở viewport hẹp, lần khóa qua ảnh gốc hoặc bảng HTML, rồi lưu bằng chứng. Đây là kết luận về **thiếu kiểm nghiệm thu UI**, chưa khẳng định nguyên nhân hay lỗi production. Không tự kiểm browser trong lượt review.

## Spec và tiền đề

Đã tự xác định cách làm từ đề 3.18 trước khi xem MDX/YAML: lọc đúng tập đơn, chỉ đưa ba vai trò vào PIVOT; phân biệt SUM với COUNT trên khóa không NULL; giới hạn năm khi dùng số tháng. Không lấy đáp án hoặc bài sau làm tiền đề.

| Đề / tự kiểm | Tiền đề trong bài và nhận định |
|---|---|
| 4-4-1 | Phạm vi mọi trạng thái của ví dụ khác phạm vi đã duyệt của đề; bài giải thích ba vai trò, giới hạn ngày, nguồn ba cột, tên cột, SUM và NULL, không sinh tháng. Lọc Unicode là kiến thức trước đó; không chạy SQL bài tập trong lượt này. |
| 4-4-2 | Phần “Các cột được xoay và ô không có dữ liệu” nêu LoaiNghi là hàng, TrangThai là cột, MaDon là khóa chính không NULL để COUNT đếm đơn; tổ hợp vắng là 0. Mảnh COUNT được ghi rõ là mảnh cú pháp, không giả thành câu đầy đủ. |
| 4-4-3 | Cùng phần trên giải thích nguồn LoaiNghi, MONTH(TuNgay), SoNgay, danh sách cột 8 và 9, cùng lý do cần chốt năm/khoảng tháng; quy tắc SUM và không tạo hàng được dạy trước đó. |
| Bốn câu tự kiểm | Bài trả lời lý do bỏ MaDon, khác biệt SUM/COUNT, ba vai trò của đếm trạng thái và ràng buộc năm. |

## Chất lượng và đối chiếu nguồn

- `src/content/lessons/3-18-pivot-xoay-bang.mdx` đặt ba AnimatedFlow sát ba câu đầy đủ; mảnh PIVOT COUNT được giữ tại phần giải thích. PIVOT nằm trong FROM, bảng `p` mang tên cột loại nghỉ; SELECT ngoài mới đặt bí danh. Lời giải thích tách đúng nhóm ngầm, cột IN cố định và tháng không có nguồn.
- `scripts/animations/level-three/3-18-pivot-story.mts`: nguồn có 20 dòng trong khoảng và mọi trạng thái; khi tính từng tháng là đủ nhóm tương ứng 5, 11, 4 dòng chứ không cộng 10 dòng trích HTML. Mapper chọn đúng tháng và loại, đích theo chỉ số tháng/loại, so từng tổng với kết quả. Đối chiếu thủ công với `temp/gif-dot-10a/steps-sql.json`: ba hàng lần lượt `(12, 2, NULL)`, `(12, 5, 3)`, `(10, NULL, 1)` theo thứ tự Phép năm, Nghỉ ốm, Việc riêng. Đặc biệt tháng 8 phép năm gồm 5+3+2+2; hai tổ hợp vắng không có dòng góp. CASE trả NULL cho dòng không khớp, SUM ô vắng nhận NULL; hai cách trình bày khớp chín ô trong dữ liệu được giao.
- Đã xem các mẫu giải mã `input-7020.png`, `sum-9450.png`, `sum-32500.png`, `case-26700.png`: mẫu giữa phép cộng giữ 5 trong ô khi 3 đang đi đến đúng ô; cảnh CASE tháng 8 Việc riêng cho từng dòng NULL; cảnh tháng 10 Nghỉ ốm hiện NULL, phạm vi nhóm được ghi. Đây là kiểm các mẫu được chọn, không phải tự xem hết vòng hay mọi khung giữa.
- **Biên tập có sẵn:** ba Result đứng trước đoạn tóm tắt liền sau (khoảng dòng 100, 209, 288), trong khi quy ước §2.6a yêu cầu minh họa → tóm tắt nguyên nhân → Result. Các đoạn tóm tắt có nội dung hữu ích; nên chuyển lên trước Result khi xử lý mạch bài. Không nhận đây là lỗi mới do GIF vì diff được giao không chứng minh phần chữ cũ thay đổi.

## Bằng chứng và giới hạn

- Source/diff: đã đọc bài, YAML, phiếu cảnh và nguồn dựng 3.18, diff được giao trong phạm vi 3.18; không đánh giá storyboard 3.17. Hash MDX và YAML hiện tại có tiền tố lần lượt `0c49c4c97d7a7a02` và `01e3929b37837923`, khớp hash đầy đủ trong evidence tác giả. Hash ghi hiện tại không tự chứng minh phiên bản của mọi phép kiểm trước đó.
- SQL: chỉ đối chiếu source và kết quả tác giả lưu tại `temp/gif-dot-10a/steps-sql.json`, `docs/verification/2026-12-06-gif-dot-10a-evidence.json`. Tác giả báo đã chạy SELECT-only và các ma trận khớp; reviewer không chạy SQL/API, không tự xác minh database live. Chưa xác minh schema khóa chính bằng nguồn database trong lượt này.
- GIF: kiểm trực quan bốn mẫu giải mã nêu trên; việc giải mã toàn vòng, đối chiếu poster và ảnh bước là báo cáo tác giả, không phải kiểm độc lập của reviewer.
- HTML và UI: build, so HTML, nút điều khiển, bàn phím, JS, giảm chuyển động và lỗi ảnh là kết quả tác giả báo trong hồ sơ, không tự chạy lại. Đường 390 px còn giới hạn như finding chặn ở trên; không lấy trạng thái Ready làm bằng chứng.
- Phạm vi chỉ review độc lập 3.18; không sửa sản phẩm/test/Git, không chạy test, không đọc seed/secret hay report cũ. Giao review yêu cầu `gpt-6.1-terra`, effort `high`, `fork_turns: none`; không có bằng chứng công cụ trong lượt này để xác nhận model thực tế.
