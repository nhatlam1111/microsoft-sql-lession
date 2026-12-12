# Review tích hợp giai đoạn 1 — phần 2 HRM

Phạm vi: diff `ba08935..8732c85`, A1–A5; đối chiếu spec phần 2 và quy ước §4.5. Review đọc source, YAML, test liên quan và kiểm hash/fingerprint tài nguyên; không đọc report trước, seed hoặc secret; không chạy SQL, API hay browser. Cấu hình được giao `gpt-6.1-terra`, high, ngữ cảnh mới; công cụ không cung cấp bằng chứng xác nhận model thực tế. Không dùng kết luận Ready thay cho bằng chứng.

## Finding

**Tham chiếu sang bài ngày bị cũ (biên tập ảnh hưởng định hướng học).** `src/content/presentations/lam-quen.mdx:250`: “ngày giờ đi sâu ở 2.8 và PL.1”. Bài 2.8 nay dạy chuyển kiểu, còn các hàm ngày nằm ở 2.10 và mốc HR ở 2.11. Người học theo chỉ dẫn này sẽ tới sai nội dung cần tìm. Đổi tham chiếu sang 2.10, thêm 2.11 nếu muốn trỏ cả vận dụng HR. Đây là ghi chú người giảng trong bộ trình chiếu, không phải lỗi tính toán của bài 2.8.

## Điều đã đối chiếu trên source

- `parseProgress` áp dụng chuỗi v1→v5 trước `numAtV6`, chỉ chuyển nếu version < 6; ánh xạ cả `lastLessonNum`, giữ trạng thái/cờ/thời điểm và ID bài tập. Với bản v6, số 2.8/2.9 mới không bị ánh xạ lại. Test source có ca v1–v5, v5 với 3.17, cờ và đề đã làm, cùng round-trip v6. Đây là kết luận đọc logic/test, không phải thử trình duyệt.
- `hrmExerciseId` giữ `2-8-1..3` cho 2.11 và `2-9-1..3` cho 2.12, dùng tiền tố `hrm-` cho ba bài mới và đề 4. `exercise-storage.ts` giữ khóa nháp v2 theo ID; fallback nháp cũ cũng theo ID, nên về logic source hai nháp cũ không mang sang đề mới. Redirect cho cả bài và ba URL đề cũ về đúng slug mới. `core.ts` vẫn kiểm mã truy cập/rate limit và tra ID; test có client/core giả lập cho ID cũ và mới. Chưa xác minh ACL qua API thật hoặc khôi phục nháp qua UI.
- 3.1 trỏ và đặt tiền đề CASE 2.12; 3.16 và 3.18 trỏ EOMONTH 2.10. Arcade đổi `lesson` của chương ngày và CASE về 2.11/2.12, không đổi ID chương; không thấy thay đổi nội dung đề qua diff ngoài trường `lesson`. Chưa thử liên kết Arcade trên UI.
- Bài 2.8 cắt khoảng trắng, dùng `NULLIF` trước `TRY_CONVERT`, giữ dữ liệu gốc và phân biệt thiếu với sai; bài 2.9 phân biệt 0/20 và 19/0, có giải thích chia thập phân/làm tròn. 2.12 cho luật ưu tiên sai thứ tự ngày trước hết hạn và dùng NV029 minh họa trường hợp thỏa cả hai luật. Kết luận này dựa trên bài và logic câu lệnh, không phải thực thi SQL.
- Tự chạy `compareHrmAssets(2)` và `(3)` từ source: 12 ảnh cũ phần 2 và 28 ảnh phần 3 khớp snapshot; ba ID mới là `2-8-convert`, `2-9-ratio`, `2-10-month`; không có thay đổi hoặc xóa. Hàm gọi `readAnimation` cho các ảnh public và so hash theo snapshot. Adapter dựng dùng chủ bài thực và chỉ thay số frontmatter trong thư mục tạm cho hai renderer cũ; chưa tự dựng hoặc kiểm khung hình/GIF bằng mắt.

## Tiền đề theo đề trong luồng tích hợp

| Đề | Tiền đề chính đã tìm thấy |
|---|---|
| 2.8 đề 1 | CAST và giữ mã chuỗi: phần cấu trúc 2.8. |
| 2.8 đề 2 | TRY_CONVERT, kiểu ngày 103 và nguồn VALUES được cấp trong đề: 2.8. |
| 2.8 đề 3 | Cắt khoảng trắng từ 2.7; NULLIF và TRY_CONVERT 103 tại 2.8; nguồn cấp trong đề. |
| 2.9 đề 1 | Phép trừ, lọc kỳ/mã và sắp mã: 2.9 và 2.3–2.4. |
| 2.9 đề 2 | Chia thập phân, nhân 100, NULLIF, ROUND: 2.9. |
| 2.9 đề 3 | Cùng phép tỷ lệ và mẫu số 0: 2.9; số giả lập được cấp. |
| 2.10 đề 1 | DATEADD và DATEDIFF: 2.10. |
| 2.10 đề 2 | MONTH và sắp theo hai cột: 2.10, 2.4. |
| 2.10 đề 3 | EOMONTH, DATEADD, CAST và khoảng nửa mở: 2.10, 2.8. |
| 2.11 đề 1 | DATEADD, MONTH, CAST và lọc: 2.10–2.11. |
| 2.11 đề 2 | Mốc kỷ niệm, ngày chốt và điều kiện biên: 2.11. |
| 2.11 đề 3 | DATEDIFF, EOMONTH, khoảng ngày: 2.10–2.11. |
| 2.12 đề 1 | CASE hai nhánh và mốc kỷ niệm: 2.12. |
| 2.12 đề 2 | CASE nhiều nhánh theo thứ tự và DATEADD: 2.12. |
| 2.12 đề 3 | CASE bỏ ELSE trả NULL: vận dụng 2.12. |
| 2.12 đề 4 | CASE chọn nhánh đầu, điều kiện ngày/NULL, DATEADD và sắp hai cột: 2.12, 2.10–2.11, 2.4–2.5; luật ưu tiên được nêu rõ trong đề. |

Bảng này là kiểm tiền đề xuyên bài trong phạm vi tích hợp, không thay review toàn văn riêng từng bài hoặc chứng minh kết quả SQL.

## Bằng chứng được giao và giới hạn

Tác giả báo 740 tests, Astro check/build/check-dist (318 trang, 5263 link), API type/build/test 103 đáp án; UI đang chạy lúc giao. Tôi không tự chạy các kiểm này và không kiểm log/phiên bản phụ thuộc nên ghi là bằng chứng được giao, không nhận là tự xác minh. Không tự xác minh SQL live, data checksum, UI, responsive, bàn phím, giảm chuyển động, lỗi ảnh hoặc nội dung GIF từng cảnh. HTML có thể được tạo trong workspace nhưng tôi không xác minh mối liên hệ build/commit; finding trên dựa trên source. Không đánh giá failure modes chồng lấn/đối soát vốn thuộc giai đoạn sau.
