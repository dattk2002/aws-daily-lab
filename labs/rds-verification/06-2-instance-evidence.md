# 06-2 — Phiếu bằng chứng vòng đời DB instance

Mẫu chưa điền không chứng minh một DB đã được tạo. Chỉ điền từ quan sát của người học, không ghi secrets hoặc nhận đã hoàn thành lab khi mới review bản nháp. Đây là bài tập và phiếu, không tự gọi AWS API.

## Trước và sau Create

| Hạng mục | Mong muốn trong lab | Quan sát thực tế + thời điểm |
| --- | --- | --- |
| Định danh | Đúng account/Region, identifier `aws-daily-lab-db` | Chưa kiểm tra |
| Engine/topology | PostgreSQL được hỗ trợ, một DB Single-AZ | Chưa kiểm tra |
| Mạng | VPC app, group 06-1, public access No, port 5432 | Chưa kiểm tra |
| SG gắn thật | Group DB riêng; rà toàn bộ group | Chưa kiểm tra |
| Database | Initial database `lab`, khác identifier tài nguyên | Chưa kiểm tra |
| Lưu trữ | Encryption bật, KMS key sử dụng được | Chưa kiểm tra |
| Chi phí | Class, storage, autoscaling, backup, monitoring đã đọc theo Region/plan | Chưa kiểm tra |
| Thay đổi chờ | Phân biệt cấu hình hiện tại và pending modifications | Chưa kiểm tra |
| Bảo vệ xóa | Quyết định deletion protection có chủ đích | Chưa kiểm tra |
| Credentials | Chỉ ghi nơi lưu riêng, không ghi giá trị | Chưa kiểm tra |

## Ba tình huống cần giải thích

1. DB `Available`, người học vừa yêu cầu đổi class ở maintenance window, nhưng class đang hiển thị vẫn là cũ. Có thể ghi class mới đang chạy không?
2. Storage đã mã hóa, nhưng chưa chạy psql. Có thể ghi đã xác minh TLS không?
3. Xóa DB xong, có final snapshot và retained automated backups theo quyết định trước đó. Có thể ghi không còn đối tượng lưu dữ liệu/tính phí không?

Đối chiếu: (1) chưa, cần xem trạng thái áp dụng và pending modifications; (2) chưa, encryption-at-rest và kết nối là hai phạm vi; (3) chưa, cần kiểm tra bản sao còn lại, thời gian giữ và giá tương ứng. Không tắt KMS key khi vẫn cần DB hoặc bản sao mã hóa đó.

## Kế hoạch kết thúc

Ghi chính xác DB nào được giữ cho ngày 07–12, ai quyết định và khi nào rà lại. Nếu xóa, xác nhận dữ liệu bỏ được hay cần snapshot, xử lý deletion protection đúng instance, rồi xem retained backups/snapshots và tài nguyên mạng riêng còn lại. Không tắt protection hay xóa key của tài nguyên dùng chung. Budget chỉ cảnh báo; việc giữ DB chạy vẫn có thể phát sinh phí.

Nguồn đối chiếu ngày 2026-12-04: [AWS — tạo DB](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_CreateDBInstance.html), [mã hóa và KMS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Overview.Encryption.html), [xóa instance và bản sao còn lại](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_DeleteInstance.html).
