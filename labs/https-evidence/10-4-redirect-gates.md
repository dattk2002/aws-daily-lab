# 10-4 — Các bước kiểm tra khi chuyển HTTPS

Chỉ áp dụng trên ALB lab đã xác định; không chạy trên listener dùng chung. Cần domain sở hữu, certificate ISSUED cùng Region, app/DB đã chạy và SG ALB cho phép client TCP 443. Các mutation nằm ở bài học để người học chủ động thực hiện, không được chạy tự động bởi phiếu.

## Trước và sau khi đổi HTTP listener

1. Đọc listener 80 và mọi rule bằng describe-listeners/describe-rules. Lưu ARN, priorities, conditions và action forward cũ. Nếu có nhiều action hoặc rule đặc biệt, dừng để hiểu cấu hình thay vì dùng lệnh khôi phục một target group đơn giản.
2. Tạo hoặc xác nhận listener 443 đúng certificate/policy; GET HTTPS `/ready` phải 200, client xác minh TLS không dùng -k. Xem target health riêng.
3. Sau khi đổi default action 80 thành redirect, kiểm tra GET không follow bên dưới. Nếu `/health` đúng nhưng một path khác vẫn forward, kiểm tra rule ưu tiên cao hơn trước khi sửa tiếp.

```bash
: "${LAB_DOMAIN:?điền hostname sở hữu}"
curl --noproxy '*' -sS --max-time 15 -D - -o /dev/null \
  "http://$LAB_DOMAIN/health?probe=day10&case=redirect"
curl --noproxy '*' -sS --max-time 15 -D - -o /dev/null \
  "https://$LAB_DOMAIN/health?probe=day10&case=redirect"
```

Mong đợi lần đầu 301, Location có scheme https, đúng hostname, port 443 (có thể ghi rõ `:443`), path `/health` và cả hai query parameters. Lần sau 200 qua TLS, không vòng lặp. Không dùng -I vì app demo chỉ định nghĩa GET, không dùng -L vì sẽ che response đầu tiên.

## API sau chuyển đổi

Đổi PUBLIC_BASE_URL trong file runtime bảo vệ rồi restart đúng app user theo ngày 07. Gửi POST thẳng HTTPS, chỉ một lần, theo quy trình giữ response của `labs/alb-evidence/09-4-listener-smoke.md` với origin thay thành `https://$LAB_DOMAIN`. Mong đợi 201 và shortUrl dùng origin đó; GET code trên cùng domain trả 302 tới `https://example.com/`. Timeout POST là kết quả chưa biết về thao tác ghi, không tự chạy lại toàn bộ smoke test.

Không dùng POST qua HTTP để chứng minh redirect bảo toàn body: 301/302 có thể làm client đổi method; hơn nữa payload HTTP ban đầu chưa được TLS bảo vệ. Link cũ theo hostname ALB không tự được sửa khi đổi PUBLIC_BASE_URL.

Nếu quay lui, phục hồi action 80 đã lưu và base URL phù hợp, kiểm tra GET HTTP rồi mới xóa listener HTTPS nếu chủ động dừng nhánh. Không mở 443 trên EC2; chặng ALB → Nginx vẫn HTTP 80. Phiếu không thêm tài nguyên; ALB/EC2/RDS/domain vẫn có thể tính phí khi giữ lab.

Nguồn: [AWS: redirect actions](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/rule-action-types.html), [AWS: ưu tiên rules](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/listener-rules.html), [curl: redirect và method](https://curl.se/docs/manpage.html).
