# 15-2 — Các lớp sẵn sàng của database CI

Mẫu chưa chạy. Database phải là local/CI riêng, không dùng URL RDS hoặc dữ liệu thật. Credentials lab/lab trong giáo trình là dummy cho service tạm.

| Lớp | Bằng chứng cần đọc | Kết quả thực |
| --- | --- | --- |
| Container | Service khởi động và health check | not_run |
| Cấu hình | DATABASE_URL có trong môi trường test, đúng topology | not_run |
| SQL/auth | db:init thực thi SQL thành công bằng app credentials | not_run |
| Schema | links tồn tại, init lần hai không làm mất dữ liệu | not_run |
| Dữ liệu | Test PostgreSQL thật không skip, POST/lookup/redirect được kiểm tra | not_run |

`pg_isready` báo trạng thái server nhận kết nối; username/password/database không nhất thiết phải đúng để nhận trạng thái đó. Vì thế health check xanh không chứng minh authentication hoặc schema của ứng dụng.

Health check trong bài nhắm TCP bằng `-h 127.0.0.1`; Unix socket có thể nhận kết nối trong pha khởi tạo trước TCP. Truy vấn SQL từ app/runner mới kiểm tra tiếp đường mạng và authentication thật.

## Năm ca giả

1. Healthy nhưng db:init báo password authentication failed: kiểm tra dummy password của URL so với service env; không mở Security Group hoặc sửa RDS.
2. Job trực tiếp trên runner, host postgres không resolve: kiểm tra topology; với mapping 5432 trong bài dùng 127.0.0.1.
3. Job container dùng 127.0.0.1 nhưng PostgreSQL là service khác: dùng service label trong mạng container theo cấu hình tương ứng.
4. Unit tests pass, test integration ghi skip: chưa có bằng chứng DB; kiểm tra DATABASE_URL và đúng file test được chạy.
5. SQL chạy được nhưng thiếu links: init/schema prerequisite chưa đạt; không gọi đó là lỗi mạng.

Repository có test `real PostgreSQL initializes twice and persists a complete HTTP round trip` ở `labs/url-shortener/test/postgres.test.mjs`. Ghi đúng tên, trạng thái và log liên quan. Node đếm tests khác với assertions; không dùng một con số tổng thiếu ngữ cảnh để tuyên bố bao phủ mọi hành vi.

Khi chuyển local sang CI, giữ rõ working directory, dependency package, host/port và TLS scope. DB service local này không có cấu hình TLS RDS; không dùng kết quả đó làm bằng chứng cloud TLS. Service sẽ bị bỏ cùng job; local teardown chỉ nhắm container/volume riêng đã kiểm tra.

Nguồn: [GitHub: PostgreSQL service containers](https://docs.github.com/en/actions/tutorials/use-containerized-services/create-postgresql-service-containers), [PostgreSQL: pg_isready](https://www.postgresql.org/docs/17/app-pg-isready.html).
