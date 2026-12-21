# 17-5 — Timeline thay máy và đọc lại capacity=0

Phiếu chưa đánh dấu unhealthy, terminate hoặc thu hồi tài nguyên. Chỉ dùng nhóm lab đã xác định và mapping synthetic; không ghi giá trị cấu hình nhạy cảm.

```text
Account / Region / ASG / scope được phép:
Old A / surviving B / replacement C IDs + template versions:
Baseline code -> normalized URL / public smoke: not_run
A unhealthy time / draining / removal / C healthy:
Same mapping verified on C (cách nhận diện target): not_run
Public mapping + new POST/redirect after replacement: not_run
Dynamic policy / scheduled actions / other size writers reviewed: not_run
Protection / lifecycle hooks / warm pool reviewed: not_run
Zero request UTC / readback min-desired-max / observed UTC:
All recorded EC2 IDs final state / target draining outcome: not_run
Second readback time / observation interval / new launch activity: not_run
Resources retained + cost review owner/date:
```

## Các kết luận phải giữ riêng

| Quan sát giả | Chưa thể kết luận |
| --- | --- |
| ALB redirect đúng sau khi A rời tuyến | C mới đọc đúng mapping; B cũ có thể đã trả request |
| C healthy trên /health | C có đúng DB/schema/quyền cho POST và lookup |
| Size readback 0/0/0 | Mọi instance thực đã terminated |
| InService rỗng nhưng hook/protection còn chờ | Scale-in đã kết thúc |
| Không còn máy InService, warm pool còn stopped | Không còn EBS hoặc capacity dự trữ |
| Xóa policy thử nghiệm, vẫn còn scheduled action | Size sẽ không bị automation đặt lại |
| Nhóm rỗng, AMI/ALB/RDS vẫn giữ | Chi phí toàn lab bằng 0 |

Trước thao tác thay máy, xác định có hai target healthy và không còn deploy/refresh mập mờ. Chỉ đánh dấu một ID đã rà. Sau thay máy, đối chiếu A/B/C và kiểm mapping trên C qua kênh quản trị được phép hoặc log có target identity; public smoke là bước riêng. Redirect phải giữ status 302 và Location https://example.com/ nếu baseline nhập https://example.com.

Trước dừng nhóm, rà writer của size và tài nguyên phụ theo scope lab. Không xóa automation chung, không xóa lock hoặc bỏ protection hàng loạt để làm trạng thái đẹp. Đọc lại size, Activity history, EC2 IDs và draining; nếu vẫn còn capacity, ghi nguyên nhân và bước tiếp theo thay vì ghi completed. Cửa sổ quan sát có thời lượng hữu hạn nên không bảo đảm không có thay đổi tương lai. Giữ ledger AMI/snapshot, EBS, IPv4/EIP, ALB, RDS và logs cho teardown cuối lộ trình; không xóa chúng theo tag rộng.

Nguồn: [AWS: kết thúc ASG](https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-process-shutdown.html), [AWS: scheduled scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-scheduled-scaling.html).
