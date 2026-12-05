# 07-3 — Chẩn đoán theo giai đoạn khởi động

Sáu ca giả, không phải kết quả đã chạy trên EC2. Với mỗi ca, tự viết một kiểm tra tiếp theo trước khi đọc đối chiếu. Không cần cố gây lỗi trên hệ thống thật.

| Quan sát | Đã biết | Chưa chứng minh | Kiểm tra tiếp theo |
| --- | --- | --- | --- |
| `npm ci` báo lockfile không khớp | Cây dependency chưa được tái tạo thành công | App chạy được hay không | So package.json/lockfile trong source đã duyệt; sửa ở dev |
| `schema_initialized`, ready 200, POST 503 | Init không báo lỗi; truy vấn ping chạy được | Schema hiện có và quyền INSERT/SELECT đúng | Audit cột, constraint, search_path, quyền role theo bài 06-5 |
| `startup_failed`, không có socket 3000 | Server chưa listen thành công trong lần chạy này | DB có vấn đề hay không | Kiểm tra PORT, URI hợp lệ, CA đọc được và listener đang chiếm cổng |
| Health 200, ready 503 | HTTP loopback sống | DB/network/TLS/credentials dùng được | Đối chiếu quyền và TLS ngày 06, event `readiness`, không mở EC2 5432 |
| POST `{}` trả 400, health vẫn 200 | Validation từ chối payload sai, process vẫn sống | Ghi được vào bảng links | Gửi một URL công khai hợp lệ sau khi sẵn sàng và kiểm tra record |
| Health 200 qua loopback, laptop timeout | Tuyến nội bộ tới process hoạt động | Tuyến public tới ứng dụng | Xác định listener/proxy và SG theo giai đoạn; ngày 07 chủ ý bind loopback |

## Vì sao ready chưa đủ?

Đọc `repository.mjs`: ping là `SELECT 1`, còn create/find dùng bảng `links`. Một tài khoản có thể chạy SELECT 1 nhưng thiếu quyền trên bảng. `CREATE TABLE IF NOT EXISTS` cũng không so khớp một bảng cũ với schema mong muốn. Không coi init + ready là kiểm tra toàn vẹn migration.

## Ghi bằng chứng cho một lần chạy thật

- Thời điểm và SHA: chưa ghi.
- User, Node path/version và thư mục package: chưa ghi.
- Exit code cài dependency và init: `not_run`.
- Event listen, địa chỉ bind, health và ready status: `not_run`.
- Vòng POST/GET dùng bảng (bài 07-5): `not_run`.

Chạy cài dependency trước khi source secrets; lifecycle scripts có thể thực thi code, kể cả khi omit dev. `npm ci` thay node_modules nên phải dừng app đang dùng thư mục đó trước khi cài lại. Không chạy `npm test` với DATABASE_URL của RDS đang chứa dữ liệu cần giữ chỉ để lấy dấu xanh; integration test dùng database lab riêng và có ghi/xóa record kiểm tra.

Giữ kết quả đã lọc, không lưu toàn environment hoặc output chứa URI. Phiếu không tạo cloud resources; dừng foreground bằng Ctrl+C trước khi chuyển sang PM2. Chi phí EC2/RDS là vòng đời tài nguyên riêng.

Nguồn: [npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci/), [PostgreSQL CREATE TABLE](https://www.postgresql.org/docs/current/sql-createtable.html).
