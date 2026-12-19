# 14-3 — Manifest cho một lần dump

Mẫu trống để sao chép ra thư mục backup riêng. Không commit manifest có dữ liệu thật, archive hoặc file password. Chỉ dump nguồn lab đáng tin cậy; phiếu không chạy PostgreSQL.

```text
Môi trường: local / RDS (chưa chọn)
Nguồn host/database/user, giữ riêng:
Version pg_dump / pg_restore / server:
UTC bắt đầu / kết thúc:
Thư mục LAB_BACKUP_DIR của lần thử:
File: links-day14.dump
Format: custom (-Fc)
pg_dump exit: not_run
pg_restore --list exit: not_run
Archive bytes / checksum file:
Checksum verify: not_run
Baseline count / giờ đo:
Code mẫu đã có trước dump / URL công khai đã chuẩn hóa:
Giả định không có người ghi trong khoảng đo baseline:
Restore đã chạy: not_run
```

Trong bài, `mktemp -d` tạo thư mục mới dưới `~/aws-daily-backup`; ghi đường dẫn để các bài tiếp dùng lại đúng bộ file. Chuỗi `&&` dừng khi version check, kết nối, dump hoặc list lỗi. File dump dở sau lỗi chưa được nghiệm thu; không băm lại rồi đánh dấu hợp lệ chỉ vì có file.

## Bốn trường hợp cần phân biệt

| Quan sát giả | Kết luận |
| --- | --- |
| pg_dump exit khác 0 nhưng file khác 0 byte | Chưa có archive thành công; giữ lỗi để điều tra, không upload làm backup đạt |
| List đọc được danh mục public.links | Xác nhận đọc được danh mục, chưa khôi phục mọi dữ liệu |
| Checksum khớp file đã ghi | File khớp manifest checksum đó, chưa xác nhận nội dung nghiệp vụ đúng |
| Count nguồn tăng trong lúc dump | SELECT riêng có thể khác snapshot của dump; rà khoảng đo trước khi kết luận mất hàng |

`pg_dump` có snapshot dữ liệu nhất quán ngay cả khi có ghi đồng thời; bài ngừng tạo link để đơn giản hóa đối chiếu baseline riêng. Dump một database không tự mang mọi role/global object hoặc cấu hình RDS. Ghi các dependency cần dựng lại bên ngoài archive.

Nếu phải chạy lại, dùng thư mục mới và manifest mới. Giữ nguyên file của một lần đã nghiệm thu; kiểm tra checksum trước upload và sau download. Chỉ bước restore riêng ở 14-5 mới xác minh được khả năng phục hồi trong môi trường đích đã chọn.

Nguồn: [PostgreSQL: pg_dump và snapshot](https://www.postgresql.org/docs/17/app-pgdump.html), [PostgreSQL: pg_restore](https://www.postgresql.org/docs/17/app-pgrestore.html).
