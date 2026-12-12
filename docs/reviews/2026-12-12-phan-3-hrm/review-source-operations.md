# Review source độc lập: đối soát và UAT phần 3

## Phạm vi và phương pháp

Đối chiếu source tại worktree `C:/Users/Lam/.codex/worktrees/hrm-phan-3/SQL Lession`, HEAD `fdccd794dbce53625996bf0a92f2a1a395d1db7d` cùng thay đổi chưa commit, so với mốc giao `9650fdc`. Đọc toàn bài 3.20–3.21 cùng các khối; đọc phần thêm 3.1/3.6 và phần quanh nó; đối chiếu tiền đề trực tiếp 3.10, 3.16, 3.18 và hồ sơ công ty khi cần. Sáu đề 3.10 được rà thêm ở phạm vi đề, lời giải và tiền đề liên quan, không phải review toàn bài 3.10. Không đọc report cũ.

Đã lọc toàn bộ trường answer/check khỏi YAML trước khi đọc đề, tự xác định cách làm từng đề, sau đó mới xem answer. Không chép answer vào báo cáo. Cấu hình model/effort thực tế không có bằng chứng do công cụ cung cấp trong lượt này; không tự nhận đã xác minh. Không kiểm HTML, UI, GIF, SQL live, API, seed, dữ liệu thực tế hay build; các nhận xét về kết quả chỉ là đối chiếu logic source, không chứng minh thực thi. File hoặc tiền đề đổi thì cần kiểm lại.

## Finding

1. **Thiếu ví dụ hoàn chỉnh sửa và kiểm báo cáo 3.21.** `src/content/lessons/3-21-uat-bao-cao-phong.mdx:34`–`76`: bài nói chọn `MaPB` từ `QuaTrinh` và điều kiện hiệu lực, nhưng SQL duy nhất đang trả phòng hiện tại sai; sau đó chỉ nêu kết quả sai và gửi ca thử, không cho thấy câu đã sửa lẫn kết quả sau sửa tại các mốc. Người học phải tự lắp phép sửa rồi tự tin rằng số phòng đã đúng, trong khi mục tiêu bài và tình huống yêu cầu tìm/sửa/kiểm. Bài 3.16 đã dạy điều kiện hiệu lực nên đây là thiếu minh họa vận dụng tại chỗ, không phải chưa từng dạy cú pháp. Đề xuất sau ví dụ sai, vận dụng cùng tình huống: chỉ rõ thay nguồn phòng, ràng buộc hai đầu và trình bày kết quả đã sửa tối thiểu ở mốc trước chuyển; đối chiếu ngày chuyển và sau chuyển theo bảng ba mốc. Tách câu hiện tại và câu sửa để không nhầm bằng chứng lỗi với kết quả đã sửa.

2. **Thiếu phép lần đại diện ở bước khó của 3.20.** `src/content/lessons/3-20-doi-soat-cong-luong.mdx:34`–`38`, `:120`–`:237`: lời giảng nêu nguyên tắc và luồng đầu đã nhảy tới 17 công/2 phép của NV013, rồi 19 mong đợi; không chỉ một ngày trong khoảng đơn khớp lịch ra sao, trường hợp cùng ngày hiện hai đơn được `DISTINCT` giữ thế nào, hoặc vì sao `COUNT(c.Ngay)` sau kết trái nhận biết ngày trùng còn `COUNT(*)` đếm ngày phép. Đây là chuỗi phép mới kết hợp thiết yếu của đề 2–3; chỉ nhìn tổng có thể chép mẫu mà không phân biệt số dòng phép với số ngày trùng công. Đề xuất lần một ví dụ nhỏ trên đúng tình huống, nêu một cặp mã/ngày trước và sau khử trùng và cách phân biệt cột NULL khi không khớp; nếu dùng dữ kiện giả định trùng đơn thì ghi rõ giả lập, không khẳng định dữ liệu gốc có trường hợp đó.

3. **Đề 3.20-2 chưa rõ mã có đơn nhưng không có ngày lịch được xuất không.** `src/content/exercises/3-20-doi-soat-cong-luong.yaml:20`–`:32`: “Tìm mọi mã có phép năm đã duyệt trong tháng 9 ... lấy số ngày theo lịch” có thể đọc là giữ người có đơn phủ tháng nhưng chỉ phủ cuối tuần/lễ, với số ngày lịch bằng 0. Hướng giải và answer kết trong với lịch và nhóm kết quả nên chỉ xuất mã có ít nhất một ngày lịch khớp. Người học có thể làm theo cách hợp lý nhưng khác phạm vi chấm. Đề xuất nói rõ “mã có ít nhất một ngày trong lịch thuộc đơn phép năm đã duyệt”, hoặc nếu thực sự muốn giữ mã không có ngày lịch thì sửa cả yêu cầu và cách kiểm tương ứng. Chưa xác định được dữ liệu hiện hành có trường hợp này hay không; đây là vấn đề đặc tả, không kết luận answer sai với bộ mẫu.

4. **Thuật ngữ UAT chưa được giải nghĩa trước khi dùng.** `src/content/lessons/3-21-uat-bao-cao-phong.mdx:3`, `:98`: tiêu đề và câu tự kiểm dùng “UAT”, bài không nói đó là kiểm thử nghiệm thu của người dùng/nghiệp vụ trước khi chấp nhận báo cáo; các bài 3.16 chỉ nhắc “hồ sơ UAT” mà không định nghĩa. Người mới không biết phiếu này phục vụ quyết định gì, khác việc chỉ chạy SQL ra sao. Đề xuất giải thích ngắn lần đầu trong phần chính, gắn ngày chốt, kỳ vọng, thực tế và phạm vi thử vào bằng chứng nghiệm thu; sửa chỗ nhắc trước ở 3.16 nếu cần tính liên tục.

5. **Phần ứng dụng và định dạng hai bài mới chưa theo quy ước.** `3-20-doi-soat-cong-luong.mdx:248`–`:252`, `3-21-uat-bao-cao-phong.mdx:85`–`:89`: mỗi bài chỉ có một ý chung thay vì 2–4 ý có tên và việc làm/mục đích theo §2.3. Ngoài ra lời văn dùng trần nhiều tên bảng/cột, từ khóa, mã và ngày, ví dụ `3.20:34`–`:38`, `3.21:34`–`:44`, không đánh dấu code theo §2.2. Đây là lỗi trình bày, không làm thay đổi logic SQL. Đề xuất chỉnh tại chỗ, không kéo dài bằng lặp lý thuyết.

## Bảng tiền đề từng đề và tự kiểm

| Đề/câu | Hướng giải đã tự xác định trước answer; tiền đề nguồn | Đánh giá source sau đối chiếu |
|---|---|---|
| 3.20-1 | Lọc khoảng tháng, nhóm mã, đếm dòng công; bài 3.20 đoạn đầu nêu khóa mã/ngày và đếm. | Đủ; answer khớp hướng. |
| 3.20-2 | Lấy lịch thuộc khoảng đơn đã duyệt, khử trùng cặp mã/ngày rồi đếm theo mã; bài 3.20 cấu trúc mới. | Có tiền đề nhưng cần lần ví dụ và chốt phạm vi mã không có ngày lịch, finding 2–3; answer khớp cách hiểu có ngày lịch. |
| 3.20-3 | Gom công, phép, lương độc lập; hợp mã, kết trái; giữ NULL khi thiếu công, trùng công/phép hoặc thiếu lương, lọc NULL/lệch; 3.20 cấu trúc mới và bài 3.6/3.8/3.11. | Nguyên tắc có trên trang; finding 2 làm bước phép khó tự tái tạo; answer cùng hướng trên giả định khóa. |
| 3.20 tự kiểm thiếu lương | UNION giữ mã công, kết trái không khớp lương cho NULL; 3.20 cấu trúc mới. | Đủ; câu trả lời phù hợp. |
| 3.21-1 | Chọn phòng từ lịch sử, lọc khoảng bao gồm hai đầu và trạng thái làm việc tại ngày chốt, đối chiếu ba ngày; 3.16 giải hiệu lực, 3.18 nghỉ việc, bảng mốc 3.21. | Có tiền đề để tự làm; answer phù hợp với ba mã giả lập. Thiếu ví dụ sửa/kiểm tại phần chính theo finding 1; phiếu bàn giao là tự kiểm, không kiểm bằng SQL. |
| 3.21 tự kiểm phiếu NV001 | So kỳ vọng KD với thực tế KT tại 31/08; nêu luật, truy vấn và phạm vi ba mã; 3.21 bảng mốc, kết quả và Ứng dụng. | Có thông tin nhưng “UAT” chưa giải nghĩa, finding 4. |
| 3.10-1 | Câu con đếm theo mã và trạng thái, không nhóm để rỗng thành 0; 3.10 phần SELECT. | Đủ; answer khớp. |
| 3.10-2 | Câu con SUM theo mã, trạng thái và khoảng bắt đầu, giữ NULL nếu rỗng; 3.10 phần SELECT và giải thích SUM. | Đủ; answer khớp. |
| 3.10-3 | Câu con MAX ngày bắt đầu theo mã và mốc, giữ NULL nếu rỗng; 3.10 phần SELECT và giải thích MAX. | Đủ; answer khớp. |
| 3.10 / ID 3-11-1 | Bảng dẫn xuất nhóm phòng hiện lưu với trạng thái đang làm, lọc ngưỡng ở ngoài; 3.10 phần FROM. | Đủ; answer khớp. |
| 3.10 / ID 3-11-2 | Bảng dẫn xuất lọc trạng thái và tháng bắt đầu, cộng theo mã, ngoài lọc ngưỡng; 3.10 phần FROM, SUM đã học. | Đủ; answer khớp. |
| 3.10 / ID 3-11-3 | Bảng dẫn xuất cộng thực lĩnh các kỳ theo mã, ngoài lọc ngưỡng; 3.10 phần FROM, SUM đã học. | Đủ; answer khớp; tổng kỳ đã được giới hạn nghĩa trong đề. |

## Phần giữ được và giới hạn

Bổ sung 3.1 phân biệt COUNT dòng và COUNT DISTINCT mã, có nêu bỏ NULL; ví dụ ba hợp đồng/một mã rõ. Bổ sung 3.6 nêu đúng vì sao số người vẫn giữ mà số dòng/tổng tiền tăng; ngay phần trước đã có ví dụ NV021 và kiểm ứng viên, nên không cần giả định đã kiểm SQL để công nhận mạch giải thích. Đây chỉ là review phần bổ sung, không tuyên bố đã review toàn bộ đề/câu tự kiểm 3.1 hay 3.6.

3.20 ghi rõ lịch 20 ngày, đơn qua kỳ, khử trùng ngày phép, giữ các mã thiếu và không cộng ngày trùng công/phép; đó là các điều kiện đáng giữ. 3.21 chọn ba mốc trước/đúng/sau ngày chuyển và một người không chuyển, nhắc nhóm giả lập đúng một khoảng khớp và tổng đúng không chứng minh từng phòng đúng. Chưa kiểm độc lập số liệu nguồn hoặc tính khả thi của editor/chấm/phiếu tự kiểm.

SHA-256 tại thời điểm đọc (theo thứ tự lesson 3.20, lesson 3.21, YAML 3.20, YAML 3.21, YAML 3.10, lesson 3.1, lesson 3.6):

```text
C37E86202CD3866861D6376A5B9085FA0B795FF7740DA8154CFB95C2DE5EC6EF
B9B6FE68FB43650419F5F6BB2D6DC5595024DCA53301576A2F0E2045622CC1D8
7203542B9D430995E20565062A95E8D6D2B970992CC120811EAF109E9FE8DF23
03450014338C341AAB9D15065EA1051990D2783B4C8026462C42344D16652744
EC4516098F37F126C167B28C594B5241CF4836985E05F5C6C53E8F98E3C777B9
3FA95485CEE810F82F48E3A8A109241DBFD3DD70347D91B4B558B837F3406A84
0D6BC6CB2FC9B0B669A900E3636A52425CD20A1630BDF32650314DC6590CCF16
```
