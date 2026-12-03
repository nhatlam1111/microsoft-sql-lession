# Kế hoạch cập nhật cảnh SELECT trong GIF SQL Server

> Khi triển khai, dùng `superpowers:executing-plans` và `sql-course-gif` theo thứ tự các đợt bên dưới. Dùng một hồ sơ lượt để ghi quyết định, kết quả kiểm và liên kết tới report gốc.

**Mục tiêu** — Đưa các cột được chọn trong cùng một cảnh vào bảng kết quả trong cùng một nhịp, với bài 2.1 làm mẫu.

**Cách triển khai** — Sửa các scene riêng của 2.2–2.4, thêm nhịp chuyển nhiều cột vào bộ dựng 2.5–2.9 và dùng lại `moves` có sẵn ở 3.3–3.6. Các bước SQL, kết quả và phạm vi trích lấy từ MDX hiện tại. Xuất GIF, ảnh tĩnh, bìa và manifest bằng đúng bộ dựng của mỗi nhóm.

**Công cụ** — Node 24+, Chrome/Playwright, Python/Pillow, Vitest và Astro.

**Căn cứ** — [Quy ước §2.6a](../../quy-uoc.md#26a-ảnh-động-và-hình-tĩnh-theo-bước-thí-điểm-bài-21), [GIF thí điểm bài 2.1](../../verification/2026-12-04-select-animation.md) và [hướng dẫn dựng](../../../scripts/animations/README.md).

## Phạm vi của 15 GIF đang dùng

| Bài | Xử lý trong lượt triển khai |
|---|---|
| 2.1 | Dùng làm mẫu đối chiếu đầu, giữa và cuối nhịp. |
| 2.2–2.4 | Chuyển bốn cột cùng lúc. Đổi bí danh tại đích sau khi các cột tới. |
| 2.5 | Chuyển `MaNV` và `HoTen` cùng lúc. Sau đó tính `COALESCE` trên từng ô email và đổi tiêu đề. |
| 2.6 | Chuyển `MaPB` và `MaCD` cùng lúc, rồi tiếp tục cảnh `DISTINCT` xét trùng theo cả cặp. |
| 2.7 | Có một cột sao chép trong GIF là `MaNV`. Kiểm các nhịp `RIGHT`, `UPPER`, `CONCAT` và `LEN` khi dựng lại do phụ thuộc bộ dựng chung. |
| 2.8 | Chuyển `MaHD` và `NgayKetThuc` cùng lúc trong mẫu trích. `DATEDIFF` vẫn hiện phép tính theo từng hợp đồng. Bảng GIF ghi rõ trích 3/5 cột kết quả. |
| 2.9 | Có một cột sao chép trong mẫu trích là `MaNV`. Kiểm các nhánh `CASE`, tiêu đề và nhãn trích 2/4 cột khi dựng lại do phụ thuộc bộ dựng chung. |
| 3.1–3.2 | Dùng để đối chiếu phạm vi. Cảnh `SELECT` hiện giải thích cách nhiều dòng tạo ra ô tổng hợp. |
| 3.3 | Mã `KD` và số đếm `13` đã đi cùng nhịp. Cho cả tiêu đề và giá trị đi cùng nhịp, rồi đặt bí danh `SoHoSo` tại đích. |
| 3.4–3.5 | Chuyển bốn cột đã chọn cùng lúc. Bài 3.4 đi từ các cặp đã khớp. Bài 3.5 đi từ hai dòng qua `WHERE`, cột `MaHD` ở bảng nguồn. |
| 3.6 | Dùng bản trích một dòng `NV021` từ MDX. Mở rộng cảnh chọn cột từ 3 lên đủ 5 cột trong câu SQL. Để `KyLuong` ở bảng nguồn. |

Ngày rà kế hoạch, bộ đọc nạp được cả 15 manifest cùng `query` và `steps` tương ứng. Chrome cũng đã thử bố cục 6 cột nguồn và 5 cột đích của 3.6 trong bộ dựng hiện có, tại kích thước 1080 × 720.

## Tiêu chí chung

- Trước khi chuyển, tô dọc toàn bộ cột được chọn từ tiêu đề đến ô cuối. Ở khung giữa, tất cả cột đang trượt với cùng tiến độ. Bảng đích hiện dữ liệu cùng lúc theo đúng thứ tự `SELECT`.
- Theo cùng khóa và vị trí dòng trong một nhịp. Dùng đúng giá trị của `steps`, kể cả dòng trùng, `NULL` và giá trị đã tính. Cột ngoài danh sách nhận dấu hiệu ở nguồn. Với bảng trích, ghi số cột trong hình và số cột của kết quả đầy đủ.
- Giữ một khoảng đọc sau khi cột tới đích. Khi có `AS`, đổi tiêu đề ở một nhịp sau và gắn ảnh tĩnh cuối với chỉ số bước `SELECT` hiện có. Các phép tính theo ô hoặc nhóm vẫn dùng cảnh phù hợp với thao tác.
- Dùng ID và hợp đồng manifest hiện có. Giới hạn thay đổi ở cảnh `SELECT`, phần chuyển tiếp trực tiếp và các sản phẩm dựng lại do phụ thuộc. Theo [quy trình](../../bien-soan.md#dựng-ảnh-động-luồng-sql) và §4.4–4.5 khi xác định kiểm và review. Việc triển khai lên site cần phê duyệt riêng.

## Đợt 1 — Các scene riêng của 2.2–2.4

**File sửa** — `scripts/animations/where-scene.html`, `conditions-scene.html`, `order-top-scene.html`, `order-top-story.mts`, `render-where.mts` và `render-conditions.mts` trong cùng thư mục.

- [x] Trên mỗi scene, kiểm ba tư thế dựng bằng Chrome tại tiến độ `0`, `0.5` và `1`. Chốt kỳ vọng bốn cột được đánh dấu lúc đầu, bốn phần tử đang bay ở giữa và đủ bốn cột có giá trị ở đích lúc cuối. Đối chiếu `NV020` ở 2.2, `NV003`/`NV043` ở 2.3 và danh sách ngay sau lọc ở 2.4.
- [x] Thay dãy cảnh `selected.map(...)` bằng một cảnh chuyển cột. Dùng tiến độ chung cho bốn lần gọi hàm chuyển động hiện có. Xóa toàn bộ lớp `.travel` khi vẽ khung mới. Giữ cảnh đổi bí danh riêng tại đích. Có thể bắt đầu với nhịp đã kiểm ở 2.1 gồm `positions: 14`, `leadMs: 600`, `holdMs: 1450`.
- [x] Tính lại mốc `select.png` của 2.2 và 2.3 theo tổng `leadMs + (positions - 2) × 100 + holdMs` của các cảnh. Lấy mốc trong khoảng giữ cuối của cảnh đổi bí danh. Ở 2.4, `render-order-top.mts` đã lấy ảnh theo `story.timings`; giữ `still: 'select.png'` ở cảnh `alias`.
- [x] Chạy `npm run render:where-gif`, `npm run render:conditions-gif` và `npm run render:order-top-gif`. Giải mã ảnh theo mục nghiệm thu bên dưới. Đối chiếu riêng 2.4 từ `SELECT` sang `ORDER BY` rồi `TOP (5)`. `NV044` là mốc cuối trong năm dòng, `NV040` là dòng kế tiếp.

## Đợt 2 — Bộ dựng chung 2.5–2.9

**File sửa** — `scripts/animations/storyboard.mts`, `scripts/animations/render-flow.mts` và kiểm hồi quy liên quan trong `tests/animated-flow.test.ts`.

- [x] Bổ sung kiểm tại ranh giới chọn nhóm chuyển động. 2.5, 2.6 và 2.8 có đúng một nhóm sao chép gồm hai cột. 2.7 và 2.9 giữ một nhịp cho từng thao tác hiện có. Các phép tính vẫn lấy `from`, `related` và `to` từ cùng dòng theo khóa.
- [x] Giữ `Move[]` hiện có của storyboard. Tạo nhóm trong bộ dựng từ dãy đầu của cảnh `SELECT` có nguồn và đích đều là cột nguyên vẹn. Chỉ gom khi dãy có ít nhất hai phần tử. Dùng một lời dẫn chung cho nhóm, hiện các cột cùng một `progress` và tăng `completed` theo số phần tử. Mỗi thao tác còn lại đi qua đường một phần tử hiện có.
- [x] Cho `drawFrame` nhận các chỉ số đang chuyển của một khung. Hợp các ô đánh dấu ở nguồn và vẽ mọi cột trong nhóm tại cùng tiến độ. Bước sắp xếp vẫn nhận một thao tác dời dòng. Ở bài 2.7, phần gạch dưới ba ký tự của `RIGHT` tiếp tục bám thao tác tính hiện hành.
- [x] Chạy `npm run render:null-gif`, `npm run render:distinct-gif`, `npm run render:strings-gif`, `npm run render:dates-gif` và `npm run render:case-gif`. Dựng cả năm vì manifest tham chiếu `render-flow.mts` và `storyboard.mts`. Kiểm `NULL`/email, cặp trùng, vị trí ô nhận phép tính và bí danh tại đích.

## Đợt 3 — Các scene 3.3–3.6

**File sửa** — Bốn kịch bản `scripts/animations/level-three/3-3-having.mts`, `3-4-inner-join.mts`, `3-5-left-join.mts`, `3-6-multi-join.mts` và kiểm hồi quy liên quan trong `tests/animated-flow.test.ts`. `render-level-three.mts` chuyển `Scene.moves` thành `transfers`; scene HTML đã vẽ mọi phần tử ở cùng tiến độ.

- [x] Kiểm hợp đồng storyboard. 3.4 có một cảnh chuyển toàn cột với ánh xạ `0,1,2,3 → 0,1,2,3`. 3.5 dùng `0,1,3,4 → 0,1,2,3` từ bảng qua `WHERE`. 3.6 dùng `0,1,2,3,5 → 0,1,2,3,4` từ bảng sau phép kết lương. Xác nhận dòng đích và thứ tự cột bằng MDX.
- [x] Dùng một cảnh có `moves` với tham chiếu hàng `'all'` cho toàn bộ cột. Cấp cả bảng đích đầy đủ ngay trong dữ liệu cảnh; bộ dựng tự ẩn các ô đích đến khi chuyển xong. Bài 3.3 dùng cách này cho hai cột của `KD | 13` với tiêu đề nguồn, rồi thêm cảnh `AS [SoHoSo]` trong cùng bước logic. Hai cảnh trước vẫn chỉ ra vì sao `13 > 10` còn `10 > 10` sai.
- [x] Ở 3.4, giữ các ảnh tĩnh phụ và nhịp đối chiếu danh mục trong thay đổi đang có trong workspace. Ở 3.5, giữ thứ tự hai dòng trước sắp xếp, với `MaHD NULL` đọc được ở bảng đầu vào.
- [x] Ở 3.6, lấy dòng `NV021` từ `steps[2]` và `steps[3]`. Hiện cùng bảng sáu cột ở cuối cảnh kết lương và đầu cảnh chọn cột để thấy nguồn của họ tên và loại hợp đồng. Khi dòng lương đúng kỳ tới đích, ánh xạ kỳ và thực lĩnh vào cột đích 4 và 5 theo chỉ số từ 0. Bộ trọng số đã thử cho bảng sáu cột là `[1, 1.5, 1.55, 1.75, 1.65, 1.2]`. Bảng sau `SELECT` dùng cùng thứ tự trọng số với cột `KyLuong` được bỏ đi. Giữ `16457000` cùng khóa `HD2024-005`. Ở cảnh `ORDER BY`, ghi rõ bảng đang trích 3/5 cột để theo dõi việc xếp mã.
- [x] Chạy `node scripts/animations/render-level-three.mts <mã>` cho `3-3-having`, `3-4-inner-join`, `3-5-left-join` và `3-6-multi-join`. Nếu phải sửa bộ dựng cấp phần 3, đọc `sources` để xác định toàn bộ manifest cần xuất lại, gồm cả 3.1 và 3.2 khi chúng tham chiếu file đã đổi.

## Nghiệm thu từng đợt và toàn bộ

- [x] Kiểm GIF thực bằng `python .agents/skills/sql-course-gif/scripts/inspect-gif.py FILE --times ... --sheet FILE.png`. Chọn timestamp từ chính timeline dựng. Xem cảnh trước, ít nhất một khung giữa lúc tất cả cột đang trượt, khung vừa tới, nhịp tính hoặc đổi tên nếu có và khung giữ cuối. Kiểm lặp, khoảng đọc, chữ ở 720 px, số dòng, thứ tự cột và vị trí ô đích.
- [x] Kiểm manifest từng bài bằng `readAnimation` và đối chiếu hình tĩnh với khung GIF tương ứng. Chạy `npm test -- tests/animated-flow.test.ts tests/content-2-4.test.ts tests/content-joins.test.ts` ở mỗi đợt. Điều kiện đạt là bước logic, dữ liệu đầu cuối và ánh xạ cảnh liên quan đều khớp.
- [x] Cập nhật đoạn mô tả tương ứng trong [README dựng GIF](../../../scripts/animations/README.md). Chạy `npm test`, `npm run check`, `npm run build` và `npm run check:dist` cho gói hoàn chỉnh. Mở Astro preview và kiểm đúng các trang đã dựng lại. Xác nhận trang tải đúng GIF, có ảnh tĩnh ở đúng bước và đọc được bảng hoặc mở ảnh gốc. Ghi riêng giới hạn của khung trang 390 px và kết quả khi kiểm khối ảnh độc lập.
- [x] Lưu bằng chứng mới kèm mã bài, lệnh, mốc thời gian, SHA-256 và môi trường. Dùng thư mục đầu ra mới cho browser checks; các script đang ghi cứng vào hồ sơ cũ thì chạy phép kiểm tương ứng với đường dẫn tạm của lượt này. Ghi rõ mức kiểm SQL: đối chiếu nguồn MDX cho thay đổi chuyển động, kiểm live theo §3 và §5 nếu phát hiện cần đổi SQL hoặc dữ liệu.
- [x] Giao review tích hợp cho phần bộ dựng dùng chung ở đợt 2 theo §4.5. Giao thêm phần 3 nếu thay renderer hoặc giao diện dùng chung. Dùng reviewer mới `gpt-6.1-terra` / `high` / `fork_turns: none` với diff và bằng chứng liên quan. Lưu report gốc riêng với kết luận của tác giả.

Kết quả triển khai và các điều chỉnh trong lượt được ghi trong [hồ sơ kiểm](../../verification/2026-12-04-select-gif-dong-thoi.md).
