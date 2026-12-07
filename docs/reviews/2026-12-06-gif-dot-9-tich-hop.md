# Review độc lập tích hợp GIF đợt 9: 3.15 và 3.16

## Kết luận

**Theo brief/quy ước: chưa đạt**, do một lỗi hình ở nhịp GROUP BY của `3-16-monthly-input` dưới đây. **Chất lượng giảng giải và số học ở các phần đã đối chiếu: đạt có giới hạn**; chưa thấy lỗi về ý nghĩa truy vấn hay thiếu tiền đề trong sáu đề. Đây không phải kết luận nghiệm thu kỹ thuật toàn bộ: chưa tự chạy SQL/API, test, build hay UI.

## Finding

**Cần sửa — dòng tổng nằm ngoài ô khóa tháng gộp.** Trong `temp/gif-dot-9/3-16-monthly-input-15440.png` và contact sheet 2, khoảng 15.440–18.100 ms, dòng tổng `14`, `20`, `11` được chèn dưới từng nhóm nhưng vùng ô `Thang` gộp chỉ phủ các dòng đơn, dừng trước dòng tổng. Người học phải suy đoán tổng thuộc nhóm nào; đặc biệt sai khác trực tiếp với quy ước 2.6a: kéo dài ô khóa gộp phủ cả dòng tổng ngay lúc dòng xuất hiện. Kéo dài ô khóa của từng nhóm theo dòng chèn, giữ khóa và số gắn nhau qua lúc thu dòng chi tiết; kiểm lại ảnh giải mã sau xuất và ảnh tĩnh tương ứng. Khung được giao cho thấy số tổng đúng; finding này nói về gắn kết trực quan, không nói SQL sai.

## Cách học thử và tiền đề từng đề

Trước khi đọc MDX, tôi đọc đề/câu tự kiểm riêng và tự xác định: 3.15 lọc/nối trước, giữ chi tiết, dùng cửa sổ theo phòng hoặc toàn tập; tổng lặp không được cộng lại. 3.16 gom tháng trước, sắp tháng và dùng khung từ đầu đến dòng hiện tại, lấy dòng trước bằng `LAG`, lọc tháng 10 sau cửa sổ. Nếu thiếu tháng 9, dòng trước tháng 10 có thể là tháng 8, không tự thêm tháng 9 bằng 0. Giả định ban đầu của tôi về việc phải ép kiểu trước AVG đã được điều chỉnh: bài 3.1 nêu `SoNgay` là decimal và AVG giữ phần lẻ, nên không cần tự ép trước với cột này.

| Đề | Tiền đề trong lời giảng bắt buộc | Đánh giá |
|---|---|---|
| 3-15-1 | 3.15: nối theo mã, phòng hiện lưu, lọc kỳ, SUM/COUNT và PARTITION BY; sắp báo cáo | Đủ; đổi kỳ và bỏ giới hạn hai phòng theo đề. |
| 3-15-2 | 3.15: AVG theo khóa nhóm và lọc trạng thái trước; 3.1 giải thích AVG của `SoNgay` decimal và phần lẻ | Đủ trên tiền đề 3.1; Unicode và lọc đã học trước. |
| 3-15-3 | 3.15 giải thích MIN/MAX OVER (), toàn bộ tập sau lọc, bỏ điều kiện hai phòng khi xét cả kỳ | Đủ. |
| 4-3-1 | 3.16: EOMONTH, lọc khoảng ngày, SUM theo tháng, ROWS từ đầu, không sinh tháng thiếu | Đủ; bổ sung điều kiện loại nghỉ theo đề. |
| 4-3-2 | 3.16 chỉ rõ nhóm theo loại và tháng, PARTITION BY loại trước ORDER BY, khung ROWS và tháng thiếu | Đủ. |
| 4-3-3 | 3.16 giải thích LAG, NULL, chênh lệch và lọc ở câu ngoài sau cửa sổ | Đủ. |

## Đối chiếu độc lập và điểm giữ được

- Đã đọc toàn bộ MDX, hai câu SQL liền trước hai player 3.16 và query/steps, tự kiểm, brief và snapshot; không chép đáp án bài tập. Phần 3.15 giải thích rõ nhóm giữ dòng so với GROUP BY, phòng hiện lưu và vì sao không cộng tổng lặp. Một bảng cuối trích 10/16 được nói rõ là trích.
- Các contact sheet 3.15 thể hiện đủ chín dòng IT, bảy dòng KT và 16 dòng cuối; tổng/đếm được điền theo phòng, giữ khoản của từng mã, trước khi sắp theo phòng/mã. Tổng IT `153745000`, KT `110206000`; ghi `9` và `7` tương ứng. Các cảnh JOIN/WHERE được đọc dưới dạng mẫu theo nhãn, không phải toàn bộ nguồn.
- Contact sheet tháng đầu 3.16 cho thấy năm đơn tháng 8 đóng góp `2 + 2 + 5 + 2 + 3 = 14`; sau gộp còn ba tháng `14, 20, 11`. Hình lũy kế bắt đầu bằng ba dòng nguồn trước SoSanh, mở khung theo tháng, rồi đưa `14, 34, 45` vào từng dòng. LAG lần lượt cho `NULL, 14, 20`, phép trừ `NULL, 6, -9`; hàng đầu NULL vì không có dòng trước trong phạm vi, không kết luận tháng 7 bằng 0.
- Ví dụ thiếu tháng được nêu rõ là giả sử: tháng 8 và 10 có dữ liệu thì LAG lấy tháng 8, không tự sinh tháng 9; phù hợp câu tự kiểm và không làm giả kết quả của ví dụ ba tháng chính. Lời giảng cũng phân biệt tháng bắt đầu với số ngày thực nghỉ, đơn mọi trạng thái và nhấn mạnh SQL logic không nhất thiết là kế hoạch vật lý.
- SQL và dữ liệu ví dụ trên source đặt sát từng minh họa; cấu trúc và giải thích cốt lõi luôn hiện. Không thấy finding khác có đủ căn cứ trong phạm vi đọc.

## Nguồn bằng chứng và giới hạn

Đã tự đối chiếu file MDX, brief, snapshot diff, contact sheet/ảnh trích được giao và tự tính hash ba GIF public: `a92d9a9a480b`, `d171dcbf1a78`, `a658b28463a6`, khớp phiên bản được giao. Contact sheet là ảnh giải mã do tác giả cung cấp; tôi xem các mốc đã cung cấp, không tự phát toàn vòng hay xác nhận độc lập quy trình giải mã/hash của contact sheet.

`temp/gif-batches-8-10-integration/sql-15-16.json` và `temp/gif-dot-9/additional-sql.json` là bằng chứng SQL do tác giả cung cấp, không phải SQL do reviewer chạy: kết quả ghi ba tháng và số 20 đơn phù hợp nội dung đã xem. Chưa chứng minh live tại thời điểm review hoặc tính khớp mọi phụ thuộc. Chưa tự kiểm HTML build, tương tác Chrome, bàn phím, JS tắt, giảm chuyển động, lỗi ảnh, 390 px, poster so với GIF, test hoặc build; tác giả đang thực hiện các việc này, không dùng chứng cứ source/ảnh thay chúng. Không đọc seed, secret, report cũ; không chạy SQL/API; không sửa sản phẩm, test hay Git. Cấu hình reviewer được giao `gpt-6.1-terra`, high, ngữ cảnh mới; báo cáo này không tự xác nhận model thực tế.
