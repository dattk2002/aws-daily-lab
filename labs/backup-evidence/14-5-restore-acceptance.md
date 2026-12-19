# 14-5 — Nghiệm thu logical restore trên đích riêng

Mẫu chưa thực hiện. Không chạy lệnh tạo/xóa DB từ phiếu. Chỉ dùng archive lab đáng tin đã xác minh; logical restore cùng instance không chứng minh chịu được mất toàn instance/account.

## Cổng bắt đầu

- Source host/database đã ghi, đích `aws_daily_restore` khác nguồn và chưa tồn tại.
- File tải mới đúng bộ, checksum khớp, manifest có count và code/URL mẫu.
- Operator có quyền tạo DB; password file đúng host/DB/user, mode 600; TLS của RDS dùng verify-full.
- Đã chấp nhận chi phí tài nguyên giữ lại và có kế hoạch dừng process/xóa đúng đích.

Nếu nguồn mang đúng tên đích mẫu, dừng thiết kế lại tên trước khi thực hiện. Không bỏ guard hoặc thêm `--clean` để vượt lỗi. Tạo từ template0 giúp tránh object tùy biến từ template1, nhưng vẫn cần đúng quyền/extension cần thiết ở đích.

## Bằng chứng theo lớp

| Lớp | Bằng chứng cần có | Kết quả thực |
| --- | --- | --- |
| File | Checksum và danh tính bộ backup đã chọn | not_run |
| Restore | CREATE và pg_restore exit; target DB thực | not_run |
| Dữ liệu | Count trước ghi mới, code cũ và URL đúng manifest | not_run |
| App config | Process thử port 3001, HOST loopback, DATABASE_URL trỏ đích | not_run |
| HTTP | Ready 200, GET code cũ 302 đúng Location, POST mới 201 | not_run |
| Cleanup | Process đã dừng, đúng DB thử đã xử lý, tài nguyên khác còn giữ | not_run |

`PGDATABASE` của CLI không thay `DATABASE_URL` của Node. HTTP thành công khi Node vẫn dùng DB nguồn là một ca chưa đạt restore acceptance. Rà config riêng mà không dump connection string hoặc secrets. Giữ SQL chứng minh tên database thực và nguồn dữ liệu baseline ở nơi riêng.

## Ba ca không được đánh pass

1. Checksum lỗi nhưng CREATE/restore vẫn được chạy thủ công: điều tra bộ file, không tạo checksum thay thế cho dữ liệu chưa xác định.
2. Transaction restore lỗi: nội dung transaction có thể rollback, nhưng database CREATE trước đó vẫn tồn tại. Rà đích trước lần thử mới; không coi lỗi là tự dọn tài nguyên.
3. Ready 200 nhưng link cũ 404: chưa chứng minh mapping được phục hồi. Không thay bằng mã vừa POST mới để đánh pass.

Code cũ phải là 8 ký tự thật; curl không follow redirect để giữ response 302. URL `https://example.com` được demo chuẩn hóa thành `https://example.com/`. So sánh count trước khi POST làm tăng số hàng.

Ghi UTC tìm/tải backup, verify, bắt đầu/kết thúc restore, cấu hình process và lần API đạt đầu tiên. Tổng thời gian dịch vụ phải bao gồm nghiệm thu; một số phút riêng lệnh restore không phải RTO toàn hệ thống. Giữ các phần chưa chạy là `not_run`.

Nguồn: [PostgreSQL: pg_restore](https://www.postgresql.org/docs/17/app-pgrestore.html), [PostgreSQL: template0](https://www.postgresql.org/docs/17/sql-createdatabase.html), [AWS: TLS RDS PostgreSQL](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/PostgreSQL.Concepts.General.SSL.html).
