# Review tích hợp: SELECT chuyển cột đồng thời

Ngày 04/12/2026. Reviewer được cấu hình `gpt-6.1-terra`, `high`, ngữ cảnh mới; không có bằng chứng độc lập về model thực tế. Gói review là diff working tree so với `5fd3689` cho các scene, renderer, storyboard, test, README và 12 bộ tài nguyên 2.2–2.9, 3.3–3.6 được giao. Các thay đổi 2.1 và phần JOIN/ảnh tĩnh bổ sung 3.4 có sẵn từ trước, không quy cho đợt này. Đây là review tích hợp giới hạn vào thay đổi minh họa, không phải review toàn bài hay từng đề.

## Finding

**P2 — Hai giá trị xuất hiện ở bảng JOIN lương mà không có ở đầu vào đang minh họa.** `scripts/animations/level-three/3-6-multi-join.mts:52–57`: bảng “Hồ sơ – hợp đồng” chỉ hiện `MaNV`, `MaHD`, nhưng bảng `joined` sáu cột ở đích có thêm `HoTen`, `LoaiHD`; chuyển động chỉ mang `KyLuong`, `ThucLinh` từ bảng lương. Hai cột mới đã có sẵn ở đích mà không thấy từ đâu đi tới, gây đứt mạch theo dõi NV021 trước cảnh SELECT, đặc biệt khi chính hai cột này được thêm vào phạm vi SELECT. Đề xuất giữ bốn cột liên quan từ cặp hồ sơ–hợp đồng cuối bước trước sang đầu JOIN lương, để nguồn của các ô ở đích được nhìn thấy. Nhận xét dựa trên source tại thời điểm review, không khẳng định đã kiểm UI hoặc SQL live.

## Phần giữ được qua đọc source

- 2.2–2.4 tạo cùng một nhịp cho bốn cột, đánh dấu các cột nguồn và đưa bí danh vào cảnh sau. Source có kiểm sự khớp giữa dòng lọc và dòng chiếu; 2.4 lấy cùng sáu dòng qua sắp xếp và TOP. Không tự nhận đã quan sát từng khung ảnh.
- Bộ dựng 2.5–2.9 chỉ gom dãy đầu các thao tác nguyên cột trong SELECT; `completed` tăng theo số thao tác, các phép tính và sắp xếp vẫn đi nhịp riêng. Source tiếp tục dùng ô nguồn/đích theo từng thao tác, kể cả nhánh RIGHT. Test mới kiểm kích thước nhóm và hợp đồng chuyển; chưa tự chạy test.
- 3.3 chuyển đồng thời cả hai cột nguyên tiêu đề từ kết quả HAVING, sau đó đổi `SoHoSo`; các cảnh so sánh 13 > 10 và 10 > 10 vẫn có trong source. 3.4 dùng thứ tự 0,1,2,3; 3.5 dùng 0,1,3,4 và loại cột MaHD; 3.6 dùng chỉ số tính từ tên cột và assert dòng đích. Renderer cấp ba áp cùng progress cho các transfer, `all` gồm tiêu đề và hàng. Các cảnh JOIN và hai ảnh tĩnh phụ 3.4 vẫn được khai báo, song không đánh giá lại toàn bộ thay đổi JOIN có trước.
- Mốc 2.2 và 2.3 được thay, 2.4 giữ ảnh tĩnh ở cảnh alias; với 3.3 ảnh cuối bước SELECT thuộc cảnh alias. Cơ chế lấy ảnh dùng thời gian GIF, không suy ra tính đúng của hình chỉ từ mã.

## Kiểm thực hiện và giới hạn

- Đã đọc diff/source trong phạm vi; kiểm độc lập bằng Pillow ở chế độ chỉ đọc cho 12 GIF và các ảnh `scenes`: mọi ảnh tĩnh đều khớp pixel với ít nhất một khung của GIF tương ứng, và SHA-256 từng file được manifest liệt kê đều khớp. Việc này không chứng minh ảnh trùng đúng thời điểm dự kiến hoặc nội dung dễ đọc.
- SHA-256 tại thời điểm review: `3-6-multi-join.mts` `134b60d69943c49b2865b74485a514a628f1ca2752553f73f70e17411998b714`; `render-flow.mts` `73b0021f24e41d22ec24b43b86c770840d3a910fdb74d34e4db1d19289efd94c`; `storyboard.mts` `f501383deb8adb350e0d909d9c48ed091ac407c7c20dd625b8b5b94745c160c5`; GIF 3.6 `9f92dc7410f676ab693ff34124349e072b59bc35724db2e00e084e8d7c3d27a1`. Khi source hoặc GIF thay đổi, kiểm tương ứng cần lặp lại.
- Chưa trực tiếp xem các khung giữa, kiểm 720/390 px, mốc cố định 15000/20500 ms, vòng lặp hay sự dễ đọc; chưa kiểm HTML build, UI/bàn phím, lỗi tải ảnh hoặc giảm chuyển động. Không chạy build/test, không gọi SQL/API; không coi kiểm source hay pixel là thay thế các kiểm này. Không có cơ sở xác nhận SQL live, độ mới fingerprint đầu vào, hay kết luận phát hành từ review này.
- Quyết định để riêng: giữ phạm vi 2.1 và 3.1–3.2 ngoài review này; giữ các cảnh JOIN và ảnh tĩnh bổ sung 3.4 từ workspace trước đó. Mọi test phát hành, preview và kiểm từng GIF theo kế hoạch vẫn cần bằng chứng tương ứng; không diễn giải thiếu bằng chứng thành lỗi kỹ thuật đã chứng minh.
