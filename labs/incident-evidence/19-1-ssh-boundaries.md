# 19-1 — Phiếu xác định điểm dừng SSH

Dữ liệu giả, chỉ phân tích đường quản trị của lab do bạn sở hữu. Không chứa IP, key hay log thật; không cần AWS account. Đối chiếu tài liệu ngày 2026-12-24. Điền kết luận trước khi mở phần đáp án.

## Sáu ca độc lập

| Ca | Quan sát đã có | Việc cần điền |
| --- | --- | --- |
| A | Sau đổi Wi-Fi, TCP 22 timeout; ALB vẫn 200; chưa đọc SG hiện tại | Giả thuyết ưu tiên và dữ kiện nào còn thiếu? |
| B | Cùng hostname và lần thử, SSH tới authentication rồi `Permission denied (publickey)` | Đã vượt qua lớp nào; cần kiểm tra gì tiếp? |
| C | Kết nối báo `Connection refused` ngay | Có đủ bằng chứng quy cho SG hay sai key chưa? |
| D | EC2 vừa stop/start; SSH config vẫn dùng public IPv4 tự gán cũ | Phải xác minh đích thế nào trước khi sửa rule? |
| E | SSH báo host key thay đổi sau khi hostname trỏ sang instance thay thế | Có thể bỏ kiểm tra host key để thử tiếp không? |
| F | Session Manager hoạt động nhưng SSH từ laptop vẫn timeout | Phiên SSM đã chứng minh được tuyến TCP 22 nào? |

Mỗi ca viết bốn cột: `kết luận có căn cứ | chưa biết | một phép kiểm tra tiếp | điều kiện đóng`. Chỉ đọc cấu hình trước; một lần thử có thời hạn trên đúng máy lab là đủ để thu thêm dấu hiệu.

## Đáp án và giới hạn

- A: IP nguồn thay đổi là giả thuyết, chưa phải nguyên nhân đã xác nhận. So nguồn hiện tại qua VPN/NAT, IP đích và SG thực gắn ENI; chỉ cập nhật đúng rule `/32` khi có căn cứ. Nếu vẫn timeout, giữ incident mở.
- B: phiên đó đã qua TCP và bắt tay SSH tới authentication. Kiểm tra user theo AMI, key tương ứng và quyền file; không mở rộng nguồn mạng. Kết luận chỉ áp dụng cho lần thử vừa quan sát.
- C: một endpoint hoặc thiết bị trung gian đã từ chối kết nối; chưa chứng minh đó là sshd đúng máy. Xác nhận IP/port rồi xem listener qua đường quản trị sẵn có. Refused khác im lặng tới hết timeout.
- D: đối chiếu instance ID/ENI/public IP hiện tại và bản ghi DNS. Không mặc định IP cũ còn thuộc lab. Stop/start có thể đổi public IPv4 tự gán; Elastic IP cần kiểm tra riêng.
- E: xác minh instance và fingerprint qua quy trình EC2 hoặc đường quản trị đã tin cậy. Không dùng `StrictHostKeyChecking=no`, không xóa toàn bộ `known_hosts`.
- F: SSM là đường quản trị khác. Nó không kiểm thử inbound SSH từ laptop; cần kiểm tra riêng nguồn, đích và cổng 22.

## Bằng chứng đóng sự cố

Ghi thời gian có múi giờ, nhãn instance, lớp lỗi trước/sau và rule ID đã sửa nếu có. Một SSH handshake mới chứng minh mạng; login đúng user mới chứng minh xác thực. Để riêng IP cá nhân, ARN/account, đường dẫn key và fingerprint thật; không đưa chúng vào phiếu public. Trên giấy ghi `chưa chạy AWS`, không điền `đã khôi phục`.

Không phát sinh phí khi phân tích. Nếu đã thêm rule tạm trên lab, gỡ đúng rule sau khi có tuyến quản trị thay thế đã xác minh; ghi EC2/EBS/ALB còn giữ và thời hạn dọn.

## Nguồn

- [EC2: phân biệt lỗi kết nối](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/TroubleshootingInstancesConnecting.html)
- [EC2: stop/start và public IPv4](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/Stop_Start.html)
- [Session Manager: điều kiện chuẩn bị](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-prerequisites.html)
