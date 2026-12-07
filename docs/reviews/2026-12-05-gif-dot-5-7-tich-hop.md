# Review tích hợp GIF đợt 5–7

## Kết luận và finding

**Cần xử lý một finding P2 về khả năng lưu giữ bằng chứng trước khi coi hồ sơ tích hợp là bền vững.** Chưa thấy lỗi nội dung hoặc kết nối xuyên bài có căn cứ trong các phần đã đối chiếu; nhận định này không thay các phép kiểm và review riêng từng bài. Không suy từ trạng thái Ready ra quyền phát hành.

**P2 — Bằng chứng gốc nằm trong thư mục bị Git bỏ qua.** Các hồ sơ `docs/verification/2026-12-05-gif-dot-5.md`, `-6.md`, `-7.md` dẫn tới log SQL, script đối chiếu, log cổng kiểm và ảnh giải mã trong `temp/`. `git check-ignore` xác nhận các log SQL đợt 5, 6 và `final-test.log` bị bỏ qua. Khi thư mục tạm bị dọn hoặc chuyển checkout, người khác không còn truy vấn/kết quả gốc hay log để đối chiếu với hash và kết luận lưu trong hồ sơ. Ví dụ: `temp/gif-dot-5/sql-live.json`, `temp/gif-batches-5-7-integration/sql-live-8-9-10.json`. Lưu bằng chứng tối thiểu cần tái kiểm, đã loại dữ liệu nhạy cảm, ở nơi theo dõi được; cập nhật đường dẫn, hash, phiên bản/phụ thuộc và điều kiện tái dùng trong hồ sơ. Không suy ra số liệu SQL sai chỉ từ vị trí lưu.

**Quan sát, không nâng thành blocker:** khung giải mã 3.5 tại 11,72 giây cho thấy ô NV047 đang chuyển che nhãn phạm vi trên bảng kết; bốn dòng đã tới vẫn thấy, và hồ sơ kiểm ghi nhãn đọc được trước/sau. Có thể nâng vị trí nhãn khi chỉnh cảnh sau; một khung chuyển tiếp ngắn không đủ căn cứ kết luận người học nhận sai phạm vi.

## Tiền đề từng đề và tự kiểm: đọc đề trước lời giải

Tôi đọc `task-6-prompts-only.md` trước khi mở MDX/YAML có lời giải và tự xác định các ý dưới đây. Không chép đáp án. Các vị trí đối chiếu sau đó là lời giảng hiện trên trang 3.8–3.10, không dùng bài sau để bù.

| Đề/câu tự kiểm | Tiền đề cần có và đối chiếu |
|---|---|
| 3-8-1 | Hai nhánh cùng cột, gộp bỏ dòng trùng và sắp chung: cấu trúc 3.8 giải thích. |
| 3-8-2 | Giữ cả số lần lặp trong và giữa nhánh; sắp kết quả chung: phần UNION ALL và minh họa riêng có giải thích. |
| 3-8-3 | So trùng cả bộ cột, hằng Unicode làm nhãn nguồn, tên cột từ nhánh đầu: đoạn vận dụng 3.8 nêu rõ; điều kiện thời gian và trạng thái đọc từ đề. |
| 3.8 tự kiểm: số lần, thêm nguồn, kiểm hai cột/sắp | Phân biệt UNION/ALL, toàn hàng và tương thích theo vị trí; lời giảng 3.8 bao phủ cả ba. |
| 3-9-1 | IN nhận một cột và có thể nhiều dòng; lọc theo trạng thái trong nhánh, không nhân hồ sơ: cấu trúc 3.9 có đủ. |
| 3-9-2 | EXISTS kiểm tồn tại với liên hệ mã, lọc phòng ở câu ngoài: mục vận dụng 3.9 nêu tương quan và phép lọc ngoài. |
| 3-9-3 | NOT EXISTS đảo sự tồn tại trong đúng phạm vi kỳ, không suy chưa từng có lương: 3.9 giảng phủ định phạm vi và đề xác định kỳ. |
| 3.9 tự kiểm: IN, bỏ liên hệ, NOT EXISTS | Một cột/nhiều dòng; hệ quả khi thiếu liên hệ; phủ định đúng điều kiện câu con đều được giải thích trong bài. |
| 3-10-1 | Câu con SELECT một giá trị cho mỗi hồ sơ, liên hệ mã, COUNT tập rỗng và lọc trạng thái: ví dụ hợp đồng và lời vận dụng 3.10 cung cấp cách chuyển sang đếm đơn. |
| 3-10-2 | SUM theo mã và phạm vi TuNgay, giữ NULL nếu rỗng: đoạn vận dụng phân biệt SUM và COUNT cùng vị trí điều kiện. |
| 3-10-3 | MAX ngày trong phạm vi, liên hệ mã, giữ NULL: 3.10 dẫn MAX đã học ở 3.1 và giải thích tập rỗng. |
| 3.10 tự kiểm: SELECT so IN, NV047, bỏ liên hệ, SUM | Giới hạn một ô, COUNT không GROUP BY, hệ quả bỏ liên hệ và NULL của SUM đều có lời giảng. NV047 hỏi ví dụ hợp đồng trong bài, không phải bài tập đếm đơn. |

## Đối chiếu tích hợp

- **Source và ID:** `lesson.mts` tách đầy đủ số bài khỏi ID, kiểm duy nhất tên MDX, metadata và unit SQL. Test có 3.7, 3.10, 3.19, nhiều unit, thiếu unit và tên bài trùng. Hai ID 3.8 nằm sát hai SQL tương ứng; nguồn chung phân biệt UNION/ALL theo bước. Manifest thêm `lesson.mts`, bộ dựng và phụ thuộc riêng; `animation-assets.ts` đối chiếu fingerprint, file và mapping bước. Test/build do tác giả chạy là bằng chứng các manifest hiện tại được chấp nhận, không chứng minh mọi thay đổi tương lai đều được khai báo phụ thuộc.
- **Mạch học:** 3.8 giải thích UNION khác JOIN và trùng theo toàn bộ hàng; 3.9 giới thiệu IN với một cột và EXISTS liên hệ mã; 3.10 phân biệt ô vô hướng với danh sách IN; 3.11 giải thích bí danh bảng dẫn xuất và phạm vi cột; 3.12 giới thiệu tên, thứ tự và phạm vi CTE, nêu đây là luồng logic. Không thấy chỗ nối giữa những ý này tự mâu thuẫn trong phần đã đọc.
- **JOIN và ranh giới:** thiết kế 3.5 yêu cầu các cặp khớp trước, dòng thiếu cặp vào riêng và NULL khi tới; khung giữa 11,72 giây tự xem cho thấy dòng đang chuyển và ô NULL đích chưa hiện. Phiếu/hồ sơ tác giả ghi các mốc còn lại và 3.6 giữ khóa, kỳ. Chưa tự xem hết vòng hoặc mọi khung giữa của cả bốn JOIN.
- **Bảng và điều khiển 3.8:** bản MDX có hai unit độc lập, mỗi unit có bốn bước và nhánh riêng. Log `final-browser.log` ghi hai figure, 6 và 4 ảnh tĩnh; hồ sơ kỹ thuật ghi probe so các bảng đầu vào riêng và thao tác một player không đổi player kia. Đây là bằng chứng tác giả, không phải UI do reviewer tự thao tác.
- **Bảo toàn và tài nguyên:** diff giao có thay đổi MDX, bộ dựng, manifest và tài nguyên mới; các manifest 3.1–3.3 được cập nhật theo phụ thuộc, hồ sơ ghi ảnh byte không đổi. Nhiều file mới đang untracked; khi bàn giao cần đưa đủ source, manifest, GIF/PNG và tài liệu tương ứng vào tập thay đổi, không chỉ file tracked. Tôi không tự kiểm từng byte của toàn bộ tài sản ngoài phạm vi.

## Bằng chứng kỹ thuật và giới hạn

Tác giả ghi `final-test.log` 72 tệp/663 test đạt; `final-check.log` 0 lỗi, 0 cảnh báo, 9 gợi ý; `final-build.log` dựng 204 trang; `final-dist.log` kiểm 286 trang/4.540 liên kết. `final-encoded.log` liệt kê 13 GIF với hash; `final-browser.log` ghi hash HTML và từng unit 3.4–3.12. Tôi đọc log, không chạy lại các cổng. Hash thực tế của ba log SQL đang có khớp phần đầu hash trong tài liệu; không tự chạy SQL/API, không kiểm chứng dữ liệu nền trực tiếp hay thực hiện UI/browser. Chưa đối chiếu toàn bộ kết quả SQL và từng cảnh giải mã với MDX.

Ở 390 px log ghi vỏ trang bài thật cho vùng nội dung rộng 0 px; ảnh gốc và bảng trong khung cô lập được kiểm riêng. Không coi kiểm cô lập là bằng chứng trang bài thật dùng được trên điện thoại. Đây là giới hạn layout hiện hành, chưa đủ căn cứ gán là hồi quy từ gói GIF. Chưa xác minh độc lập toàn bộ cảnh, ảnh cũ tại ranh giới, thời điểm tạo từng log so với toàn bộ phụ thuộc hoặc model thực tế của reviewer; phạm vi review là diff được giao và bằng chứng được chỉ định, không phải nghiệm thu lại từng bài.
