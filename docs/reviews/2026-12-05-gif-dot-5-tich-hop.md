# Review tích hợp đợt 5 — JOIN 3.4–3.7

- Phạm vi: brief đợt 5, snapshot/diff làm việc trên nền `9d81ff1`, source bốn bài và kịch bản JOIN, thiết kế 3.5; ảnh mẫu `temp/gif-dot-5/35-preview.png`. Reviewer được cấu hình Terra/high, ngữ cảnh mới; công cụ không cung cấp bằng chứng xác minh model thực tế.
- **Spec compliance: Chưa đạt**: cảnh ON 3.7 chưa chỉ rõ đủ hai cặp trước khi chuyển (finding dưới). Các yêu cầu vận hành và nghiệm thu hình toàn vòng chưa đủ bằng chứng tại lúc review.
- **Task quality: Cần sửa**: người mới có thể thấy một cặp chưa được giải thích đi vào bảng kết. Các phần nội dung và tiền đề đã đối chiếu dưới đây có thể giữ.

## Finding

1. **3.7 — thiếu đánh dấu và liên kết cặp thứ hai (cần sửa).** `scripts/animations/level-three/3-7-self-join.mts`, cảnh có ghi “Dò NV004 trong ql.MaNV”, dùng `accepted: [accepted[0], accepted[1]]`, `links: [trace]`, nên chỉ đối chiếu `nv` NV005 → `ql` NV004. Cảnh tiếp theo dùng toàn bộ `moves` và `accepted` để chuyển hai cặp, bao gồm NV001 → NV005, nhưng không hiện liên kết cặp thứ hai. Hai dòng có thể cùng hiện xanh mà không cho biết dòng nào đi với dòng nào; người mới dễ tưởng NV001 và NV005 cùng lấy NV004. §2.6a yêu cầu chỉ rõ từng cặp trước khi chuyển. Giữ nhịp đầu minh họa NV005, rồi hiện đủ hai liên kết cùng các dòng đạt trước khi chuyển; đối chiếu lại khung giữa và bản xuất.

## Đã đối chiếu và giữ được

- 3.4: kịch bản dò từng `MaPB` qua bảng phòng, dùng dòng phòng khớp để lấy `TenPB`; cả NV001 và NV005 cùng mã KT dùng chung dòng danh mục. Bài phân biệt trường hợp thiếu cặp và nhiều cặp với VLOOKUP. Đây là đối chiếu source, chưa chứng minh toàn vòng ảnh.
- 3.5: source có ba cặp NV021, sau đó NV048 và NV047 vào riêng, `NULL` khai báo cho ô `MaHD` đích; giữ `MaHD` qua `WHERE`, thu ở `SELECT`, rồi sắp theo mã. Ảnh preview gồm các khung lấy mẫu cho thấy các trạng thái và khung giữa chuyển cặp, vào dòng thiếu, lọc và sắp; đây không phải kiểm toàn vòng GIF mã hóa hay xác minh chính xác mọi thời điểm hiện NULL. Bài giải thích vì sao dùng khóa hợp đồng không NULL để tìm dòng thiếu và vì sao giới hạn loại đặt ở ON.
- 3.6: source giữ khóa `(MaNV, MaHD)` qua hợp đồng và `(MaNV, KyLuong)` ở lương; dò NV021 qua hai ON, giữ HD2024-005, hai hợp đồng cũ hết hạn, kỳ 2026-09, nhãn 45 → 43. Hàm ghép kiểm ô nguồn với ô đích; lời giảng phân biệt ứng viên theo ngày với duy nhất và yêu cầu kiểm mất dòng. Những số này chưa được reviewer chạy SQL live.
- 3.7: nguồn phân biệt `nv.MaQuanLy` và `ql.MaNV`, NV005 → NV004 và NV004 không có quản lý; LEFT JOIN giữ hồ sơ không khớp. Vấn đề ở cảnh đánh dấu cặp như finding, không phủ nhận quan hệ dữ liệu trong source.
- Renderer: source `lesson.mts` và test được giao có kiểm ID 3-7, 3-10, 3-19, nhiều unit, unit thiếu và bài trùng. Đây là kiểm đọc source, không nhận đã chạy các test.

## Tiền đề từng đề

Chỉ lấy prompt YAML để tự xác định hướng làm; không chép đáp án. Các đề dùng sắp xếp, lọc, nhóm và hàm đếm theo bài tiền đề đã dẫn. Với danh mục chức danh, bài 3.6 chỉ dẫn tra sơ đồ database; chưa tự kiểm sơ đồ/live schema.

| Đề | Tiền đề cần dùng và nơi được giảng | Đánh giá |
|---|---|---|
| 3-4-1 | Kết mã phòng 3.4, lọc mã ở Vận dụng, sắp tăng ở bài cũ | Đủ hướng |
| 3-4-2 | Như trên; trạng thái Unicode + AND trong Vận dụng 3.4 | Đủ hướng |
| 3-4-3 | Lọc, nhóm cả mã/tên, đếm, HAVING và sắp hai tiêu chí trong Vận dụng 3.4 | Đủ hướng |
| 3-5-1 | LEFT JOIN, kiểm khóa hợp đồng, lọc phòng ở 3.5; sắp ngày bài cũ | Đủ hướng |
| 3-5-2 | Đặt kỳ vào ON như ví dụ loại; khóa ghép và cột không NULL nêu ngay trước bài tập 3.5 | Đủ hướng |
| 3-5-3 | Giữ mọi cặp, chọn mã hợp đồng và sắp hai tiêu chí trong Vận dụng 3.5 | Đủ hướng |
| 3-6-1 | Hai JOIN, kỳ, mã phòng và danh mục 3.4/3.6; lọc phòng 3.4 | Đủ hướng |
| 3-6-2 | Như trên; quan hệ và tên cột chức danh cần tra sơ đồ theo chỉ dẫn trước bài tập | Đủ hướng với sơ đồ; chưa kiểm sơ đồ |
| 3-6-3 | Nhiều cặp và đếm theo mã/họ tên 3.6; GROUP BY/HAVING 3.2–3.3 | Đủ hướng |
| 3-7-1 | Hai vai trò, khóa trực tiếp, lọc/sắp ở 3.7 và bài cũ | Đủ hướng |
| 3-7-2 | LEFT JOIN hai vai trò, lấy cột ql, lọc nv.MaPB ở 3.7; đặt alias bài cũ | Đủ hướng |
| 3-7-3 | Đảo vai trò giữ người thống kê, điều kiện trạng thái ON/WHERE và COUNT khóa 3.7 | Đủ hướng |

Tự kiểm 3.4–3.7: các câu hỏi về bí danh, giữ/loại, số cặp, ngày/kỳ và COUNT có lời giảng trực tiếp tương ứng. Giới hạn quy trình: lần đọc phần tự kiểm đã trả cả câu hỏi và lời giải cùng một output, nên không khẳng định đã xác định độc lập tất cả hướng trả lời trước khi thấy lời giải; bảng trên chỉ khẳng định việc kiểm độc lập prompt YAML.

## Bằng chứng và giới hạn

- Source 3.7 được review SHA-256 `b695727d1f561fa4bf0ebea10af2d44fDCF90cc6c18a7615a8a4265f0d0a2669`; source 3.6 MDX `e87b9c19dc11b5d92e3b9c83e8e905ff23b4cbeb5399c519433aacdd68c3083a`; preview 3.5 `111e7a32a51842123689c3499afe62ebb09b51acfb24a8aa7e9453b6b41009d4`. SHA ghi lúc đọc không chứng minh bất kỳ lần kiểm trước dùng chính file này.
- Tại lúc ghi, chưa thấy `docs/verification/2026-12-05-gif-dot-5.md` hoặc `task-5-report.md`; vì vậy chưa đánh giá được bằng chứng người chạy cho SQL live, API, HTML build, UI/bàn phím, responsive, giảm chuyển động và các gate. Không tự chạy SQL/API/UI hay test; không xem toàn vòng GIF mã hóa. Các mục này chưa xác minh, không suy từ source/ảnh mẫu.
- Source và ảnh có thể thay đổi sau snapshot. Finding chỉ gắn SHA trên; sau sửa cần reviewer kiểm lại bản và evidence mới. Không coi verdict nội dung là quyền push hoặc bằng chứng nghiệm thu kỹ thuật.
