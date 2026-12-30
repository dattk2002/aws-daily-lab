# CloudFormation — ngày 21

Đọc [bài 21-1](../../content/day-21/1.md) trước. Bài local chỉ cần Node.js đã dùng cho website, không cần AWS credentials. Không có script tự provisioning hoặc tự xóa tài nguyên.

| Bài | Artifact | Cách dùng |
| --- | --- | --- |
| 21-1 | [21-1-private-bucket.json](21-1-private-bucket.json) | Template gốc với một S3 bucket private, versioning và hai policy Retain; parse local theo bài |
| 21-2 | [21-2-reference-map.md](21-2-reference-map.md) | Dự đoán inputs và return values trước khi đọc output thật |
| 21-3 | [21-3-change-review.md](21-3-change-review.md) | Phân loại năm đề xuất và quyết định trước execute |
| 21-4 | [21-4-drift-cases.json](21-4-drift-cases.json) | Sáu ca giả lập để phân biệt phạm vi và trạng thái drift |
| 21-5 | [21-5-retention-ledger.md](21-5-retention-ledger.md) | Tách trạng thái stack, bucket và quyết định giữ/xóa dữ liệu |

Nhánh AWS trong bài là tùy chọn do người học chủ động chạy với profile lab và Region nhất quán. Template không tạo role/IAM policy, không deploy URL shortener và không nhận quản lý tài nguyên cũ. Chủ tài khoản chuẩn bị quyền cần thiết có phạm vi; không dùng quyền admin để bỏ qua lỗi.

Nếu tạo cloud: S3 request, storage và versions có thể tính phí. Bucket được Retain sau khi xóa stack, cần owner và quyết định dọn riêng theo bài 21-5. Không upload dữ liệu thật cho bài nhập môn. Không có AWS operation nào được thực hiện chỉ vì đọc, build hoặc kiểm tra repository.
