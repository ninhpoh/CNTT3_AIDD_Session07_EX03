# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | **Vai trò:** Bạn là Senior Developer. **Mục tiêu:** Sửa lỗi tính năng ghi lý do khi hủy lịch. **Bối cảnh:** Spec `docs/specs/cancel-reason.md`, Quy tắc nghiệp vụ `docs/team-messages.md`. **Yêu cầu:** Đọc kỹ Spec và quy tắc nghiệp vụ; xác định nguyên nhân lỗi; chỉ sửa file cần thiết; đảm bảo lý do 5–200 ký tự thực, không nhận toàn dấu cách; nhập sai giữ nguyên lịch và báo lỗi rõ; bấm "Giữ lại" không đổi dữ liệu; bổ sung/cập nhật test; chạy toàn bộ test và báo cáo kết quả từng tiêu chí nghiệm thu. | Xác định nguyên nhân gốc ở `server/index.js` và `src/MyBookings.jsx`; tạo `shared/cancelReason.js` dùng chung; cập nhật validation backend + frontend; thêm `tests/cancel-reason.test.js` (12 test) và script `test` trong `package.json`; chạy `npm test` đạt 12/12; báo cáo 8/8 tiêu chí nghiệm thu. | Kiểm tra code đã sửa trong `shared/cancelReason.js`, `server/index.js`, `src/MyBookings.jsx`, `tests/cancel-reason.test.js` và chạy `npm test` trong `app/` (12/12 pass). |

## 2. Quyết định đã chốt

| Tình huống | Bạn chọn | Lý do |
|---|---|---|
| Kiểm tra lý do hủy ở cả UI và API | Tách hàm `validateCancelReason` vào `app/shared/cancelReason.js` dùng chung | Tránh lặp logic giữa frontend và backend; đảm bảo quy tắc `.trim()` và giới hạn 5–200 ký tự thực đồng nhất. |
| Test API hủy lịch không làm hỏng dữ liệu thật | Export `createApp(db)` trong `app/server/index.js` và dùng SQLite `:memory:` trong `app/tests/cancel-reason.test.js` | Chạy được HTTP integration test thực tế cho tất cả trường hợp biên mà không đụng `app/server/data.db`. |
| Hiển thị lỗi và xử lý nút "Giữ lại" trên UI | Thêm state `cancelError` hiển thị ngay trong `.booking-edit-form` và xóa `reason` + `cancelError` khi bấm "Giữ lại" | Người dùng thấy rõ lỗi ngay tại thẻ lịch đang hủy (đồng nhất với `editError`), không gọi API khi sai và không giữ lại dữ liệu tạm. |

## 3. Một chỗ agent làm lệch, làm thiếu hoặc tự đoán

- Không phát hiện sai lệch so với quy tắc nghiệp vụ trong `app/docs/specs/cancel-reason.md` và `app/docs/team-messages.md` (file spec không bị chỉnh sửa).
- **Đã kiểm những gì và thấy gì:**
  - Chạy `npm test` trong `app/`: 12/12 test pass (8 integration test cho API `PATCH /api/bookings/:id/cancel` & `GET /api/bookings` + 4 unit test cho `validateCancelReason`).
  - Điểm chưa kiểm tra được trên môi trường hiện tại: `npm run build` báo `'vite' is not recognized` do chưa cài `node_modules`, và bộ test hiện kiểm tra tầng logic + API chứ chưa chạy test render UI React trên trình duyệt.
