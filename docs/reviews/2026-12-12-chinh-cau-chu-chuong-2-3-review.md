# Review lời văn chương 2–3 — 12/12/2026

## Kết quả

Không có finding được xác nhận trong phạm vi đối chiếu diff. Lời sửa nhìn chung trực tiếp, dễ đọc hơn và giữ ý của câu gốc; chưa đủ căn cứ coi đây là review toàn bộ bài hoặc nghiệm thu phát hành.

Đã kiểm SHA-256 gói diff: `13a87b9cc36ed97141154002ff207751edc23f936708d32723e1885c466b6f2f`, khớp mã được giao. Đối chiếu các dòng thêm/bớt trong 28 bài và mở ngữ cảnh tại các điểm có nguy cơ đổi nghĩa. Mọi dòng thêm trong diff đều có trong source hiện tại. Không tự xác minh commit nền hoặc model thực tế qua công cụ.

Những ý đã đối chiếu giữ được: ngoặc `AND`/`OR` ở 2.3; đếm dòng và giá trị ở 3.1; điều kiện dòng và nhóm ở 3.3; dòng thiếu cặp ở 3.5; phạm vi và đơn vị của các phép kết/gộp/tồn tại ở 3.6–3.9; mốc chọn và đồng hạng, phạm vi cửa sổ và đơn vị trong các đoạn sửa ở 3.13–3.19. Ở 3.19, câu một hồ sơ có thể góp vào hai nhánh phù hợp ngữ cảnh: nhánh CCCD đang đếm hồ sơ sau khi kết với nhóm trùng, như lời giảng ngay trước đó, không phải đếm nhóm. Ở 2.8, lời giảng mốc đủ năm và điều kiện chỉ xét hợp đồng đã bắt đầu vẫn hiện trong source.

## HTML tĩnh

Có file HTML cho cả 28 bài. Kiểm tự động các mảnh văn bản trong `summary` không thấy backtick; kiểm chuỗi `Memo` trong source không thấy backtick. Các nhãn Memo đơn giản được tìm thấy trong HTML; một nhãn có dấu nháy escape ở bài 3.18 không thể đối chiếu bằng phép tìm chuỗi đơn giản, nên chưa kết luận về nhãn đó. Chưa đối chiếu toàn bộ câu sửa, dấu nháy và liên kết trong HTML. Không kiểm tương tác UI.

## Giới hạn

Đây là đối chiếu các thay đổi lời văn và ngữ cảnh chọn lọc, chưa đọc toàn bộ 28 bài, mọi drawer hoặc từng đề và chưa lập bảng tiền đề từng đề. Do đó chưa kết luận mọi bài tự đủ để làm bài tập. Không chạy SQL/API, không xác minh số liệu live và không kiểm build/test; HTML được đọc từ thư mục `dist` hiện có, chưa tự xác minh build gắn với hash diff. Các vấn đề cũ ngoài đoạn sửa không được audit.
