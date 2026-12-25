# 20-5 — Phiếu teardown giữ đúng dữ liệu và phụ thuộc

Chỉ là diễn tập quyết định, không xóa tài nguyên AWS. Dùng inventory riêng của lab, xác nhận owner/account/Region trước khi thực hành. Đối chiếu nguồn ngày 2026-12-25.

## Hai đồ thị khác nhau

**Ngừng sinh tài nguyên:** schedule/trigger/rollout đang chạy → ASG, instance refresh và warm pool → EC2/ALB → kiểm kê storage, địa chỉ và network còn lại.

**Giữ khả năng phục hồi:** snapshot/dump còn giữ → KMS key nếu mã hóa → quyền và cấu hình cần khôi phục → owner và hạn rà soát. Đồ thị này có thể yêu cầu giữ một số đối tượng sau khi compute đã hết.

Không dùng một thứ tự xóa mù cho mọi dòng. “Xóa DB trước key” vẫn sai nếu còn snapshot phụ thuộc key. Key chờ xóa cũng ảnh hưởng sử dụng; không lên lịch xóa rồi coi backup đã giữ là khôi phục được.

## Sáu quyết định cần giải thích

| Ca giả | Quyết định có căn cứ | Điều kiện đọc lại |
| --- | --- | --- |
| ASG desired 0 nhưng còn warm pool | Kiểm tra warm pool riêng; chốt xử lý đúng lab | Trạng thái EC2/volume thực, không chỉ desired capacity |
| Đã xóa scaling policy nhưng ASG desired 1 | Chưa dừng compute; policy deletion không thay capacity thành 0 | Min/desired/max và instances sau xử lý |
| Giữ final snapshot mã hóa, định xóa key riêng | Chặn quyết định xóa key tới khi giải quyết nhu cầu khôi phục | Snapshot, key, quyền sử dụng, owner và hạn giữ |
| S3 list hiện tại rỗng, bucket có versioning | Xem versions/delete markers, quyết định dữ liệu trước khi dọn | Đúng bucket lab và các phiên bản liên quan |
| Xóa VPC báo DependencyViolation | Tìm ENI/rule/phụ thuộc còn gắn đúng ID | Không force xóa thành phần không biết owner |
| Thiếu quyền đọc hoặc xóa RDS snapshot | Ghi blocked cùng owner cần xử lý | Không điền deleted hoặc coi AccessDenied là trống |

Phiếu không cung cấp lệnh xóa rộng. Mọi thao tác thật chỉ dùng từng ID đã xác minh, sau quyết định dữ liệu của chủ lab.

## Sổ quyết định cuối

Mỗi ID riêng có một dòng:

`resource_label | account/region_private | owner | decision | dependency | observed_state | observed_at_utc | evidence_ref | review_by | cost_basis`

`decision` là delete/retain/out-of-scope/blocked, độc lập với `observed_state`. Delete dự kiến chưa phải đã xóa; retain phải có hạn rà lại và phụ thuộc cần giữ. Nếu không đủ quyền đọc, observed state là unknown. Không đánh dấu cả Region sạch vì một truy vấn theo tag trả rỗng.

## Chốt bằng chứng và chi phí

Sau thao tác, đọc lại service trong các Region đã dùng và cập nhật state/time/output. Ghi riêng ALB, EBS, EIP allocation, snapshot/backup, S3 versions, log retention, schedule và tác nhân deploy; không suy ra chúng hết theo EC2. Giữ tài nguyên có hạn là kết quả hợp lệ nếu ghi đúng chi phí còn tiếp diễn.

Đối chiếu billing theo khoảng usage và thời điểm dọn, như 19-5; không hứa tổng tiền về 0 ngay. Nếu chỉ làm phiếu, ghi `chưa chạy AWS`, không biến quyết định thành bằng chứng teardown. Không cần tạo thêm tài nguyên để hoàn thành khóa học.

## Nguồn

- [AWS: dọn Auto Scaling và phụ thuộc](https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-process-shutdown.html)
- [AWS: warm pool và chi phí còn giữ](https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-warm-pools.html)
- [AWS: xóa RDS và lựa chọn backup](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_DeleteInstance.html)
- [AWS: giới hạn xóa KMS key](https://docs.aws.amazon.com/kms/latest/developerguide/deleting-keys.html)
- [AWS: xóa object versions](https://docs.aws.amazon.com/AmazonS3/latest/userguide/DeletingObjectVersions.html)
