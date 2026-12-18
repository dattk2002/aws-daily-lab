# 13-1 — Phiếu kiểm chứng ranh giới bucket

Mẫu chưa thực hiện, dành cho general purpose bucket riêng của lab. Không tự tạo hay sửa tài nguyên. Ghi account và tên bucket đầy đủ ở sổ riêng; khi chia sẻ dùng nhãn nhất quán và không kèm credentials.

## Readback trước kết luận

| Bằng chứng cần ghi cùng UTC/account/Region | Điều đang kiểm tra | Kết quả thực |
| --- | --- | --- |
| GetPublicAccessBlock: bốn cờ | Cấu hình chặn cấp quyền public ở bucket | not_run |
| GetBucketOwnershipControls | BucketOwnerEnforced, ACL bị vô hiệu | not_run |
| GetBucketEncryption | Cấu hình mã hóa mặc định đang dùng | not_run |
| GetBucketVersioning | Chưa bật / Enabled / Suspended | not_run |
| Bucket policy nếu đã có | Quyền được cấp hoặc bị chặn bởi policy | not_run |

Quyền đọc cấu hình và quyền đọc/ghi object là các phép kiểm tra riêng. Nếu readback bị từ chối, ghi tên thao tác và lỗi; không điền false hay “không có cấu hình” thay cho output chưa đọc được. Sau kết quả create không rõ, xác minh chủ sở hữu và Region trước khi thử lại.

## Bốn tình huống giả

1. Bốn cờ true, operator đọc được object bằng IAM: không mâu thuẫn. Block Public Access không cấm mọi principal đã được cấp quyền.
2. Encryption có cấu hình, chưa kiểm tra authorization: chỉ có bằng chứng về encryption; chưa kết luận principal nào đọc được.
3. Ownership là BucketOwnerEnforced, client gửi ACL public-read bị lỗi: sửa client bỏ ACL, không bật lại ACL để vượt qua bài.
4. Console cho thấy bucket private, CLI từ profile khác bị AccessDenied: kiểm tra identity và action bị từ chối. Không kết luận bucket thiếu hay hỏng từ một lỗi quyền.

Ghi quyết định giữ bucket cho 13-2 đến 13-5 cùng ngày xem lại. Nếu chưa có object thì đây vẫn chỉ là kiểm tra cấu hình. Không ghi “mọi đường truy cập đã được thử”. Bucket policy, identity policy và cấu hình account có thể cùng ảnh hưởng kết quả; giữ giới hạn bằng chứng rõ ràng.

Nguồn: [AWS: Block Public Access](https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html), [AWS: Object Ownership](https://docs.aws.amazon.com/AmazonS3/latest/userguide/ensure-object-ownership.html).

[AWS CLI: trạng thái versioning](https://docs.aws.amazon.com/cli/latest/reference/s3api/get-bucket-versioning.html).
