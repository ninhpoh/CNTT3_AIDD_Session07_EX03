# Spec: Ghi lý do khi hủy lịch

## Vấn đề
Lễ tân không biết vì sao một lịch bị hủy.

## Phạm vi
- Làm: nhập lý do khi hủy lịch ở màn "Lịch của tôi"; lưu cùng lịch đã hủy.
- Không làm: sửa lý do sau khi hủy; màn xem lịch đã hủy; gửi thông báo.

## Hành vi
Bấm "Hủy lịch", nhập lý do, bấm "Chắc chắn hủy".

## Trường hợp biên
- Không nhập lý do hoặc chỉ nhập dấu cách: từ chối hủy lịch và thông báo yêu cầu nhập lý do.
- Lý do có ít hơn 5 ký tự thực: từ chối hủy lịch và thông báo lý do phải có ít nhất 5 ký tự.
- Lý do dài hơn 200 ký tự: từ chối hủy lịch và thông báo lý do không được vượt quá 200 ký tự.
- Lý do có đúng 5 ký tự: chấp nhận.
- Lý do có đúng 200 ký tự: chấp nhận.
- Nhập lý do không hợp lệ: lịch vẫn giữ nguyên trạng thái ban đầu.
- Bấm "Giữ lại": đóng thao tác hủy, không thay đổi lịch và không lưu lý do.

## Tiêu chí nghiệm thu
| STT | Cho trước | Khi | Thì | Kết quả thử |
|---|---|---|---|---|
| 1 | Lịch "Họp nhóm tuần" đang được đặt | Bấm "Hủy lịch", nhập lý do hợp lệ 5 ký tự và xác nhận hủy | Lịch được hủy và lý do được lưu | Chưa thử |
| 2 | Lịch đang được đặt | Để trống lý do và bấm "Chắc chắn hủy" | Hiển thị lỗi yêu cầu nhập lý do, lịch vẫn giữ nguyên | Chưa thử |
| 3 | Lịch đang được đặt | Nhập toàn dấu cách và xác nhận hủy | Hiển thị lỗi yêu cầu nhập lý do hợp lệ, lịch vẫn giữ nguyên | Chưa thử |
| 4 | Lịch đang được đặt | Nhập lý do có 4 ký tự và xác nhận hủy | Hiển thị lỗi yêu cầu tối thiểu 5 ký tự, lịch vẫn giữ nguyên | Chưa thử |
| 5 | Lịch đang được đặt | Nhập lý do có đúng 5 ký tự và xác nhận hủy | Lịch được hủy và lý do được lưu | Chưa thử |
| 6 | Lịch đang được đặt | Nhập lý do có đúng 200 ký tự và xác nhận hủy | Lịch được hủy và lý do được lưu | Chưa thử |
| 7 | Lịch đang được đặt | Nhập lý do có 201 ký tự và xác nhận hủy | Hiển thị lỗi không được vượt quá 200 ký tự, lịch vẫn giữ nguyên | Chưa thử |
| 8 | Lịch đang được đặt | Bấm "Giữ lại" | Không hủy lịch, không lưu lý do, dữ liệu lịch không thay đổi | Chưa thử |
