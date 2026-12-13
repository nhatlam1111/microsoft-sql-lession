# Review độc lập slide cơ bản — trọng tâm 2.5

- Phạm vi: `co-ban.mdx` toàn bộ slide; đối chiếu riêng 2.5 với bài nguồn, `FunctionDiagram.astro`, `SqlFlow.astro` và HTML hai trang. HEAD được giao `17f7a2a`; source/component còn thay đổi chưa commit. Không dùng kết luận review cũ.
- Cấu hình reviewer được giao: `gpt-6.1-terra`, effort `high`, ngữ cảnh mới; công cụ không chứng minh model thực tế. Không có số liệu token/chi phí trong phạm vi kiểm.

## Finding

Không phát hiện lỗi cần sửa trong phạm vi đã kiểm. Sơ đồ ghi rõ trích phòng VH; loại NV033 vì ngày nghỉ có giá trị, giữ NV008/NV044 vì ngày nghỉ `NULL`; email NV008 giữ nguyên, email `NULL` của NV044 nhận nhãn. Các giá trị này khớp bài 2.5. Phần chữ nêu nghĩa `NULL`, cách lọc, lựa chọn giá trị đầu tiên khác `NULL` và nhãn chỉ ở báo cáo.

## Tiền đề hai đề 2.5

| Đề | Tiền đề trước lời giải | Đánh giá |
| --- | --- | --- |
| Email còn thiếu | Bảng trích có ngày nghỉ và email; cấu trúc và sơ đồ ngay trước đề nêu `IS NULL`, quy ước ngày nghỉ và cách `COALESCE` giữ email có sẵn hoặc tạo nhãn. | Đủ để xét hai cột trong bảng trích. Truy vấn đưa cả người có email vào danh sách, không tự lọc email thiếu. |
| Loại một ngày nghỉ | Bảng trích có ngày nghỉ; `IS NULL` và kết hợp điều kiện đã hiện trước đó; lời dẫn đề nêu `OR` và so sánh với `NULL` chưa xác định. | Đủ để xét từng dòng trong phạm vi phòng VH; điều kiện ngoặc trong SQL giữ phạm vi phòng cho cả hai vế. |

## HTML và giới hạn

Hai HTML được đọc đều chứa sơ đồ mới, hai email và hai câu hỏi 2.5. Kiểm sự hiện diện nội dung không chứng minh toàn bộ build khớp từng phụ thuộc hay đã thử UI. Không chạy SQL, API, browser, test hoặc build; chưa xác minh hiển thị thực tế, bàn phím, tương tác, dữ liệu live hay kiểm hồi quy component. Bài và component/HTML thay đổi thì cần kiểm lại phần phụ thuộc.

SHA-256 lúc review:

- Slide `037006c299f7b107620ee9b12d35bb1095c786fd5f87b0da5065c0f2d89f2823`; bài 2.5 `8106263f3d61e528a7f3a85c76c6220d39cb105d63ba02bd8419e1bfb04a6ab9`.
- FunctionDiagram `fd1520b92bc9477070a099f4abb7f48b83d9b14cc2631af86050eca8f9f898f3`; SqlFlow `c7aac5f83d89e5f2c6979ceb35df54226deee393823309bbe5bba789302356c8`.
- HTML lớp `28ec6cf741d20659a390e0424de3066acfc64cb773314d7361fa65e4b8a41672`; HTML người giảng `368e2534d7a8b06441bd31cb3f52368487f724ab44a6beec181a6f605bc07eeb`.
