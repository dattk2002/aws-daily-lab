# 09-5 — Rà soát ingress trước và sau thu hẹp

Giả định Nginx HTTP:80, Node loopback:3000, IPv4 ALB và EC2 của lab riêng. Không sửa SG dùng chung khi chưa xác định các resource bị ảnh hưởng. Chỉ lệnh revoke một rule đã xác minh ở bài học mới là thay đổi cloud; bảng dưới là dữ liệu giả để đọc quyền.

| Rule inbound hiệu lực trên interface EC2 | HTTP:80 trực tiếp có được rule cho phép? | Nhận xét |
| --- | --- | --- |
| TCP 80 từ sg-ALB | Chỉ lưu lượng khớp SG nguồn đó | Đích mong muốn, cần xác minh đúng SG gắn ALB |
| TCP 1–65535 từ 0.0.0.0/0 | Có | Port 80 nằm trong dải; không bỏ qua vì FromPort khác 80 |
| Protocol -1 từ 0.0.0.0/0, port null | Có | Mọi protocol bao gồm TCP 80 |
| TCP 80 từ ::/0 | Có cho IPv6 khi có đường IPv6 | Chặn IPv4 chưa đủ để kết luận toàn bộ đường vào đã khóa |
| TCP 80 từ IP laptop /32 | Có từ laptop đó | Sau chuyển ALB, đây vẫn là đường bypass cần xử lý |
| TCP 80 từ prefix list hoặc SG khác | Chưa kết luận | Xem CIDR thành viên hoặc resource mang SG nguồn |

## Thu đủ bằng chứng

1. Ghi instance ID, interface IDs, public/private IP và mọi GroupId trên interface có thể nhận app traffic.
2. Với mỗi SG, đọc rules gồm direction, protocol, FromPort, ToPort, IPv4, IPv6, SG source, prefix list và rule ID.
3. Chỉ thu hẹp đúng rule lab sau khi ALB readiness 200 và đường quản trị đã kiểm tra. SG A không có deny để phủ nhận allow ở SG B.
4. Sau sửa, đọc lại rules từ AWS; kiểm tra ALB /ready và target health; từ laptop chạy một process curl mới tới public IP với --noproxy '*' và deadline ngắn.

Nếu có prefix list, dùng lệnh chỉ đọc `aws ec2 get-managed-prefix-list-entries --prefix-list-id pl-REPLACE` với ID đã tìm được, không đoán thành viên. Source SG là điều kiện trên lưu lượng của interface mang SG đó; SG reference không sao chép rule của SG nguồn và không tự nhận diện “ứng dụng ALB” nếu SG ấy còn được gắn nơi khác.

## Phân biệt cấu hình và phép thử

Không kết nối được public IP có thể do SG, route, firewall OS, Nginx dừng hoặc IP sai. ALB vẫn 200 cùng rules đã kiểm kê giúp thu hẹp nguyên nhân; timeout đơn lẻ không đủ. Connection đã tracking có thể tiếp tục qua đổi rule, nên không dùng tab trình duyệt cũ làm phép thử duy nhất. Nếu EC2 không có public IP, ghi “không áp dụng” cho direct public probe, vẫn rà soát quyền.

Đạt bài khi ingress mới chỉ khớp tuyến ALB dự kiến, đường quản trị giữ nguyên và DB vẫn chỉ nhận từ app SG. Không tạo resource mới; giữ giới hạn này cho ngày 10, teardown theo thứ tự dependency ở bài học.

Nguồn: [AWS: SG rules](https://docs.aws.amazon.com/vpc/latest/userguide/security-group-rules.html), [AWS: connection tracking](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/security-group-connection-tracking.html), [AWS: SG cho ALB](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-update-security-groups.html).
