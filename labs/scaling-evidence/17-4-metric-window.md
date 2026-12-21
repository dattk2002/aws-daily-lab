# 17-4 — Đơn vị metric, cửa sổ tải và nguyên nhân scale

Phiếu chưa tạo policy hoặc gửi tải. Phép tính dưới là dữ liệu giả trong một kỳ 60 giây với số target healthy ổn định, không là dự đoán hoạt động target tracking.

```text
ASG / policy / target value / min-desired-max:
Region / LoadBalancer dimension / TargetGroup dimension:
Metric / statistic / period / time window UTC:
Healthy target count + changes / warmup observations:
Traffic start-end / attempts / 200 / other HTTP / transport errors:
Metric points + alarm states: not_run
Activity reason / capacity before-after / source of change: not_run
```

| Request tới target group/phút | Target healthy | Request bình quân/target | So với target giả 60 |
| --- | --- | --- | --- |
| 120 | 1 | 120 | Cao hơn; còn cần cửa sổ alarm/activity |
| 120 | 2 | 60 | Bằng; chưa có lý do tự tuyên bố scale-out |
| 60 | 2 | 30 | Thấp hơn; scale-in còn chịu điều kiện khác |
| Không có điểm metric | Chưa rõ | unknown | Không thay bằng số 0 |

RequestCountPerTarget dùng statistic Sum nhưng giá trị biểu diễn bình quân trên target; xem đúng dimension/period. Health probe tự động của ALB không cộng vào metric request, còn curl tới /health qua listener là client traffic. 120 lần tuần tự có sleep một giây và thời gian request không phải 120 lần/phút: ghi thời gian thật và lỗi từng lần. Exit code cuối loop không chứng minh mọi curl thành công.

Nếu có máy mới, phân loại nguyên nhân từ Activity history: policy, desired thủ công, health replacement hoặc rebalancing. Ghi rõ đang ở max hoặc warmup thay vì hạ target liên tục. Max=2 là cấu hình scaling thông thường, không bảo đảm không có capacity tạm trong maintenance/rebalancing; không coi nó là giới hạn tiền. Rà cả ngân sách DB connection và lỗi/latency trước khi tăng tải. Không tạo vòng lặp nền hoặc gọi tài nguyên không thuộc lab.

Nguồn: [AWS: target tracking](https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html), [AWS: ALB metrics](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-cloudwatch-metrics.html), [AWS: instance maintenance](https://docs.aws.amazon.com/autoscaling/ec2/userguide/instance-maintenance-policy-overview-and-considerations.html).
