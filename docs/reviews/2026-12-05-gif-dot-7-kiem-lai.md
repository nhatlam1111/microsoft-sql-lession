# Kiểm lại đợt 7 — fix 1

Phạm vi: chỉ hai mục trong `task-7-fix-1-diff.txt`; giữ nguyên báo cáo review gốc. Không tự chạy SQL, UI hay test.

1. **ADDRESSED — TS18048 ở 3.11.** Diff kiểm tra `members` và `total` tồn tại bằng `assert` trước khi gọi `.map` và truy cập giá trị; tra dòng đầu cũng có optional chaining. `temp/gif-dot-7/typecheck.log` được tác giả cung cấp báo `0 errors`, `0 warnings`, `9 hints`; đây là bằng chứng do tác giả chạy, không phải reviewer chạy. SHA-256 GIF 3.11 tự kiểm vẫn là `4333910d76b6aefbea23016260167fb6295316d35b38640c554e4959c7a99f8a`; diff manifest chỉ đổi fingerprint. Chưa tự đối chiếu hash mọi PNG.

2. **ADDRESSED — nhãn nguồn trong nhịp SUM 3.12.** Khung giải mã 720 px `temp/gif-dot-7/decoded-720/3-12-cte/18200.png` thể hiện `Đang tính TongTheoLoai` và `9 đơn từ DonDaDuyetThang9 · thêm cột minh họa SUM`, đi cùng bốn cột và tổng nghỉ ốm 5; phân biệt được cột tính minh họa với đầu ra CTE đầu. Diff source thể hiện thay nhãn phù hợp. Public GIF tự đo SHA-256 `39e5dd266e0f138d3490be9194f6ed96cb55a200c50b543d30fd78609a7de4c3`, khớp decoded.json được giao. Kết luận dựa khung và metadata giao kèm, chưa tự giải mã lại hay chạy trọn GIF/UI.

Các kết luận trên không thay thế kiểm nghiệm thu tổng thể; các giới hạn còn lại ghi trong report gốc.
