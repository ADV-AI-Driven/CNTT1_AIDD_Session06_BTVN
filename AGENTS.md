# Quy ước dự án Đặt phòng họp

Các quyết định dưới đây bổ sung cho mã nguồn hiện có và áp dụng cho mọi thay đổi trên giao diện và API (kết hợp hai ảnh mẫu trong `docs/design/`).

1. **Màu thương hiệu:** Dùng đỏ `#b3121b` cho tên ứng dụng trên header, nút hành động chính, mục điều hướng đang chọn (kèm gạch chân) và viền/chữ nút `Hủy lịch`.
2. **Thanh điều hướng:** Đầu trang có ba mục theo thứ tự: `Đặt phòng`, `Phòng họp`, `Lịch của tôi`.
3. **Định dạng ngày:** Hiển thị cho người dùng dạng `DD/MM/YYYY` (ví dụ `14/12/2026`); giữ nguyên `YYYY-MM-DD` khi gửi API và lưu SQLite.
4. **Định dạng giờ:** Hiển thị khoảng giờ dạng `HH:MM–HH:MM` (dấu gạch dài `–`, không khoảng trắng hai bên), ví dụ `09:00–10:00`.
5. **Trình bày bằng thẻ:** Mọi danh sách (phòng họp, lịch đã đặt) phải hiển thị dạng thẻ (card) đáp ứng tốt trên màn hình nhỏ, không dùng `<table>`.
6. **Màn `Phòng họp`:** Có bộ chọn ngày để xem tình trạng theo ngày (mặc định `14/12/2026` để thấy ngay dữ liệu seed hoặc ngày hiện tại); mỗi thẻ hiển thị tên phòng, `Sức chứa: <n> người`, các khung giờ đã đặt (hoặc `Còn trống cả ngày`) và nút `Đặt phòng này` chuyển sang màn `Đặt phòng` với phòng đó được chọn sẵn.
7. **Quản lý phòng:** Không tạo chức năng thêm, sửa, xóa phòng họp.
8. **Hủy lịch (không xóa dòng):** Khi hủy lịch, cập nhật trạng thái thành `Đã hủy` trong cơ sở dữ liệu (không `DELETE`); lịch đã hủy không còn chặn đặt trùng giờ, vẫn hiển thị trong `Lịch của tôi` với nhãn `Đã hủy` và ẩn nút `Hủy lịch`.
9. **Xác nhận trước khi hủy:** Bấm `Hủy lịch` phải hỏi lại người dùng trước khi gửi yêu cầu hủy.
10. **Trạng thái lịch:** Thẻ lịch chưa hủy hiển thị nhãn `Đã đặt` và có nút `Hủy lịch`; thẻ lịch đã hủy hiển thị nhãn `Đã hủy` (màu xám) và không có nút hủy.
11. **Phạm vi người dùng:** Không làm màn đăng nhập; lọc `Lịch của tôi` theo người dùng thử `Nam`.
12. **Ngôn ngữ & dữ liệu mẫu:** Mọi nhãn và thông báo người dùng bằng tiếng Việt; không chép dữ liệu giả trong ảnh mockup (như `"Ôn tập sprint"`) vào mã nguồn hay cơ sở dữ liệu.
