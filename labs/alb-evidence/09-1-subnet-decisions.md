# 09-1 — Quyết định chọn subnet cho ALB

Bài tập dữ liệu giả, không phải kết quả của tài khoản AWS. Giả định ALB internet-facing IPv4, subnet AZ thông thường, EC2 duy nhất ở AZ A. Mỗi hàng cần quyết định “tiếp tục” hoặc “dừng để sửa kế hoạch” và nêu bằng chứng còn thiếu.

| Trường hợp | Dữ liệu kiểm kê | Quyết định mong đợi |
| --- | --- | --- |
| A | Hai subnet /24 cùng VPC, đều thuộc AZ A, mỗi subnet còn 100 IP | Dừng: hai subnet cùng AZ không đáp ứng bố trí ALB này |
| B | AZ A và B, /24, 100 IP; subnet B dùng main table có default route tới NAT | Dừng: subnet B chưa có đường IGW cho internet-facing ALB |
| C | AZ A và B, cùng VPC; A /27 còn 12 IP, B /28 còn 9 IP; route IGW active | Dừng: B chưa đáp ứng hướng dẫn kích thước subnet cho mở rộng dù còn hơn tám IP |
| D | AZ A và B, cùng VPC, /24, còn 100 IP, mỗi table có default route IGW active | Đủ điều kiện subnet đang xét; vẫn cần kiểm tra SG/NACL và target trước khi kết luận đường HTTP hoạt động |

## Phiếu tài nguyên thật do người học điền

| Vai trò | Subnet ID | VPC | AZ | CIDR / IP còn trống | Route table có hiệu lực | Default route / state |
| --- | --- | --- | --- | --- | --- | --- |
| ALB A | Chưa kiểm tra | | | | | |
| ALB B | Chưa kiểm tra | | | | | |
| EC2 target | Chưa kiểm tra | | | | | |

Ghi thời điểm kiểm kê; số IP còn trống có thể đổi trước lúc tạo ALB. Nếu dùng main table, ghi vì sao không có association riêng của subnet. Không đổi route của subnet dùng chung chỉ để vượt qua bài tập.

## Giới hạn chịu lỗi

Với cross-zone hiệu lực đang bật, node ALB ở B có thể chuyển tới target ở A. Khi EC2 duy nhất ở A chết, không còn app khỏe để phục vụ dù ALB B còn hoạt động. Nếu AZ target không được bật trên ALB, việc đăng ký target không tự bật AZ đó. Với cross-zone bị tắt ở target group, cần đánh giá lại phân bố target theo AZ thay vì dùng kết luận của cấu hình mặc định.

Không tạo cloud resource trong worksheet này. Giữ phiếu cho 09-4. Nguồn: [AWS: subnets và cross-zone](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/application-load-balancers.html).
