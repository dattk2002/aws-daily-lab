# 02-1: Phiếu MFA và khôi phục

Bản mẫu chưa xác minh trên tài khoản nào. Điền bản riêng ngoài repository; không đưa mật khẩu, QR seed, OTP, email đầy đủ, số điện thoại hoặc vị trí bí mật cụ thể vào bản công khai.

## Phạm vi

- Loại tài khoản: chưa xác minh — cá nhân / tổ chức quản lý.
- Có quyền quản lý root: chưa xác minh.
- Người chịu trách nhiệm: chưa xác minh — chỉ ghi vai trò khi chia sẻ.
- Ngày kiểm tra thực tế: chưa xác minh.

## Bằng chứng

| Hạng mục | Cần quan sát hoặc thử | Trạng thái ban đầu |
| --- | --- | --- |
| MFA chính | Loại thiết bị đã đăng ký, lần đăng nhập mới dùng nó | Chưa xác minh |
| MFA dự phòng | Đã đăng ký, đăng nhập riêng nếu được phép | Chưa xác minh |
| Điểm lỗi chung | Cùng điện thoại, tài khoản đồng bộ hoặc nơi cất? | Chưa phân tích |
| Email phục hồi | Chủ tài khoản còn truy cập được theo chính sách | Chưa xác minh |
| Liên hệ điện thoại chính | Chủ tài khoản kiểm soát kênh liên hệ | Chưa xác minh |
| Nơi lưu phục hồi | Truy cập được khi tài khoản AWS bị khóa | Chưa xác minh |
| Kết thúc phiên | Đã đăng xuất root sau khi kiểm tra | Chưa xác minh |

Với tài khoản tổ chức, ghi “do quản trị viên quản lý; không thao tác” ở những dòng ngoài thẩm quyền. Không yêu cầu họ gửi credentials để làm bằng chứng.

## Tình huống để tự phân tích

1. Hai ứng dụng MFA cùng nằm trên một máy bị mất: còn đường đăng nhập nào?
2. Thiết bị dự phòng đã mua nhưng chưa đăng ký: nó có giúp đăng nhập ngay không?
3. Không còn thiết bị, nhưng còn email và điện thoại liên hệ: cần đọc quy trình nào, ai được thực hiện?

Kết quả mong đợi: (1) chưa có khả năng chịu mất máy chỉ nhờ hai ứng dụng; (2) thiết bị chưa đăng ký chưa phải phương thức đăng nhập; (3) chủ root dùng quy trình khôi phục root chính thức, IAM user liên hệ quản trị viên, tài khoản tổ chức theo người phụ trách. Không thực hiện vô hiệu hóa MFA để thử các tình huống.

Nguồn: [AWS IAM — phục hồi MFA](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_mfa_lost-or-broken.html), đối chiếu 30/11/2026.
