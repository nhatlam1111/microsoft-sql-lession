# Review tích hợp GIF đợt 3 — 2.7–2.9

Đóng vai Business Consultant khó tính, muốn chuyển sang BA hoặc PM, học Microsoft SQL Server để đủ hiểu và phản biện developer.
Học thử từ góc nhìn người học, soi từng câu từng chữ: chỗ mơ hồ, thuật ngữ chưa giải thích, thiếu điều kiện, ví dụ gây hiểu nhầm hoặc kiến thức không chính xác.
Review chân thật: có lỗi thì chỉ rõ và giải thích; đúng thì công nhận; chưa xác minh được thì nói rõ, không đoán hay cố bới lỗi.
Phải luôn tự đặt ra các câu hỏi tại sao, để làm gì, vì sao như thế,..., và xem bài học có trả lời được hay không.

## Kết luận theo phạm vi giao

**Spec:** Không thấy sai lệch cần sửa trong bộ dựng và các khung đã xem so với brief đợt 3 và §2.6a. **Chất lượng:** Không phát hiện lỗi trọng yếu trong các điểm đã kiểm; chưa đủ căn cứ kết luận toàn bộ trải nghiệm hoặc nghiệm thu phát hành. Đây là review tích hợp bộ dựng, không phải review toàn bài/đề/YAML. Không có finding cần giao sửa trong phạm vi đã kiểm.

## Kiểm độc lập

- Đọc brief, diff được giao, `expression-table-story.mts`, ba wrapper, `render-table-flow.mts`, manifest và các đoạn query/steps trực tiếp liên quan. Wrapper truyền đúng ID, builder và đường dẫn phụ thuộc riêng. Bộ dựng đưa mã cảnh, token, loader, encoder, font, query/steps và wrapper vào fingerprint; `readAnimation` kiểm fingerprint, hash tài nguyên và hình cho từng bước.
- Chạy độc lập `readAnimation` với unit hiện tại: ba fingerprint lần lượt `41c919f5fad1bbf1091420b4c6c987da39a3ecc07e38d0e3e96dbc0efb5d8fa9`, `0192c754aa35c51fc5846d8065b0cd2aa33e61ecca59f61c19e58e1f959c8187`, `821032c886842076f32051e1fd7b08e8cdf9c1885db59296cab6ccda3851f447`; mỗi manifest kiểm đủ sáu file. Đây là kiểm tính khớp hiện tại, không chứng minh các lệnh dựng cũ đã chạy với bản này. SHA-256 source kịch bản hiện tại: `146596f6bf3f4619b2391666d3c48fbf22e597cc609cf71654ffdbae01a5d630`.
- Xem độc lập các sheet 2 và 3 của từng bài trong `temp/gif-dot-3/`. 2.7 cho thấy `NV011 → 011 - LÝ MINH KHOA → 12`, `NV007 → 007 - BÙI THANH SƠN → 13`; số 0 đầu và dấu đọc được. Kết quả xuất hiện tại dòng trước khi thu cột và đổi tên.
- 2.8: từ 21/10/2026 tới 31/10, 13/11, 14/11 lần lượt là 10, 23, 24 ranh giới ngày; khung cuối xếp `HD2025-014`, `HD2026-004`, `HD2024-008` theo ngày. Source bổ sung `HD2026-004` từ `where.rows` vào cảnh nguồn cùng bốn cột; bước WHERE trong MDX có dòng này, và code kiểm dòng giữ khớp bốn cột. Nó không nằm trong trích `source.rows` ban đầu; không suy đây là bằng chứng SQL live độc lập.
- 2.9: `NV003` vào 2023-06-01 nên cả mốc một năm và ba năm đều trước ngày chốt, nhánh ba năm đầu thắng; `NV025` qua nhánh thứ hai, `NV045` tới ELSE. Ba nhãn và thứ tự xét thể hiện ở các sheet đã xem.
- Source và ảnh đã xem nhất quán với trình tự lọc → ô tính trên hàng → thu cột nếu có → bí danh → xếp nguyên dòng; ảnh giữa lúc tính/thu/xếp và cảnh giữ kết quả có trong các sheet được xem. Riêng 2.8 giữ toàn bộ bốn cột nguồn được chọn nên không có nhịp thu cột.

## Bằng chứng tác giả và giới hạn

Evidence tác giả ghi đã dựng ba bộ, kiểm scene trên Chrome, test 41/41, giải mã GIF và đối chiếu SQL live cũ theo hash. Các kết quả đó là báo cáo của tác giả, không phải lệnh hoặc phép kiểm độc lập của reviewer. Tôi chưa dựng lại, chưa tự giải mã GIF hoặc chứng minh pixel của các sheet trùng file GIF. Không mở browser, không kiểm HTML build, UI/bàn phím/giảm chuyển động/lỗi tải ảnh hay 390 px, không chạy SQL/API; không kết luận SQL live hiện tại. Các kiểm này cần bằng chứng riêng phù hợp phiên bản. Không đọc toàn bộ bài và từng đề vì không thuộc phạm vi review tích hợp được giao.

Ngữ cảnh review được giao độc lập; cấu hình model/effort do công cụ điều phối chỉ định, không có bằng chứng trong lượt này để xác minh model thực tế.
