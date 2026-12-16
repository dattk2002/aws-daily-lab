# 11-3 — Phiếu xác minh CloudWatch agent gửi dữ liệu

Điều kiện: EC2 lab có instance role, cấu hình agent và hai log groups của bài 11-3. Không sao chép AWS_PROFILE hay credentials từ laptop lên EC2. Chỉ quan sát và dùng GET mẫu; không tạo NAT Gateway hoặc thay instance profile để chữa một lỗi chưa rõ.

## Từng ranh giới cần bằng chứng riêng

| Ranh giới | Bằng chứng cần có | Một quan sát chưa đủ |
| --- | --- | --- |
| Nginx ghi file local | GET mới có request_id tìm được trong file đúng | File tồn tại nhưng không có request mới |
| Agent dùng cấu hình mới | fetch-config thành công, validation log không lỗi, ctl status running | Chỉ sửa lab.json hoặc thấy service active |
| Access log tới AWS | Cùng request_id trong đúng group/stream InstanceId, đúng Region | Một event cũ bất kỳ trong group |
| Memory metric tới AWS | Datapoint mới mem_used_percent trong CWAgent, dimensions đúng instance | Access log tới được nên đoán metrics cũng tới |

Trên EC2, đọc trạng thái và phần log agent gần nhất; không đăng nguyên log chưa kiểm tra dữ liệu riêng:

```bash
sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
  -m ec2 -a status
sudo tail -n 30 /opt/aws/amazon-cloudwatch-agent/logs/amazon-cloudwatch-agent.log
sudo tail -n 30 /opt/aws/amazon-cloudwatch-agent/logs/configuration-validation.log
```

Sau khi agent chạy, tạo một GET `/health` theo phiếu 11-2 và lưu UTC/request_id. Trong Logs Console mở đúng `/aws-daily-lab/nginx-access`, stream InstanceId, tìm ID đó. Sau vài chu kỳ xem datapoints memory độc lập. Với error log chưa có lỗi mới, ghi “chưa có event mới để đối chiếu”, không tạo lỗi trên hệ thống dùng chung chỉ để có một dòng.

## Đọc đúng lỗi trước khi thay quyền

- JSON hợp lệ nhưng validation agent báo sai trường: kiểm tra schema/cấu hình; không sửa IAM để chữa lỗi local.
- Agent báo đọc file bị từ chối: kiểm tra user/quyền file, không mở quyền toàn bộ `/var/log`.
- Logs AccessDenied: kiểm tra instance role, quyền thao tác và đúng group; quyền đọc Console của người học là quyền khác.
- Logs có event mới nhưng metrics trống: xem namespace/dimensions/Region, cấu hình memory, quyền PutMetricData và endpoint CloudWatch metrics riêng.
- Endpoint timeout: kiểm tra đường DNS/egress và endpoint phù hợp; SG inbound app không cấp egress HTTPS cho agent.

Mẫu không đặt timestamp_format nên event dùng thời gian agent xử lý, còn JSON timestamp là thời gian Nginx ghi. Dòng cũ được chuyển lên muộn không phải lỗi vừa xảy ra; ghi cả hai mốc khi đối chiếu. Nếu cần timestamp parsing sau này phải thử đúng format/timezone, không thêm tùy chọn rồi mặc định mọi dòng cũ đã đổi.

Retention 7 ngày không dừng agent hay xóa group. Nếu dừng lab, stop/disable agent trước rồi xử lý đúng group lab theo bài học; giữ quyền SSM đã có. Không xóa state file để thử gửi lại: có thể tạo dữ liệu trùng. Phiếu không gọi mutation AWS, nhưng ingestion và custom metrics hiện hữu vẫn có thể tính phí.

Nguồn: [AWS: troubleshooting agent](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/troubleshooting-CloudWatch-Agent.html), [AWS: cấu hình và timestamp_format](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Agent-Configuration-File-Details.html).
