# 11-1 — Phiếu đọc metrics theo đúng câu hỏi

Các ca dưới là dữ liệu giả lập, không phải kết quả đã đo trên AWS. Điền phần giải thích trước khi mở metrics thật. Dùng cùng Region, khoảng UTC và dimensions khi đối chiếu nhiều nguồn.

| Ca | Quan sát giả lập | Kết luận mong đợi và bước kiểm tra tiếp |
| --- | --- | --- |
| A | CPU trung bình 8%; GET `/ready` trả 503 | CPU thấp không loại lỗi DB. Đọc readiness/log và kiểm tra đường DB |
| B | Nginx ghi 502, upstream `127.0.0.1:3000` bị từ chối | Từ ALB đây là target 5xx. Kiểm tra process/port trước khi đổi SG DB |
| C | Target healthy, không có request người dùng trong cửa sổ đo | Health check không làm tăng metric traffic của ALB. Không diễn giải ô trống thành 0 nếu chưa đọc reporting criteria |
| D | Client nhận 301 từ listener HTTP, HTTPS chưa được gọi | Chưa chọn target; RequestCount không đại diện mọi lần gọi cửa vào. Xem redirect response và thử GET thẳng HTTPS |
| E | TargetResponseTime Average 0.12; curl time_total 0.45 | 0.12 giây đo tới response headers của target, 0.45 giây là quan sát phía client. Chênh lệch không tự chứng minh riêng DB chậm |

## Đọc datapoints thay vì chỉ liệt kê tên metric

Lệnh sau do người học chạy từ máy cá nhân đã có AWS_PROFILE=lab và AWS_REGION đúng. LAB_ALB_ARN lấy từ sổ lab. Đặt LAB_START_UTC và LAB_END_UTC thành hai mốc ISO 8601 thật bao quanh năm GET `/ready` của bài; không dùng một khoảng dài cả tháng.

```bash
: "${LAB_ALB_ARN:?khôi phục ARN ALB lab}"
: "${LAB_START_UTC:?điền mốc đầu UTC dạng YYYY-MM-DDTHH:MM:SSZ}"
: "${LAB_END_UTC:?điền mốc cuối UTC sau mốc đầu}"
LAB_ALB_DIM="${LAB_ALB_ARN#*loadbalancer/}"
aws cloudwatch get-metric-statistics \
  --namespace AWS/ApplicationELB --metric-name RequestCount \
  --dimensions "Name=LoadBalancer,Value=$LAB_ALB_DIM" \
  --statistics Sum --period 60 \
  --start-time "$LAB_START_UTC" --end-time "$LAB_END_UTC" \
  --query 'sort_by(Datapoints, &Timestamp)'
```

Ghi timestamp, Sum và Unit thực tế; mảng trống là chưa thấy datapoint trong truy vấn này. Đối chiếu Region/dimensions/thời gian trước khi kết luận mất traffic. Với target metrics, lấy đúng tổ hợp LoadBalancer/TargetGroup theo docs; không thêm tùy ý một dimension vào metric khác. Năm GET chỉ tạo tín hiệu nhỏ để quan sát, không phải load test hoặc phép đo p99 đáng tin.

## Phiếu kết quả

Ghi metric identity, statistic/period, UTC, câu hỏi được trả lời, giới hạn và một bước điều tra tiếp. Không tạo dashboard hoặc custom metric chỉ để hoàn thành phiếu. Không có mutation trong lệnh mẫu; các dịch vụ giám sát và hạ tầng hiện hữu vẫn có thể tính phí. Giữ phiếu cho alarm và capstone.

Nguồn: [AWS: metric ALB, reporting criteria, units và dimensions](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-cloudwatch-metrics.html), [AWS CLI: get-metric-statistics](https://docs.aws.amazon.com/cli/latest/reference/cloudwatch/get-metric-statistics.html).
