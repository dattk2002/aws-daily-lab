# 13-5 — Kiểm tra phạm vi lifecycle và phép thử quyền âm

Mẫu suy luận chưa thực hiện trên AWS. Dùng rule Enabled, Filter Prefix=`scratch/`, Expiration Days=7 và abort incomplete multipart sau một ngày như bài học. Không chạy các ca giả thành upload thật.

## Tập key dự kiến khớp filter

| Key giả | Khớp scratch/ không? |
| --- | --- |
| scratch/sdk-check.json | có |
| scratch/nested/sample.json | có |
| scratchpad/sample.json | không |
| Scratch/sample.json | không |
| /scratch/sample.json | không |
| backups/day14/links.dump | không |

Khớp prefix chưa có nghĩa object bị xóa ngay: còn tuổi object, loại action, versioning và thời điểm xử lý. Rule chỉ có current expiration chưa giải quyết noncurrent versions. Quyền âm runtime không bảo vệ được backup nếu quản trị viên cấu hình lifecycle khớp nhầm backup.

## Trước và sau thay đổi cấu hình

Ghi UTC, bucket/account/Region và readback trước thay đổi. Nếu chưa đọc được vì AccessDenied/timeout, dừng; chỉ `NoSuchLifecycleConfiguration` xác nhận chưa có cấu hình đó. PUT lifecycle thay cả cấu hình: giữ các rule không thuộc bài hoặc không sửa bucket dùng chung. Sau ghi, GET lại để so sánh ID/status/filter/actions. JSON file local tồn tại chưa chứng minh cấu hình đã được áp dụng.

Lưu cấu hình cũ để có thể quản trị khôi phục phạm vi đã thay; việc đổi rule không khôi phục bytes đã xóa. Ghi kết quả expiration thật ở lần theo dõi sau, không điền “đã xóa sau 7 ngày” trong ngày cấu hình. Chưa thực hiện thì để `not_run`.

## Bằng chứng cho phép thử âm

| Điều kiện | Kết quả thực |
| --- | --- |
| Cùng runtime environment và identity đã đối chiếu | not_run |
| Script gốc scratch/sdk-check.json PUT/GET/compare thành công | not_run |
| Bản sao chỉ đổi key sang outside-role/check.json | not_run |
| Lỗi ngoài prefix ở stage put, name AccessDenied, HTTP 403 | not_run |
| UTC và request ID nếu có | not_run |

Exit khác 0 do thiếu package, credentials hết hạn hay mạng lỗi không đạt phép thử quyền âm. PUT ngoài prefix thành công nhưng GET bị chặn là ca thất bại của giới hạn quyền, dù script exit 1. Ghi rõ, dừng và rà nguồn Allow rộng; operator kiểm tra/xóa đúng key ngoài prefix nếu nó được tạo. Không mở thêm quyền để biến ca âm thành thành công.

403 chỉ xác nhận request bị từ chối dưới cấu hình hiện tại; cần rà policy để xác định nguồn Deny. Kết quả không tự chứng minh một statement IAM riêng lẻ là nguyên nhân.

Kết thúc với inventory hai key gốc của ngày 13 và key ngoài prefix nếu đã tạo ngoài dự kiến. Giữ `backups/` tách khỏi scratch cho ngày 14. Lifecycle không phải trần chi tiêu và không thay thao tác kiểm kê/dọn tài nguyên.

Nguồn: [AWS: lifecycle PUT thay cấu hình](https://docs.aws.amazon.com/AmazonS3/latest/API/API_PutBucketLifecycleConfiguration.html), [AWS: expiration và versioning](https://docs.aws.amazon.com/AmazonS3/latest/userguide/lifecycle-expire-general-considerations.html).

[AWS: chẩn đoán AccessDenied](https://docs.aws.amazon.com/AmazonS3/latest/userguide/troubleshoot-403-errors.html).
