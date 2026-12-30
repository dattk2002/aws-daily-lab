# Lộ trình tiếp nối sau 100 bài

Người dùng xác nhận ngày 2026-12-30: 100 bài là quy mô của lộ trình ban đầu, không phải giới hạn kiến thức. Tiếp tục xuất bản theo yêu cầu, mỗi đợt 5 bài mới và 5 commit có nội dung thật. Không tự chuyển về sửa lại ngày 1 khi hết nhóm cũ. Ngày 20 là capstone của chặng đầu.

Ngày 21 được biên soạn trong đợt hiện tại. Các ngày 22–30 dưới đây là **định hướng do người biên soạn đề xuất, chưa có bài, chưa xuất bản, có thể điều chỉnh khi tới đợt đó**. Số 30 cũng không phải trần mới. Nguồn xác định những gì thực sự có là metadata trong `content/`, Git history và `publication-log.json`; bảng kế hoạch không ghi nhận người học đã hoàn thành.

| Ngày | Chủ đề | Năm bài theo thứ tự |
| --- | --- | --- |
| 21 | Infrastructure as Code với CloudFormation | Template và stack; Parameters/Ref/Outputs; change set; drift; Retain và teardown |
| 22 — dự kiến | Container và ECR | Process/image/container; Dockerfile nhiều stage và user không root; network/env/health local; ECR private và image digest; vòng đời image và chi phí |
| 23 — dự kiến | ECS Fargate | Cluster/task/service; task role và execution role; task networking và private egress; ALB/rolling deployment; logs, rollback và teardown |
| 24 — dự kiến | SQS và xử lý bất đồng bộ | Queue và delivery semantics; producer/consumer; visibility timeout và acknowledgment; idempotency; DLQ/redrive có kiểm soát |
| 25 — dự kiến | DynamoDB theo access pattern | Key và truy vấn; conditional write; index; consistency và hot partition; TTL/backup và kiểm tra chi phí |
| 26 — dự kiến | Cache và giới hạn nhất quán | Cache-aside; TTL/invalidation; cache stampede; private Redis/Valkey và failure; hit ratio, dữ liệu cũ và fallback |
| 27 — dự kiến | CloudFront, Route 53 và WAF | Cache key/TTL; origin private; DNS routing và health; WAF/rate-based rules; logs, invalidation và chi phí |
| 28 — dự kiến | Secrets và kiểm toán | Secrets Manager/Parameter Store; quyền runtime; rotation có rollback; CloudTrail và truy vết thay đổi; audit và retention |
| 29 — dự kiến | Quan sát theo mục tiêu dịch vụ | SLI/SLO/error budget; metrics và cardinality; tracing; alert theo ảnh hưởng; game day có phạm vi |
| 30 — dự kiến | Capstone phân tán | Thiết kế sync/async; IaC và release artifact; lỗi từng dependency; phục hồi dữ liệu có đo RTO/RPO; đánh giá chi phí và teardown |

Mỗi chặng phải có bài tập local hoặc dữ liệu giả lập trước nhánh AWS có chi phí. Nội dung không tự mở tài khoản, chạy AWS API hay giả nhận đã triển khai. Chủ đề còn thiếu được bổ sung tiếp theo nhu cầu thực tế; không biến danh sách dịch vụ thành cam kết đã học đủ AWS.

Đọc [lộ trình đã có bài](CURRICULUM.md) và [hợp đồng nội dung](content-contract.md) để phân biệt nội dung sẵn học với kế hoạch.
