# 14-4 — Phiếu cặp archive và checksum trên S3

Phiếu chưa chạy S3. Hai object là file custom archive của pg_dump và checksum đi kèm; đây không phải RDS snapshot export hoặc snapshot có thể chọn trong màn hình RDS restore.

## Định danh bộ file

```text
Account / Region / identity backup operator:
Bucket private (bản riêng):
Archive key: backups/day14/<run>-links.dump
Checksum key: <archive key>.sha256
Version ID archive / checksum nếu versioned:
Manifest gốc và LAB_BACKUP_DIR:
LAB_DOWNLOAD_DIR mới của lần tải:
UTC bắt đầu / kết thúc:
```

| Bước | Kết quả thực |
| --- | --- |
| Kiểm tra checksum archive local trước PUT | not_run |
| PUT archive | not_run |
| PUT checksum | not_run |
| HEAD archive: size/encryption/version nếu có | not_run |
| GET archive vào thư mục tải mới | not_run |
| GET checksum vào cùng bộ tải mới | not_run |
| Kiểm tra checksum sau tải | not_run |

## Năm ca giả

1. Archive upload thành công, checksum upload lỗi: đã có thể có một object trên S3; chưa có cặp hoàn chỉnh. Không coi chuỗi exit khác 0 là rollback.
2. PUT timeout: chưa biết kết quả cuối. Inspect đúng key/version đã ghi, không gửi lại qua key mới liên tục.
3. GET lỗi nhưng thư mục tải cũ có file: checksum khớp file cũ không chứng minh lần tải mới. Bài tạo thư mục mới và chỉ verify sau hai GET thành công.
4. Archive và checksum lấy từ hai lần khác nhau: xác định nguồn/version, không tạo checksum mới cho file chưa được xác minh để làm mất dấu mismatch.
5. Hai file cùng bị thay đổi rồi checksum được tạo lại: checksum khớp không chứng minh nguồn đáng tin; cần giữ manifest và quyền ghi phù hợp.

Giữ đúng tên local `links-day14.dump` mà checksum tham chiếu. Ghi riêng version ID của từng object nếu cần phục hồi phiên bản; không gán một version ID cho cả cặp. Nếu không versioning và key bị thay thế, timestamp trong tên không tự cứu dữ liệu cũ.

Prefix `backups/day14/` cần quyền operator phù hợp, khác runtime `scratch/*`. Không chuyển backup vào scratch để né AccessDenied; rà policy/KMS theo cấu hình bucket. Giữ hai key cho 14-5 hoặc dọn từng key sau quyết định retention. Chi phí lưu trữ/request còn phụ thuộc tài nguyên thực giữ lại.

Nguồn: [AWS CLI: s3 cp](https://docs.aws.amazon.com/cli/latest/reference/s3/cp.html), [AWS: snapshot export sang dữ liệu phân tích](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ExportSnapshot.html).
