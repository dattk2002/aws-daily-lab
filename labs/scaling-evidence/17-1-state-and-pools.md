# 17-1 — Trạng thái, nhận diện target và ngân sách kết nối

Phiếu chưa scale hoặc thay máy. Dùng dữ liệu synthetic; không ghi DATABASE_URL, token, password hay nội dung session thật.

```text
Release SHA / schema evidence / common DB identity đã đối chiếu:
PUBLIC_BASE_URL dùng chung (không hostname EC2 riêng):
Target A / B và cách nhận diện request:
POST -> code / normalized URL baseline: not_run
A rời tuyến phục vụ đã được xác nhận: not_run
GET qua target khác -> 302 + Location: not_run
Per-process pool max / processes per instance / overlap estimate:
DB connection budget còn dành cho quản trị và công việc khác:
```

## Phân loại có tiêu chí kiểm

| Thành phần | Nơi giữ/tái tạo | Phép kiểm cần có |
| --- | --- | --- |
| Mapping code -> URL | RDS dùng chung | Target khác đọc đúng cặp đã tạo, không chỉ count |
| Code và dependencies | AMI/artifact có source SHA | Máy mới đúng release và lockfile/runtime đã thử |
| Cấu hình runtime | Parameter riêng + file private trên máy | Name/format/quyền/version quan sát; không chép giá trị |
| DNS cache và connection pool | RAM mỗi process | Có thể tạo lại; DB vẫn còn ngân sách kết nối |
| Session/upload nếu tự thêm | Cần thiết kế nơi lưu dùng chung | Không coi RAM/đĩa một EC2 là bản bền vững duy nhất |

Demo hiện max=5 mỗi process. Hai máy x một process x 5 = 10 kết nối tối đa riêng app; hai process mỗi máy là 20. Nếu có máy thứ ba tạm còn hoạt động khi replacement, ví dụ một process mỗi máy là 15. Đây là ngân sách trần pool, không phải kết nối đã quan sát hay cam kết DB chịu được 15. Rà số process thực, không suy từ số EC2.

Ca giả: A tạo link, B ready 200 nhưng lookup 404. Kiểm database/schema và mapping trước khi thêm sticky session. Cùng RDS hostname hoặc hai lần ALB 200 chưa chứng minh cùng dữ liệu, vì request có thể vẫn vào A. Với URL nhập https://example.com, demo chuẩn hóa thành https://example.com/; đọc 302 ban đầu với redirect tắt. Bằng chứng chỉ bao phủ mapping thử và target đã nhận diện, không là kết quả kiểm tải cao.

Nguồn: [AWS: stateless compute](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_mitigate_interaction_failure_stateless.html), [AWS: ASG và load balancer](https://docs.aws.amazon.com/autoscaling/ec2/userguide/autoscaling-load-balancer.html). Pool và chuẩn hóa URL được đối chiếu với config.mjs/app.mjs trong demo.
