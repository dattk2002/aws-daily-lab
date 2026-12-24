# 19-3 — Phiếu đọc ALB health mà không suy diễn

Các ca tổng hợp, không phải kết quả tài khoản AWS. Đối chiếu tài liệu ngày 2026-12-24. Dùng target group lab đã chuẩn bị nếu muốn kiểm tra thật; không tạo ALB mới chỉ để làm phiếu.

## Chọn đúng nhánh

| Ca | Bằng chứng | Kết luận và bước tiếp theo |
| --- | --- | --- |
| A | `Target.ResponseCodeMismatch`, probe nhận 404; path lưu `/heath`; đúng Nginx phục vụ `/health` 200 | Sửa path sau khi xác nhận đúng TG/target/port; giữ matcher 200 |
| B | `Target.Timeout`; curl loopback Node và Nginx đều 200 | Chưa chứng minh đường ALB → EC2; xem SG, port listen, NACL và tải máy |
| C | `unused`, reason `Target.NotInUse` | Xem TG có được listener sử dụng và AZ target có enabled; không chữa bằng timeout |
| D | `/health` 200, `/ready` 503, target healthy với probe `/health` | Hợp với liveness probe; DB vẫn lỗi, không đóng sự cố nghiệp vụ |
| E | Mọi target unhealthy nhưng một request public nhận 200 | Có thể fail-open; response này không chứng minh target đã healthy |
| F | Path `/health` đúng; probe nhận 404; domain thật vào Nginx trả 200 | So Host của probe với vhost/default server; chưa đủ kết luận app thiếu route |

Che cột cuối để tự trả lời. Mỗi ca bổ sung một điều *chưa biết* và một phép thử có thể bác bỏ kết luận ưu tiên. Ca B vẫn có thể do timeout phía app; không mặc định mọi timeout đều do SG.

## Điều tra ca F trên giấy

Probe HTTP gửi Host theo private IP của target, thêm port khi dùng cổng không mặc định. Request qua domain có thể chọn vhost khác. Ví dụ giả: vhost `links.example.com` có proxy `/health`, default server lại trả 404. Kết quả hai request không mâu thuẫn.

So config Nginx với Host/port của probe thật trên đúng lab. Chỉ dùng `nginx -t` để kiểm tra cú pháp sau chỉnh cấu hình đã sao lưu, rồi reload khi đạt; không thay toàn bộ virtual host của máy dùng chung. Không làm matcher chấp nhận 404 để bỏ qua vhost sai.

## Biên bản trước/sau

Điền hai dòng `trước sửa` và `sau sửa` với timestamp có múi giờ, TG label, target label/port/AZ, health path/protocol/port, matcher, state, reason và response code quan sát được. Không ghi ARN/account thật vào bản public.

Sau sửa path, đọc lại cấu hình đã lưu và quan sát target chuyển healthy theo threshold hiện tại. Target mới đăng ký ở trạng thái initial có quy tắc vào healthy khác target đã unhealthy; không hứa số giây cố định. Cuối cùng POST tạo link và GET redirect qua listener: probe khỏe chưa bao phủ nghiệp vụ.

Không biến một thành công đơn lẻ thành chứng cứ toàn bộ fleet đã phục hồi. Nếu nhiều target, ghi trạng thái từng target còn phục vụ; ghi riêng các target draining hoặc chưa có dữ liệu.

## Giới hạn và dọn

Phiếu hoàn toàn offline, không phát sinh tài nguyên. Giữ cấu hình health đúng nếu sửa lab thật, gỡ rule thử đúng ID khi không cần và ghi ALB/EC2/RDS còn giữ. ALB có thể tiếp tục tính phí dù target trống. Không ghi `healthy sau sửa` khi chỉ suy luận.

## Nguồn

- [ALB: target states và reason codes](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/check-target-health.html)
- [ALB: probe và fail-open](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html)
- [ALB: Host header và lỗi health check](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-troubleshooting.html)
