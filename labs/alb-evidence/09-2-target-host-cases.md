# 09-2 — Target, Host và bằng chứng theo chặng

Các kết quả bên dưới là dự đoán để chẩn đoán, không phải một lab AWS đã chạy. Probe loopback thực hiện trên đúng EC2, dùng private IP của target trong Host. Không mở port Node ra Internet.

| Quan sát | Có thể kết luận | Bước tiếp theo |
| --- | --- | --- |
| Node loopback /health 200, Nginx /ready 503 | Node sống nhưng request readiness qua proxy thất bại | Kiểm tra trực tiếp Node /ready, app log và kết nối DB |
| Nginx với Host domain /ready 200, Host private IP 404 | Host selection có thể đi vào server khác | Đọc nginx -T, xác định listen/default_server; chưa đổi health matcher |
| Hai Host đều /ready 200, target unused / Target.NotInUse | Local HTTP tốt; control plane chưa đưa target vào tuyến | Xem listener có dùng group không và AZ target có được bật không |
| Local HTTP tốt, target unhealthy / Target.Timeout | Probe ALB chưa nhận response đúng hạn | Xem SG, NACL, port/route rồi log; loopback không chứng minh network tốt |
| Target unhealthy / Target.ResponseCodeMismatch, Description có 503 | Có response HTTP ngoài matcher | Đối chiếu /ready và log theo thời điểm; không mở matcher để chấp nhận lỗi |

## Thứ tự thu bằng chứng

1. Ghi instance ID, private IP, VPC, AZ và port đăng ký thực tế từ AWS.
2. Trên EC2: GET Node /health, Node /ready, Nginx /ready với Host private IP; ghi status và curl exit code.
3. Đọc cấu hình target group: HTTP:80, instance, HealthCheckPort (mặc định traffic-port), path /ready, matcher 200.
4. Sau 09-4, ghi target State/Reason/Description và listener/group ARN. Không chỉ ghi “xanh”.

Ví dụ health checker HTTP:80 gửi `Host: 10.0.1.10`; HTTP:8080 gửi `Host: 10.0.1.10:8080`. Giá trị đó do target address/port quyết định, không phải domain người học nhập. User-Agent dùng để nhận diện probe trong log, không phải một cơ chế xác thực; client có thể giả nó.

Nếu dùng `nginx -T`, chỉ đọc cục bộ và trích phần cần thiết đã bỏ dữ liệu riêng. Không đưa toàn bộ cấu hình máy lên issue công khai. Worksheet không tạo resource; giữ target group cho listener.

Nguồn: [AWS: lỗi health check và Host](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-troubleshooting.html), [AWS: trạng thái target](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html).
