# 19-5 — Phiếu tách usage mới khỏi billing cập nhật trễ

Dữ liệu giả; không có số tiền hoặc tài nguyên tài khoản thật. Không gọi Cost Explorer API. Đối chiếu tài liệu ngày 2026-12-24.

## Hai đồng hồ cần ghi riêng

- **Thời điểm kiểm kê:** lúc kiểm tra resource hiện tại hoặc xác nhận thao tác dọn đã hoàn tất.
- **Khoảng usage:** thời gian sử dụng mà billing đang tính, có thể được hiển thị sau lúc sử dụng.

Ví dụ giả: teardown xong `2026-12-24T10:00:00+07:00`, tương ứng `2026-12-24T03:00:00Z`. Ghi rõ cả hai khi đối chiếu báo cáo. Một bucket ngày chứa usage trước và sau 03:00Z không đủ quy toàn bộ phí ngày đó cho tài nguyên còn sót sau dọn. Giữ cùng metric chi phí và cách nhóm khi so sánh.

## Năm ca độc lập

| Ca | Bằng chứng | Kết luận được phép |
| --- | --- | --- |
| A | Đã xác nhận xóa đúng ALB; hôm sau báo cáo thêm phí thuộc usage trước teardown | Chưa chứng minh ALB vẫn chạy; đối chiếu khoảng usage và kiểm kê |
| B | RDS stopped ở T0, tới ngày 8 thấy available | Kiểm tra việc RDS tự start sau bảy ngày và usage mới; stopped không phải deleted |
| C | Elastic IP không còn association nhưng allocation vẫn tồn tại | Chưa release; kiểm tra owner/phụ thuộc trước quyết định giữ hoặc release |
| D | Danh sách EBS `available` có tag lab rỗng | Chỉ chứng minh không có volume khớp cả hai điều kiện; bỏ sót attached, không tag hoặc Region khác |
| E | Sau một lần cập nhật, month-to-date vẫn lớn hơn 0 nhưng chưa thấy usage mới | Chi phí lũy kế đã phát sinh không biến mất khi teardown; tiếp tục đối chiếu phạm vi |

Che cột cuối và tự viết một phép kiểm tra tiếp cho từng ca. Với B, DB storage/backup có thể còn phí ngay cả trong thời gian stopped. Với C, disassociate và release là hai trạng thái khác nhau.

## Phiếu kiểm kê riêng

| Phạm vi | Resource label/ID riêng | Trạng thái lúc T | Giữ tới khi nào/lý do | Bằng chứng dọn hoặc đọc lại | Còn chưa biết |
| --- | --- | --- | --- | --- | --- |
| Account lab, Region thứ nhất | Chưa điền | Chưa kiểm tra | Chưa quyết định | Chưa có | ASG/warm pool, ALB, EC2/EBS/IP, RDS/backups |
| Account lab, Region thứ hai đã dùng | Chưa điền | Chưa kiểm tra | Chưa quyết định | Chưa có | S3 versions, logs, schedules và tài nguyên không tag |

Thêm dòng theo đúng inventory đã ghi ở các ngày trước, không giới hạn chỉ ví dụ hai Region. Tài nguyên không biết owner cần đối chiếu trước khi xóa. Trạng thái `AccessDenied` hoặc thiếu quyền đọc phải ghi `chưa kiểm tra được`, không đổi thành `không tồn tại`. S3 bucket/log group/snapshot còn giữ cần lý do và hạn rà lại riêng.

## Kết luận mẫu có giới hạn

“Tại T đã kiểm kê các Region X/Y và xác nhận dọn các ID trong danh sách riêng. Còn giữ snapshot Z tới hạn đã chốt. Billing đang hiển thị usage tới khoảng U; chưa đủ dữ liệu kết luận không còn usage mới.”

Cost Explorer có thể cập nhật trễ hơn 24 giờ; không hứa một mốc 24 giờ cố định là sạch phí. Đối chiếu lại qua Console sau cập nhật, tập trung Service/Region/Usage type của usage mới. Không truy vấn API lặp chỉ để refresh số tiền. Budget chỉ cảnh báo; không thay inventory hoặc teardown.

## Dọn và nguồn

Phiếu offline không tạo phí. Nếu áp dụng vào tài khoản thật, chỉ thực hiện quyết định dọn đúng ID đã được chủ lab cho phép và giữ bằng chứng theo thời hạn; không có lệnh xóa rộng trong phiếu này.

- [Cost Explorer: phạm vi và độ trễ dữ liệu](https://docs.aws.amazon.com/cost-management/latest/userguide/ce-exploring-data.html)
- [RDS: stop tạm thời và tự start](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_StopInstance.html)
- [EC2: Elastic IP tồn tại tới khi release](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/elastic-ip-addresses-eip.html)
