# 06-4 — Đối chiếu bằng chứng TLS giữa psql và Node

Bài tập không kết nối AWS tự động. Chỉ thử với DB lab đã chuẩn bị, giữ credentials riêng và không hạ cấu hình xác minh để làm phép thử thành công.

## Phân loại sáu quan sát

| Quan sát | Đã chứng minh | Chưa chứng minh |
| --- | --- | --- |
| Probe TCP trả 0 | Mở được TCP tại thời điểm thử | Đúng CA, hostname, user, schema |
| `pg_stat_ssl` cho phiên hiện tại có `ssl=t` | Phiên đó dùng TLS | Client đã xác minh hostname |
| psql thành công với endpoint gốc, CA phù hợp, `verify-full` | Kết nối thành công theo chính sách xác minh đã chọn | Node cũng có chính sách tương tự |
| psql lỗi CA file missing khi chỉ đổi sang đường không tồn tại | Client từ chối khi thiếu trust file trong phép thử đó | Mọi dạng sai CA/hostname đều đã được kiểm thử |
| `SHOW rds.force_ssl` trả giá trị bật | Server đang buộc kết nối dùng TLS | Mọi client kiểm tra hostname |
| Node chỉ có `sslmode=verify-full` trong URL, thiếu `PGSSLROOTCERT` | Cấu hình demo không bật TLS qua CA | Node bảo vệ kết nối như psql |

## Đọc cấu hình trước ngày 07

Mở `labs/url-shortener/config.mjs`. Tìm đoạn loại tham số SSL khỏi URL và nhánh `PGSSLROOTCERT`. Viết lại bằng lời: file CA được user chạy app đọc từ đâu, lúc nào cấu hình SSL trở thành `false`, và tại sao không thể dựa vào query string của URL.

Với RDS, cấu hình đường CA công khai và DNS endpoint gốc; đừng dùng `NODE_TLS_REJECT_UNAUTHORIZED=0` hoặc `rejectUnauthorized:false`. psql dùng libpq còn app dùng node-postgres; thành công ở client này không tự xác minh client kia. Không đưa password lên command line để chụp bằng chứng.

## Phép thử có kiểm soát

Sau phiên psql thành công, mở phiên mới giữ nguyên endpoint, port, user, database và `verify-full`; chỉ đổi `sslrootcert` sang file đã xác nhận không tồn tại. Mong đợi lỗi CA file, không phải timeout hay tự fallback. Phục hồi đường CA đúng và xác minh kết nối lại. Không thay CA bundle dùng chung hoặc chỉnh DB parameter group chỉ để gây lỗi.

Ghi ngày kiểm tra, client/version, đường CA, chế độ xác minh và kết quả đã bỏ secrets. Ghi riêng những phép thử hostname/rotation chưa thực hiện. Khi kết thúc, thoát phiên; giữ CA cho Node, không có tài nguyên mới để xóa từ bài tập giấy. DB/EC2 hiện hữu vẫn có thể tính phí.

Nguồn đối chiếu ngày 2026-12-04: [PostgreSQL — verify-ca và verify-full](https://www.postgresql.org/docs/current/libpq-ssl.html), [AWS — SSL PostgreSQL và force_ssl](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/PostgreSQL.Concepts.General.SSL.html), [node-postgres — cấu hình SSL](https://node-postgres.com/features/ssl).
