# 13-4 — Đọc kết quả SDK theo từng stage

Phiếu không gọi S3 và chưa có kết quả cloud. Dùng với snippet `upload.mjs` trong bài học; không cần cài SDK vào package của website hay API demo.

## Bản ghi mỗi lần chạy

```text
UTC / môi trường local hoặc EC2:
Node / phiên bản SDK từ lockfile riêng:
Bucket / Region / key (bản riêng):
Nguồn credentials dự định và identity đã đối chiếu:
Exit: not_run
Stage lỗi nếu có: not_run
Error name / HTTP status / request ID nếu có:
PUT đã xác nhận thành công, thất bại hay chưa rõ:
GET/body/compare đã xác minh đến đâu:
Object cần giữ hoặc operator cần kiểm tra:
```

`stage` chỉ ra bước đang thực hiện khi có lỗi; không phải mọi stage đều gửi request. `read_body` tiêu thụ stream GET, `compare` so sánh nội dung. Chỉ `verified: true` với exit 0 chứng minh chuỗi PUT → GET → bytes khớp đã hoàn tất trong lần đó.

## Sáu kết quả giả

| Quan sát | Kết luận hợp lý |
| --- | --- |
| node --check exit 0 | Cú pháp hợp lệ; chưa kiểm tra package/provider/network/S3 |
| CredentialsProviderError ở put | Chưa lấy được credentials để ký request; chưa chứng minh prefix bị IAM chặn |
| AccessDenied, HTTP 403 ở put | PUT bị từ chối; cần đúng identity/key và đối chứng để đánh giá phạm vi quyền |
| Timeout ở put | Có thể chưa biết S3 đã nhận/ghi hay chưa; inspect đúng key trước lần chạy mới |
| AccessDenied ở get sau PUT thành công | Đã có bước ghi thành công; phép round trip chưa đạt và object có thể cần dọn |
| Lỗi read_body hoặc compare | Chưa xác minh được nội dung tải về; không kết luận PUT chưa xảy ra |

Nếu lỗi thiếu metadata HTTP/request ID, giữ trường đó là chưa có. Không bịa 403 từ một lỗi provider hoặc mạng. Metadata request ID có ích để đối chiếu, nhưng không dump nguyên signed request, credentials, body nhạy cảm hay toàn error object.

Script dùng key cố định và mẫu JSON công khai. Chạy lại không phải phép rollback: trong bucket chưa versioning nó có thể thay current bytes, còn bucket versioned có thể tạo version mới. Kiểm tra versioning trước thử lặp; không thêm vòng retry vô hạn quanh SDK để làm mất dấu request. Bản ghi local thành công không được ghi thành kết quả instance role EC2.

Khi kết thúc, giữ object cho bài 13-5 hoặc nhờ operator xóa đúng key theo inventory. Runtime role không cần được cấp DeleteObject chỉ để làm sạch phiếu.

Nguồn: [AWS SDK: ví dụ S3](https://docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/javascript_s3_code_examples.html), [AWS SDK: credentials Node.js](https://docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/setting-credentials-node.html).
