# Kiểm lại review GIF đợt 8 · 3.13–3.14

## Kết quả

**Finding lời dẫn 3.13 đã được xử lý trong source.** Lời mới phân biệt ảnh động bắt đầu với việc đánh số trong CTE và phần **Xem từng bước** bắt đầu tại `FROM` của câu ngoài với dữ liệu CTE đã đánh số. Điều này khớp bảng bước trong MDX và thứ tự cảnh trong `3-13-row-number.mts`; không còn mâu thuẫn đã nêu trong report gốc.

**Phiếu cảnh mới đọc được và phù hợp các phần đã đối chiếu.** `window-scenes.md` bao trùm năm unit, nêu mã ổn định, phạm vi trích, các mốc trước/giữa/sau và kết quả bàn giao. Với 3.13, phiếu mô tả đánh số trước, lọc số thứ tự ở câu ngoài, sau đó thu cột và sắp; với 3.14, ghi `LEAD` trên cả hai kỳ trước khi `WHERE` ngoài thu tháng 9, giữ 19 trên tháng 8 của NV001 và NV032. Đối chiếu lại hai story nguồn và các contact sheet đã xem trong review gốc, không thấy mâu thuẫn trong các thao tác hoặc mốc được nêu. Phiếu cũng nêu đúng khung đầy đủ và giá trị biên của NV001/NV041, cùng các dãy hạng và NTILE.

## Phạm vi và bằng chứng

- Tự đọc diff `task-8-fix-1-diff.txt`, phiếu cảnh mới, đoạn MDX và hai story liên quan đến thứ tự lọc. Không sửa source/test, không chạy SQL/API và không chạy lại build hoặc browser.
- Nhóm tác giả báo ảnh, manifest và unit có snapshot không đổi `af2d5fe8…`; tôi chưa tự tính hoặc xác nhận snapshot này. Nhóm báo Chrome qua năm unit trước thay đổi lời dẫn và typecheck trước đó 0 lỗi, 0 cảnh báo; kết quả đó thuộc phiên bản trước sửa chữ. Test/build phạm vi sửa đang chạy tại thời điểm giao kiểm lại, chưa có kết quả để xác nhận ở đây.
- Kiểm này chỉ đóng finding lời dẫn và bổ sung đối chiếu phiếu cảnh; không thay cho việc kiểm HTML/UI sau build mới, so khớp toàn bộ ảnh hoặc xác nhận phát hành. Report gốc được giữ nguyên.
