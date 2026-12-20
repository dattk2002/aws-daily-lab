# 16-4 — Từ artifact đến command và request người dùng

Phiếu chưa upload hoặc deploy. Chỉ ghi thành công khi có bằng chứng của chính run, attempt, SHA và instance. Workflow mẫu ở bài nằm trong Markdown, không phải workflow đã kích hoạt trong repository.

```text
Workflow / run ID / attempt / source SHA / checkout HEAD:
Clean working tree gate / tests: not_run
Archive + checksum names / target bucket + exact keys:
Archive upload: not_run
Checksum upload: not_run
Account / assumed role / Region / instance:
Document / version / step: AwsDailyLab-Release / 1 / installRelease
Send accepted time / CommandId:
Invocation Status / ResponseCode / observed time:
current/RELEASE_SHA / PM2 user + name observation:
Local ready / public health + ready: not_run
Public POST status + code / redirect status + Location: not_run
Release accepted by operator: not_run
```

## Ranh giới của mỗi kết quả

| Tình huống giả | Hành động tiếp theo |
| --- | --- |
| Archive upload pass, checksum upload fail | Ghi cặp artifact chưa đầy đủ; job phải dừng trước SendCommand |
| SendCommand nhận ID | Giữ ID và đọc đúng instance/step, chưa ghi app khỏe |
| SendCommand timeout, không có ID | Kết quả chưa rõ; operator đối chiếu lịch sử trước khi gửi lại |
| InvocationDoesNotExist ngay sau accepted | Chờ có giới hạn trên cùng ID; không tạo command mới |
| Đọc invocation bị AccessDenied | Dừng điều tra quyền; command có thể vẫn chạy |
| Invocation InProgress, ResponseCode -1 | Chưa có kết quả thực thi hoàn tất; đọc lại |
| Success + 0, public /ready 503 | Helper xong chưa đủ để chấp nhận release; kiểm tuyến và DB |
| Public ready 200 nhưng POST không đạt | Smoke chưa đạt; readiness không thay test hợp đồng |

POST URL mẫu `https://example.com` phải trả 201 với code đúng 8 ký tự `[A-Za-z0-9_-]`. Đọc response Location của GET `/r/:code` với redirect tắt: mong đợi 302 và URL đã chuẩn hóa `https://example.com/`. Theo redirect đến website ngoài không kiểm được status 302 ban đầu. Chỉ dùng URL và code synthetic không chứa thông tin cá nhân trong ledger công khai.

Ghi local và public smoke riêng; public request có thể đi tới target khác nếu tuyến lab không còn chỉ một instance. Đối chiếu target trước khi suy SHA phục vụ từ HTTP. Workflow xanh chỉ là helper thành công, không tự có public smoke trong mẫu hiện tại. Concurrency GitHub và lock trên EC2 xử lý hai phạm vi khác nhau; tránh gửi command operator khi deploy chưa rõ trạng thái.

Nguồn: [AWS: GetCommandInvocation](https://docs.aws.amazon.com/cli/latest/reference/ssm/get-command-invocation.html), [AWS: SendCommand](https://docs.aws.amazon.com/cli/latest/reference/ssm/send-command.html).
