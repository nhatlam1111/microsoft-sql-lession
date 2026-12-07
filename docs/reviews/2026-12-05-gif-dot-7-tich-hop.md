# Review tích hợp đợt 7

## Cách làm độc lập trước khi đọc lời giải

- 3.11: lọc đúng phạm vi ở câu trong; nhóm theo khóa yêu cầu, COUNT(*) hoặc SUM; đặt tên bảng dẫn xuất và cột tính; WHERE câu ngoài kiểm ngưỡng trên cột đã nhóm; ORDER BY câu ngoài với khóa phụ như đề. Không suy diễn lịch sử phòng, phân bổ ngày, trạng thái nhân viên hay kỳ lương.
- Câu tự kiểm: FROM cần một tập dòng có cấu trúc bảng; scalar SELECT cần tối đa một giá trị mỗi dòng ngoài. Tên t chỉ lộ các cột được SELECT trong bảng dẫn xuất; alias hd nội bộ không lộ ra ngoài. ORDER BY cuối điều khiển thứ tự; TOP không nên thêm để né lỗi vì có thể đổi tập kết quả.
- 3.12: lọc trước, nhóm theo loại rồi lọc tổng ở SELECT ngoài; hai CTE tuần tự cách dấu phẩy, CTE sau tham chiếu CTE trước; kiểm NV004/NV021 bằng SELECT cuối riêng trước khi thay bằng SELECT cuối lọc ngưỡng. Một CTE chỉ có phạm vi câu lệnh ngay sau WITH; muốn dùng ở câu sau phải khai báo lại hoặc lưu thành đối tượng phù hợp. Muốn xem dòng trước nhóm, SELECT trực tiếp tập lọc; ngưỡng >= 5 giữ tổng đúng 5.
- Chưa biết giá trị thực tế hay số dòng; cần đối chiếu nguồn dữ liệu và hình được cung cấp, không tự giả định.

## Phạm vi và kết luận

Review tích hợp độc lập theo gói giao: hai bài 3.11–3.12, đề và tự kiểm, diff snapshot `task-7-working-diff.txt`, hai bảng khung đã giải mã và bằng chứng giao kèm. Đây không phải kiểm UI hay chạy SQL độc lập. Model/effort được giao là gpt-6.1-terra/high, ngữ cảnh mới; bản thân report không xác minh được cấu hình thực tế. Không có finding nội dung hoặc hình mang tính chặn trong phạm vi đã trực tiếp xem. Chưa đủ điều kiện kết luận nghiệm thu kỹ thuật tổng thể: bằng chứng tác giả còn thiếu và `npm run check` do agent điều phối thông báo có lỗi TS18048, đang sửa.

## Quan sát trực tiếp: source và hình

- 3.11: câu con xuất đúng hai cột `MaNV`, `SoHopDong`; bảng dẫn xuất trích 5/46, rồi qua ngưỡng 7 dòng. Hình cho thấy hai nhóm đầy đủ: NV021 có ba hợp đồng, NV004 một; khi lọc giữ NV021, thu NV004; phần mở rộng nói còn ba mã đạt ngoài phần trích rồi hiện đủ 7. Bảng cuối khớp thứ tự hai mã có 3 trước năm mã có 2. Tên nguồn, tiêu đề và chú thích phạm vi xuất hiện khi giao cho câu ngoài. Đây là luồng logic, không cam kết thứ tự tự nhiên trước ORDER BY.
- 3.12: bảng đầu 9 đơn đủ ba cột; ba đơn nghỉ ốm 1+2+2=5 được gộp rõ, chuyển thành bảng 3 loại, WHERE >= 5 giữ nghỉ ốm và phép năm, loại việc riêng, cuối cùng sắp 9 rồi 5. Tên CTE, khóa loại, tiêu đề và phạm vi ở các khung bàn giao đều hiện. Đoạn kiểm đề nghị giữ định nghĩa CTE đầu và đổi SELECT cuối đúng cùng ba cột, chín dòng trong bảng bước 1; không nhầm với ba dòng tổng của CTE thứ hai.
- Trên preview sheets, đã quan sát các khung đại diện trước/giữa/sau, chưa tự xem trọn một vòng theo thời gian hay kiểm từng chuyển động ở kích thước 720 px. Dữ liệu minh họa được trình bày phù hợp là phần trích hoặc đủ tập; không tìm thấy sai lệch giá trị trong các khung đã xem. Hash GIF public thực đo khớp snapshot: 3.11 `4333910d76b6…`, 3.12 `1dbdc348b149…`.
- Phần giảng giải thích tên nguồn, phạm vi bí danh, khác nhau giữa lọc dòng gốc và lọc tổng, thứ tự CTE, và giới hạn một câu lệnh; có cảnh báo không suy ra thực thi vật lý. Phần tự kiểm có lời giải tương ứng. Không phát hiện mâu thuẫn liên bài trong phạm vi thay đổi.

## Tiền đề từng đề và tự kiểm

| Đề | Tiền đề và vị trí | Kết luận |
|---|---|---|
| 3-11-1 | Bảng dẫn xuất, bí danh và WHERE ngoài ở mục cấu trúc; lọc/gom đếm và sắp xếp là kiến thức đã học | Đủ trong phạm vi đối chiếu; đề chỉ rõ phòng hiện lưu, trạng thái và thứ tự. |
| 3-11-2 | Mục Vận dụng chỉ rõ SUM, nhóm mã, lọc nguồn trong câu con; điều kiện ngày và trạng thái ghi ngay trong đề | Đủ hướng làm; kiểm cú pháp ngày dựa kiến thức trước, không kiểm lại bài tiền đề. |
| 3-11-3 | Cùng hướng SUM, ngưỡng và sắp xếp; đề nêu tất cả kỳ và đơn vị | Đủ hướng làm; không tự suy ra lương tháng. |
| 4-1-1 | Khuôn CTE, SUM/GROUP BY, WHERE ngoài; đề nêu tháng, trạng thái, thứ tự | Đủ hướng làm; đề một CTE khác ví dụ hai CTE nhưng cấu trúc một CTE được dạy. |
| 4-1-2 | Khuôn hai CTE và quan hệ trước/sau, phần Vận dụng đếm nhóm | Đủ hướng làm; phạm vi phòng hiện lưu đã nêu trong đề. |
| 4-1-3 | Vận dụng mô tả CTE thứ nhất tổng hợp, CTE thứ hai lọc ngưỡng; kiểm vài mã bằng SELECT cuối với IN | Đủ hướng làm và thứ tự kiểm trước lọc. Không khẳng định đáp án học viên hay chấm API. |
| Tự kiểm 3.11 | Cấu trúc và Hay nhầm giải thích tập dòng so với ô, phạm vi, WHERE ngoài và ORDER BY ngoài | Đủ. |
| Tự kiểm 3.12 | Cấu trúc, Vận dụng và tóm tắt giải thích thứ tự CTE, khai báo lại, kiểm bước đầu, ngưỡng tổng | Đủ. |

Tiền đề đã học trước được dựa trên metadata và chỉ dẫn trong bài, không đọc lại trọn bài tiền đề. Không mở YAML đáp án; đã làm độc lập từ bản đề được giao trước khi đọc MDX.

## Bằng chứng được cung cấp, không phải tự chạy

- `temp/gif-batches-5-7-integration/sql-live-11-12.json`, SHA-256 `4e466a8a7184d878e06d15f6964a731b93ffe2acfef2441733babd28de78886c`: câu SQL ghi trong file khớp câu chính/kiểm của MDX; dữ liệu ghi nhận 46→7, NV004=1, NV021=3, 9→3→2 và nghỉ ốm=5. Đây là kết quả được giao, không phải SQL reviewer tự thực thi; hash file không tự chứng minh môi trường hay thời điểm chạy.
- `temp/gif-dot-7/decoded.json` mô tả hash GIF, thời lượng, frame giữa và đối chiếu pixel ảnh tĩnh; tôi chỉ kiểm hash public và xem preview sheets, chưa tự tính lại pixel. `tests.log` báo 9 file/212 test đạt và `build.log` báo build hoàn tất; chưa xác định đầy đủ bản nguồn/phụ thuộc khi chạy nên không dùng làm chứng cứ chốt bản hiện tại.
- Agent điều phối thông báo chạy `npm test` 663/663 và Chrome 11–12 đạt trên snapshot ảnh hiện tại; `npm run check` có lỗi TS18048 tại `3-11-derived-table.mts`, đang giao sửa. Đây là thông tin chuyển tiếp, reviewer chưa đọc log gốc hay xác nhận bản sau sửa.
- `docs/verification/2026-12-05-gif-dot-7.md` và `.superpowers/sdd/2026-12-04-tao-lai-gif-chuong-2-3/task-7-report.md` chưa tồn tại lúc kiểm. Chưa có cơ sở đánh giá đầy đủ test/build/check:dist, HTML build, UI 390 px, bàn phím, tắt JS, giảm chuyển động, lỗi tải ảnh, hoặc tác động source dùng chung. Không suy kiểm tương tác từ MDX/ảnh hay coi Ready là bằng chứng.

## Finding và việc cần tiếp

Không có finding nội dung/hình có căn cứ trong những phần đã xem. Điều kiện chặn nghiệm thu kỹ thuật: xử lý lỗi check được báo, xác nhận lại fingerprint/ảnh cùng source cuối và hoàn thiện bằng chứng tác giả; sau đó đối chiếu riêng SQL, ảnh mã hóa, HTML và UI theo yêu cầu. Khi source hoặc ảnh thay đổi, kết luận khung ảnh ở trên chỉ áp dụng snapshot có hash đã ghi và cần kiểm lại phần bị tác động.

### Bổ sung từ đối chiếu nhịp tính

Ở các khung 3.12 khoảng 13.720–18.200 ms trong preview snapshot, bảng vẫn ghi `DonDaDuyetThang9` và `3 cột` trong khi đã mở thêm cột minh họa `SUM(SoNgay)`. Tên và số cột đúng cho đầu ra CTE đầu, nhưng ở nhịp cộng người mới có thể tưởng cột phép tính là cột thứ tư do CTE đầu xuất. Đề nghị giữ rõ đó là ba cột nguồn cộng một cột tính minh họa thuộc thao tác kế tiếp, rồi kiểm lại ảnh đã mã hóa. Đây là lỗi nhãn hình, không phải sai dữ liệu hay sai định nghĩa CTE. Agent điều phối đã báo tác giả đang sửa nhãn và xuất lại; nhận xét áp dụng snapshot hash `1dbdc348b149…`.
