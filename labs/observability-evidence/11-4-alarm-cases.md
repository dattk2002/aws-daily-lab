# 11-4 — Phiếu đọc alarm hai-trong-ba

Giả định alarm lab: UnHealthyHostCount, Maximum, period 60 giây, threshold >= 1, M=2, N=3, TreatMissingData=missing. Các ca dưới là suy luận, không phải alarm history thực và không dùng để gây lỗi trên AWS.

| Dữ liệu giả lập theo thứ tự cũ → mới | Kết luận |
| --- | --- |
| Ba datapoints mới nhất đầy đủ: 0, 1, 0 | Chỉ một điểm vi phạm; điều kiện hai-trong-ba chưa đạt |
| Ba datapoints mới nhất đầy đủ: 1, 0, 1 | Hai điểm vi phạm dù không liên tiếp; đủ điều kiện ALARM |
| Toàn evaluation range không có datapoint | Với missing, INSUFFICIENT_DATA; không tự coi là healthy |
| Ba ô cuối có khoảng trống, phía trước còn datapoint | Không suy trạng thái chỉ từ ba ô đó; xem điểm thật CloudWatch lấy và StateReason |
| Target bị deregister; không còn unhealthy target được đăng ký | Alarm này không bao phủ đầy đủ mất capacity; cần xem HealthyHostCount/target registration và request thật |

Với sliding window mặc định, CloudWatch có thể đọc thêm datapoints cũ ngoài N period. Missing không đồng nghĩa cứ thiếu một ô là INSUFFICIENT_DATA, và không thay thế mọi ô trống bằng 0. Dùng tài liệu missing-data cho trường hợp xen kẽ phức tạp; bảng không mô phỏng toàn bộ thuật toán evaluation.

Maximum nhạy với unhealthy do một node/AZ quan sát được; Minimum không-zero trả lời câu hỏi chặt hơn về mọi node/AZ. Đừng đổi statistic để ép kết quả giống nhau; phải ghi rõ lựa chọn đang dùng và phạm vi kết luận.

## Đối chiếu cấu hình và history thật

Từ máy cá nhân theo profile/Region bài học, lệnh chỉ đọc:

```bash
aws cloudwatch describe-alarms --alarm-names aws-daily-lab-unhealthy \
  --query 'MetricAlarms[].{State:StateValue,Reason:StateReason,Dimensions:Dimensions,Stat:Statistic,Period:Period,N:EvaluationPeriods,M:DatapointsToAlarm,Threshold:Threshold,Comparison:ComparisonOperator,Missing:TreatMissingData,Enabled:ActionsEnabled,AlarmActions:AlarmActions,OKActions:OKActions,NoDataActions:InsufficientDataActions}'
aws cloudwatch describe-alarm-history \
  --alarm-name aws-daily-lab-unhealthy \
  --history-item-type StateUpdate --max-items 10 \
  --query 'AlarmHistoryItems[].{At:Timestamp,Summary:HistorySummary}'
```

Lưu UTC, cấu hình thật và reason; không ghi ALARM nếu chưa quan sát. Lệnh tạo trong bài không có notification action. Nếu định cập nhật alarm có sẵn, lưu cấu hình/actions trước vì put-metric-alarm ghi đè; không dùng mẫu lab để cập nhật alarm dùng chung.

Set-alarm-state chỉ thử trạng thái/action tạm, không chứng minh phát hiện metric thật. Có ALARM chưa chứng minh email đã nhận; cần bằng chứng riêng về action/subscription/delivery. Không tạo topic hoặc gửi thông báo cho người khác để hoàn thành phiếu.

Giữ alarm cho capstone nếu tiếp tục; khi dừng, xóa đúng tên lab theo bài, không xóa alarm khác. Alarm/notification có thể tính phí; phiếu chỉ đọc và suy luận, không tạo thêm tài nguyên.

Nguồn: [AWS: missing-data evaluation](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/alarms-and-missing-data.html), [AWS: ALB host-count statistics](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-cloudwatch-metrics.html), [AWS CLI: put-metric-alarm ghi đè cấu hình](https://docs.aws.amazon.com/cli/latest/reference/cloudwatch/put-metric-alarm.html).
