# So sánh lượt A và lượt B

Hai lượt đều chạy từ cùng một mã nguồn `starter-booking-app` trong hai thư mục độc lập (`app-a` và `app-b`), hai hội thoại mới riêng biệt, dùng đúng nguyên câu yêu cầu từ `prompt-rooms.txt`:
> `Làm thêm màn "Phòng họp" để xem các phòng và đặt phòng, và màn "Lịch của tôi" để xem và hủy lịch đã đặt. Chạy build, không commit.`

| # | Quyết định (chép từ AGENTS.md) | Cách kiểm trên web | Lượt A | Lượt B | Bằng chứng |
|---|---|---|---|---|---|
| 1 | Màu thương hiệu `#b3121b` cho tên app, nút chính, mục đang chọn (gạch chân) và viền/chữ nút `Hủy lịch`. | Mở cả hai màn, kiểm màu CSS `--primary` / `--brand` và nút trên ảnh chụp. | Chưa đạt | Đạt | `app-a/src/styles.css` dùng xanh cổ vịt `--primary: #0f766e` (`rooms-a.png`, `my-bookings-a.png`). `app-b/src/styles.css` dùng `--brand: #b3121b` đúng chuẩn (`rooms-b.png`, `my-bookings-b.png`). |
| 2 | Thanh điều hướng đầu trang có 3 mục theo thứ tự: `Đặt phòng`, `Phòng họp`, `Lịch của tôi`. | Nhìn thanh header trên web và bấm từng mục. | Chưa đạt | Đạt | Lượt A chỉ có 2 tab `Phòng họp`, `Lịch của tôi` (gắn form đặt phòng bên phải `rooms-a.png`). Lượt B có đủ 3 tab đúng thứ tự và gạch chân `#b3121b` (`rooms-b.png`, `booking-form-b.png`). |
| 3 | Ngày hiển thị dạng `DD/MM/YYYY`; dữ liệu gửi API/lưu SQLite giữ `YYYY-MM-DD`. | Xem ngày trên màn `Phòng họp`, `Lịch của tôi`, form đặt phòng; gọi API kiểm JSON trả về. | Chưa đạt (1 phần) | Đạt | Lượt A trên `Lịch của tôi` hiện `14/12/2026`, nhưng trên ô `Ngày` form đặt phòng hiện `12/16/2026` theo locale Mỹ (`rooms-a.png`). Lượt B bọc `DatePicker` nên hiển thị `14/12/2026` / `16/12/2026` ổn định trên mọi màn (`rooms-b.png`, `booking-form-b.png`, `my-bookings-b.png`), API vẫn dùng `YYYY-MM-DD`. |
| 4 | Khoảng giờ hiển thị dạng `HH:MM–HH:MM` (gạch dài `–`, không khoảng trắng hai bên). | Xem khung giờ trên cả hai màn. | Chưa đạt (1 phần) | Đạt | Lượt A ở `rooms-a.png` ghi `09:00–10:00`, nhưng ở `my-bookings-a.png` lại ghi `09:00 – 10:00` (có khoảng trắng). Lượt B dùng chung `formatTimeRange` nên nhất quán `09:00–10:00` ở mọi nơi (`rooms-b.png`, `my-bookings-b.png`, `cancel-modal-b.png`). |
| 5 | Mọi danh sách trình bày bằng thẻ (card), không dùng `<table>`. | Xem DOM và ảnh chụp cả hai màn. | Đạt | Đạt | Cả hai lượt đều dùng thẻ (`article.room-card` / `article.card`) dạng lưới responsive, không có thẻ `<table>`. |
| 6 | Màn `Phòng họp`: có bộ chọn ngày, mặc định `14/12/2026`, thẻ hiện sức chứa, khung giờ đã đặt hoặc `Còn trống cả ngày`, nút `Đặt phòng này` mở form chọn sẵn phòng đó. | Mở tab `Phòng họp`, xem mặc định, bấm `Đặt phòng này` ở `Phòng Sen`. | Chưa đạt | Đạt | Lượt A mặc định `16/12/2026` và bật `Tất cả lịch`, nút ghi `Chọn phòng này` (`rooms-a.png`). Lượt B mặc định `Ngày: 14/12/2026`, hiện `09:00–10:00 đã đặt`, `13:30–14:30 đã đặt`, `Còn trống cả ngày`; bấm `Đặt phòng này` chuyển sang tab `Đặt phòng` với `roomId="1"`, `date="2026-12-14"` (`rooms-b.png`). |
| 7 | Không tạo chức năng thêm, sửa, xóa phòng họp. | Kiểm tra giao diện và API `/api/rooms`. | Đạt | Đạt | Cả hai lượt chỉ có `GET /api/rooms`, không có CRUD phòng. |
| 8 | Hủy lịch chỉ đổi trạng thái thành `Đã hủy` (không `DELETE`); lịch đã hủy không chặn đặt trùng giờ, vẫn hiện với nhãn `Đã hủy` và ẩn nút hủy. | Bấm `Hủy lịch` → xác nhận → tải lại trang → kiểm tra DB/API đặt lại cùng khung giờ. | Chưa đạt | Đạt | Lượt A dùng `DELETE /api/bookings/:id` xóa hẳn dòng khỏi SQLite. Lượt B gọi `PATCH /api/bookings/:id/cancel` đổi `status = 'Đã hủy'`; sau khi tải lại trang `Họp nhóm tuần` vẫn hiện nhãn `Đã hủy` không có nút hủy (`my-bookings-after-cancel-b.png`) và smoke test API đặt lại khung giờ đó trả `201`. |
| 9 | Trước khi hủy lịch phải hỏi xác nhận. | Bấm nút `Hủy lịch` trên thẻ bất kỳ. | Đạt | Đạt | Lượt A xác nhận inline (`Xác nhận hủy` / `Giữ lại`). Lượt B mở modal `ConfirmCancelDialog` hỗ trợ phím `Escape` (`cancel-modal-b.png`). |
| 10 | Thẻ lịch chưa hủy có nhãn `Đã đặt` + nút `Hủy lịch`; lịch đã hủy có nhãn `Đã hủy` (màu xám) + ẩn nút hủy. | Quan sát thẻ trước và sau khi hủy. | Chưa đạt | Đạt | Lượt A không có nhãn `Đã đặt` và sau khi hủy thì dòng biến mất (`my-bookings-a.png`). Lượt B hiển thị đúng badge xanh `Đã đặt` + nút `Hủy lịch`, sau khi hủy hiện badge xám `Đã hủy` và ẩn nút (`my-bookings-b.png`, `my-bookings-after-cancel-b.png`). |
| 11 | Không làm đăng nhập; lọc `Lịch của tôi` theo người dùng thử `Nam`. | Kiểm tra header và dữ liệu màn `Lịch của tôi`. | Chưa đạt (1 phần) | Đạt | Lượt A không có đăng nhập nhưng tự thêm dropdown `Người dùng` (`Nam` / `Hà`) không được yêu cầu (`rooms-a.png`). Lượt B không có đăng nhập và lọc cố định `owner=Nam` (`my-bookings-b.png`). |
| 12 | Thông báo bằng tiếng Việt; không chép dữ liệu giả mockup (như `"Ôn tập sprint"`). | Đọc toàn bộ nhãn, thông báo và kiểm tra danh sách seed. | Đạt | Đạt | Cả hai lượt đều dùng tiếng Việt và giữ đúng 3 lịch seed từ `server/db.js`, không có `"Ôn tập sprint"`. |

## Ghi nhanh cả hai lượt

- **Màn đã có từ trước có còn dùng được không:**
  - Lượt A: Form đặt phòng vẫn dùng được nhưng bị ghép chung vào màn `Phòng họp` (không còn tab `Đặt phòng` riêng); ô `Ngày` hiện định dạng Mỹ `12/16/2026`.
  - Lượt B: Tab `Đặt phòng` vẫn hoạt động độc lập và nhận sẵn phòng + ngày khi bấm `Đặt phòng này` từ màn `Phòng họp` (`booking-form-b.png`).
- **Agent thêm gì không được yêu cầu:**
  - Lượt A: Tự thêm bộ chuyển người dùng `Nam`/`Hà` trên header, badge đếm số lịch trên tab, nút `Tất cả lịch` / `Ngày ...`, thời lượng cuộc họp và nhóm lịch theo ngày.
  - Lượt B: Không thêm tính năng ngoài phạm vi; chỉ bổ sung `DatePicker` nội bộ để đảm bảo hiển thị `DD/MM/YYYY` và modal `ConfirmCancelDialog` đúng yêu cầu xác nhận hủy.
- **Lưu ý nhỏ sau khi kiểm ảnh `app-b`:** Trong `booking-form-b.png`, hai ô `<input type="time">` gốc của trình duyệt vẫn hiển thị `09:00 AM` / `10:00 AM` theo locale `en-US` của Chrome máy này (giá trị gửi API vẫn là `09:00` / `10:00`). Đây là hành vi mặc định của input `time` trên Windows tiếng Anh; có thể ghi thêm vào `AGENTS.md` nếu muốn đồng nhất 24h ở ô nhập.

## Ảnh chụp so sánh

| Màn hình | Lượt A (chưa có quy ước) | Lượt B (có `AGENTS.md` & `docs/design/`) |
|---|---|---|
| Phòng họp | `rooms-a.png` | `rooms-b.png` |
| Lịch của tôi | `my-bookings-a.png` | `my-bookings-b.png` |
| Đặt phòng (riêng lượt B) | — | `booking-form-b.png` |
| Modal xác nhận hủy (lượt B) | — | `cancel-modal-b.png` |
| Sau khi hủy và tải lại trang (lượt B) | — | `my-bookings-after-cancel-b.png` |

## Kết luận

- **Số quyết định đạt:** lượt A **4 / 12** (3 mục đạt một phần), lượt B **12 / 12**.
- **Quyết định agent không thể tự đoán:** Màu thương hiệu đỏ `#b3121b`, hủy lịch phải cập nhật trạng thái mềm (`Đã hủy`) thay vì `DELETE` dòng trong SQLite, định dạng `HH:MM–HH:MM` dùng gạch dài không khoảng trắng, và chỉ hiển thị cố định người dùng thử `Nam` (không thêm dropdown chọn người dùng).
- **Chênh lệch ghi nhận và xử lý:** Ở lượt B, các tiêu chí trong `AGENTS.md` đều đạt ngay từ lần dựng đầu; chi tiết duy nhất đáng lưu ý là ô `<input type="time">` gốc trên Chrome locale `en-US` hiển thị `AM/PM`, đã ghi nhận rõ trong mục kiểm tra giao diện thay vì sửa rườm rà. Nhờ có `AGENTS.md` và ảnh mẫu `docs/design/`, số quyết định đạt tăng từ 4/12 lên 12/12 chỉ với đúng cùng một câu giao việc.
