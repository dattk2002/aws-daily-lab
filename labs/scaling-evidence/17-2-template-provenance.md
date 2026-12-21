# 17-2 — Bằng chứng tái tạo một máy từ launch template

Phiếu chưa tạo AMI, snapshot hoặc EC2. Dùng tên/ID và kết quả đã lọc; không lưu secret, AMI có dữ liệu thật hoặc toàn bộ bootstrap log.

```text
Source SHA / app path / symlink targets đã rà:
Node absolute path + tested version / PM2 path + version:
AMI ID / snapshot IDs / architecture / source image builder:
Launch template ID / numeric version / instance profile:
Runtime parameter: /aws-daily-lab/runtime (JSON, khác runtime-env ngày 16)
CA path / wrapper path / runtime file permissions:
Secret + dump + log scrub trước snapshot: not_run
Fresh test instance ID / subnet / template version:
Cold boot local ready + Nginx health + POST/redirect: not_run
Boot ID trước/sau reboot / automatic app recovery: not_run
```

## Các cổng trước khi đưa ảnh vào ASG

| Tình huống giả | Cổng cần chặn hoặc kiểm thêm |
| --- | --- |
| Máy mẫu chạy tốt nhưng chưa launch máy từ ảnh đã scrub | Chưa chứng minh bootstrap tái tạo được |
| Ảnh có current symlink nhưng thiếu release target | Copy/link tree chưa đầy đủ; kiểm resolved app path |
| Template version mới nhưng máy cũ vẫn version trước | Thay cấu hình launch không tự triển khai lên máy cũ |
| JSON thiếu khóa, giá trị null/rỗng hoặc nhiều dòng | Dừng trước thay app.env và khởi động PM2 |
| Parameter GetParameter bị từ chối | Kiểm profile/Region/ARN/KMS; không cấp admin để bỏ qua |
| Ready 200 nhưng POST lỗi bảng/quyền | Bootstrap process/DB chưa là nghiệm thu nghiệp vụ |

Bootstrap chuyển JSON dữ liệu sang file Bash bằng quote giá trị, chỉ chấp nhận ba khóa cố định rồi thêm HOST/PORT cố định. File được thay nguyên tử; lỗi trước thay file phải giữ bản cũ và dọn temp riêng. PM2 nhận môi trường sạch, wrapper nạp file khi app chạy. Không gọi pm2 save hoặc bật lại startup hook ngày 7 trong mô hình này; kiểm cả tiến trình app lẫn daemon/user/home để không chạy hai cơ chế.

Thử reboot phải có boot ID đổi và app phục hồi tự động; chạy start bằng tay sau reboot không đạt. Không tuyên bố AMI không chứa secret chỉ từ việc xóa một file: rà app.env, .env, PM2 dump/backups, AWS credentials, log và các volume/snapshot liên quan trên máy làm ảnh riêng. Dùng image builder mới chỉ nhận file được phép và chưa nhận secrets thật; xóa file không bảo đảm không còn dữ liệu trong block snapshot. Nếu nguồn từng có secrets thật, dựng lại builder sạch. Không lấy ảnh từ máy đang phục vụ. Teardown EC2 thử riêng; snapshot/template giữ lại vẫn là tài nguyên cần theo dõi.

Nguồn: [AWS: launch template](https://docs.aws.amazon.com/autoscaling/ec2/userguide/create-launch-template.html), [AWS: user data](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/user-data.html), [PM2: environment](https://pm2.keymetrics.io/docs/usage/environment/).
