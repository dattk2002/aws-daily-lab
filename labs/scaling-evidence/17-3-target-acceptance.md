# 17-3 — ASG membership, target health và smoke riêng từng máy

Phiếu chưa tạo hoặc gắn ASG. Không coi trạng thái giả dưới đây là bằng chứng đã chạy trên AWS.

```text
Account / Region / ASG / VPC:
ALB / listener / target group / enabled AZs:
Desired/min/max / numeric template version:
Health type / path / matcher / grace / warmup:
Instance membership + health observations UTC: not_run
Per-instance runtime + business smoke: not_run
Public ALB smoke: not_run
Máy đơn lẻ cũ / kế hoạch deregister-drain riêng:
```

Lập một hàng cho mỗi ID thật khi thực hành:

| Instance ID | Thuộc ASG? | AZ / template version | Lifecycle | Target health + reason | Ready / POST / redirect |
| --- | --- | --- | --- | --- | --- |
| Chưa quan sát | unknown | unknown | not_run | not_run | not_run |

## Phân loại trước khi thay đổi cấu hình

| Quan sát giả | Điều chưa được chứng minh |
| --- | --- |
| InService nhưng target initial/unhealthy | ALB đã phục vụ được máy đó |
| Healthy trên /health nhưng ready 503 | DB truy cập được |
| Ready 200 nhưng thiếu bảng links | App ghi/đọc hợp đồng API được |
| Hai healthy target, chỉ một ID thuộc ASG | ASG đã có capacity=2 |
| Group chọn version 4, máy đang version 3 | Máy cũ đã được rollout lên version mới |
| Một response 200 khi mọi registered target unhealthy | Nhóm khỏe; ALB có thể fail open |

Không chữa SG bằng cách mở 3000 ra Internet hoặc mở matcher nhận lỗi. Phân biệt EC2 status, registration, target path, Nginx và DB trước. Kiểm từ phiên quản trị có sẵn hoặc log đã được phép; một lần ALB ready có thể chỉ vào một target.

Grace và warmup được ghi bằng thời lượng cụ thể và mốc bắt đầu phù hợp, không dùng làm lời hứa “trong 300 giây traffic chắc an toàn”. Grace của ASG không tắt health check của ALB. Chỉ deregister máy đơn lẻ sau khi capacity ASG đã có bằng chứng; chờ draining và xác định đúng instance trước mọi quyết định terminate. Ghi riêng target group tổng cộng và ASG membership để không nhận nhầm máy cũ thành máy mới.

Nguồn: [AWS: ASG health checks](https://docs.aws.amazon.com/autoscaling/ec2/userguide/health-checks-overview.html), [AWS: ALB target health và fail-open](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html).
