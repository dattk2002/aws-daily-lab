# 04-4: Phiếu luồng SG và NACL

Bài suy luận offline; chưa tạo group/rule hoặc thử kết nối AWS. Các nhãn app SG, DB SG, ALB SG chỉ là nhãn thiết kế cùng VPC.

## Giả định sau khi có ALB

- ALB nhận HTTP/HTTPS từ tập client đã chọn theo listener thực tế; egress cho app:80.
- App ingress TCP80 chỉ từ ALB SG; egress TCP5432 tới DB SG. Đường quản trị và tải gói cần kế hoạch riêng, chưa được bộ rule rút gọn này bao phủ.
- DB ingress TCP5432 từ app SG. Node listen 127.0.0.1:3000; Nginx và Node cùng host.
- Với flow mới, giả định route và các lớp khác phù hợp để chỉ phân tích SG. Nếu thay giả định, phải đánh giá lại.

## Bảy flow

Điền kết luận riêng trước khi đọc cột đối chiếu. “Đủ SG” không có nghĩa kết nối thực tế đã thành công.

| Mã | Flow | Đối chiếu theo giả định |
| --- | --- | --- |
| S1 | ALB → app:80, kết nối mới | Cần egress ALB và ingress app từ ALB SG; đủ SG đã nêu |
| S2 | Laptop → app:80, kết nối mới | Không khớp nguồn ALB SG; không đủ ingress app |
| S3 | App → DB:5432, kết nối mới | Cần egress app và ingress DB từ app SG; đủ SG đã nêu |
| S4 | Laptop → DB:5432, kết nối mới | Không khớp nguồn app SG; không mở DB public để chữa |
| S5 | Như S3 nhưng bỏ egress5432 và không còn egress allow khác | Không đủ egress dù ingress DB đúng |
| S6 | Nginx → Node 127.0.0.1:3000 cùng host | Kiểm tra process/listen/OS; không cần inbound3000 từ Internet |
| S7 | DB:5432 → app:50123, trả lời flow được theo dõi | SG cho response theo trạng thái; NACL tùy chỉnh vẫn phải xét chiều về |

## Lần theo cổng tạm

Flow đi: `10.42.1.10:50123 → 10.42.11.20:5432`.
Flow về: `10.42.11.20:5432 → 10.42.1.10:50123`.

Trong ví dụ hai subnet khác nhau, NACL chiều đi cần xét app outbound tới đích5432 và DB inbound tới đích5432; chiều về xét DB outbound tới đích50123 và app inbound tới đích50123. Không coi đây là toàn bộ rule NACL cần triển khai; địa chỉ, hướng, ưu tiên rule và port range phải theo môi trường thật.

## Rà soát sai cấu hình

Nếu app gắn thêm một SG có inbound80 từ 0.0.0.0/0, SG chỉ cho ALB không triệt tiêu allow đó. Nếu egress allow-all còn tồn tại, rule egress hẹp thêm vào không thu hẹp quyền. Ghi đầy đủ nhóm đã gắn và rule hiệu lực trước khi đề xuất thay đổi.

Trạng thái bằng chứng thực tế cho mọi flow: **chưa chạy**. Không dùng bảng này làm xác nhận firewall production hoặc bộ policy đủ cho SSM/DNS/cài package.

Nguồn đối chiếu 02/12/2026: [SG rules](https://docs.aws.amazon.com/vpc/latest/userguide/security-group-rules.html), [connection tracking](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/security-group-connection-tracking.html), [NACL](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html).
