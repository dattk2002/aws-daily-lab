# 05-3: Phiếu chẩn đoán SSH và Session Manager

Năm tình huống giả định, không phải log sự cố thật. Mọi kết quả thực tế ban đầu là “chưa kiểm tra”. Không mở thêm cổng hoặc cấp thêm quyền để tạo lỗi như trong phiếu.

| Mã | Quan sát giả định | Hướng ưu tiên và bằng chứng tiếp |
| --- | --- | --- |
| A1 | SSH TCP timeout, chưa thấy lời chào SSH | Đối chiếu instance running, IP hiện tại, nguồn /32, route/SG/NACL và đường client; chưa có cơ sở đổi key |
| A2 | Permission denied (publickey) | Xác minh host, user AL2023 ec2-user và key đã chọn cho máy; một server trả lời chưa chứng minh đúng host |
| A3 | Host fingerprint không khớp kênh kiểm tra tin cậy | Dừng, đối chiếu instance/IP, loại khóa và thay đổi được phép; không bỏ qua cảnh báo |
| A4 | SSM target offline hoặc TargetNotConnected | Xem managed node, agent, quyền instance và kết nối dịch vụ theo Region; mở22 không sửa chuỗi này |
| A5 | Người gọi bị AccessDenied khi StartSession | Đối chiếu principal và quyền mở phiên cho đúng target; không mặc định instance cần AdministratorAccess |

## Hai fingerprint khác nhau

- Client key pair: dùng để xác thực quyền đăng nhập của bạn.
- Server host key: dùng để xác minh danh tính SSH server.
- So host fingerprint từ cảnh báo SSH với host fingerprint của đúng instance lấy qua kênh AWS tin cậy, cùng loại khóa/định dạng; không so với fingerprint trên trang Key pairs.
- Không ghi private key, credentials, nội dung known_hosts hoặc toàn bộ system log vào bản công khai.

## Bằng chứng phiên riêng

- Account/Region và instance ID đối chiếu: chưa xác minh.
- Nhánh SSH/SSM đã chọn: chưa xác minh.
- Host đã xác minh: chưa xác minh.
- whoami, AL2023 và kiến trúc OS: chưa kiểm tra.
- Với AMI arm64, uname có thể hiển thị aarch64; với x86_64, thường hiển thị x86_64.
- Thoát và mở được phiên mới: chưa kiểm tra.
- Đường thay thế trước khi thu hồi đường cũ: chưa xác minh.

Phiên SSM có thể dùng ssm-user hoặc user theo Run As. Không suy quyền sudo hoặc username chỉ từ một ảnh hướng dẫn. Đóng đúng phiên của mình khi kết thúc; không kết thúc phiên của người khác để thử.

Nguồn đối chiếu 03/12/2026: [SSH prerequisites/host fingerprint](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/connection-prereqs-general.html), [Session Manager prerequisites](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-prerequisites.html), [SSM troubleshooting](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-troubleshooting.html).
