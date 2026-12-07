# Kiểm lại finding bằng chứng đợt 5–7

**P2 đã được xử lý trong workspace**, với điều kiện tệp bằng chứng và các hồ sơ liên quan được đưa vào tập thay đổi khi bàn giao. Không sửa report gốc và không mở rộng review sang finding khác.

`docs/verification/2026-12-05-gif-dot-5-7-evidence.json` không bị Git ignore và hiện là tệp mới chưa được theo dõi. SHA-256 tự đối chiếu là `fd1fb1d6dde718fb17a9d6bf2910f27b1ed75afd506e5a4fdaff0bd4c082e19a`, khớp diff giao kiểm. Ba hồ sơ đợt 5–7 đã dẫn trực tiếp đến tệp này và ghi rõ log gốc chỉ có cục bộ trong `temp/`.

Bản ghi có 62 mục SQL được ghi số lượng theo bốn nguồn; mỗi mục lưu câu SQL, số dòng, cột và mẫu giới hạn. Tôi kiểm cấu trúc và một số bản ghi đại diện; lượt đối chiếu toàn bộ 62 mục với log gốc do điều phối báo đã thực hiện, không phải phép kiểm tôi chạy. Mẫu được mô tả là đã lược tên, liên hệ và lương. Hồ sơ còn có kết quả bốn cổng cuối, hash log gốc, hash HTML theo trang, GIF và manifest/ảnh từng bước cùng tóm tắt UI, bao gồm giới hạn viewport 390 px. Phiếu cảnh và hướng dẫn dựng được chỉ ra qua đường dẫn trong repo.

Bản lưu là bằng chứng đã lược, không thay toàn bộ log gốc hoặc mọi khung ảnh; hash chỉ giúp đối chiếu nếu bản gốc còn tồn tại. Việc chấp nhận bản lưu không khẳng định đã tự chạy SQL, browser hay cổng kiểm, và không xác minh lại từng giá trị hoặc mọi phụ thuộc. Các tệp mới phải thực sự được đưa vào commit/bản bàn giao thì bằng chứng mới có thể đi cùng checkout.
