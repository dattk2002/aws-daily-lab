# 19-2 — Phiếu khoanh vùng RDS theo lớp

Sáu ca giả độc lập dành cho app lab và RDS private. Không thực hiện truy vấn AWS; không cần tạo DB. Đối chiếu tài liệu ngày 2026-12-24.

## Điền trước khi xem đáp án

Với từng ca, phân loại DNS, TCP, TLS, authentication, query/schema thành `đã chứng minh`, `lỗi tại bước này` hoặc `chưa biết`. Chỉ đánh dấu những gì quan sát thật sự bao phủ.

| Ca | Dữ kiện | Kiểm tra tiếp cần chọn |
| --- | --- | --- |
| A | DNS trả IP private; kết nối hết timeout; app vừa đổi SG | SG nào đang gắn app và SG DB đang tham chiếu nguồn nào? |
| B | TCP kết nối; psql báo certificate verify failed | CA có đúng, đọc được và khớp endpoint đang dùng không? |
| C | psql với `verify-full` nhận `password authentication failed` | DB user và nguồn secret của phiên này có đúng không? |
| D | psql với `verify-full` chạy `SELECT 1` tốt; POST báo `relation links does not exist` | Đúng DB/schema/search_path và schema khởi tạo chưa? |
| E | psql query tốt; Node `/ready` vẫn 503 | Process Node có cùng endpoint/DB/user và CA path đọc được không? |
| F | `pg_stat_ssl` của một session báo `ssl=t`; không lưu cấu hình client | Có đủ chứng minh hostname đã được xác minh chưa? |

## Gợi ý đáp án

- A: chỉ DNS được chứng minh; timeout không tự chỉ ra rule sai. Đọc SG thực của EC2 và rule DB, rồi kiểm tra route/NACL nếu chúng đúng. Không public DB để thử.
- B: phiên đã tới bước TLS nhưng xác minh không đạt; auth/query chưa biết. Giữ endpoint DNS RDS và sửa CA/config đúng nguồn.
- C: phiên này đã qua thiết lập TLS với cấu hình được nêu và tới bước xác thực; chưa có query thành công. Không thay SG để sửa password.
- D: query đơn giản đã chạy nhưng không chứng minh bảng `links` hiện diện hoặc app có quyền ghi. Kiểm tra đúng môi trường của app trước khi chạy khởi tạo schema; không restore dữ liệu chỉ từ một lỗi tên bảng.
- E: thành công của client psql không chuyển sang process khác. Kiểm tra cấu hình đã nạp, user chạy app, quyền đọc CA và restart theo runbook. Không dump environment hay chuỗi kết nối ra log.
- F: chỉ chứng minh session được mã hóa. `ssl=t` không cho biết client đã kiểm tra CA/hostname; cần cấu hình `verify-full` cùng kết nối thành công của chính client đó.

## Phép kiểm tra schema chỉ đọc, tùy chọn

Chỉ chạy trên DB lab được phép, bằng chính cấu hình kết nối đã xác minh trong bài. Không cần tạo bảng hay ghi dữ liệu:

```sql
SELECT current_database(), current_user, current_schema();
SHOW search_path;
SELECT to_regclass('public.links') AS public_links;
```

Nếu bài dùng bảng ở `public`, `public_links` mong đợi khác NULL. NULL là dấu hiệu cần kiểm tra schema/DB; nó không chứng minh dữ liệu đã mất. Có bảng vẫn chưa chứng minh quyền INSERT hoặc API tạo link đúng; kiểm thử nghiệp vụ là bước riêng. Chỉ lưu kết quả đã che tên nội bộ nếu chia sẻ.

## Điều kiện đóng và dọn

Ghi lỗi gốc, một thay đổi có căn cứ, psql `verify-full` thành công, TLS session, Node ready và POST/redirect của dữ liệu giả. Với bài trên giấy, mọi trạng thái thực thi giữ `chưa chạy`; không tính là learner đã hoàn thành lab thật. Không tạo phí khi phân tích; nếu dùng RDS sẵn có, ghi thời hạn giữ DB/storage/snapshot và bỏ rule debug thừa.

## Nguồn

- [RDS PostgreSQL: SSL/TLS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/PostgreSQL.Concepts.General.SSL.html)
- [RDS: SG tham chiếu nguồn](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Overview.RDSSecurityGroups.html)
- [PostgreSQL: xác minh server trong libpq](https://www.postgresql.org/docs/current/libpq-ssl.html)
