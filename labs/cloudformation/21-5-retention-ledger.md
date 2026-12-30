# Retention ledger — bài 21-5

Mẫu trống; không ghi nhận đã xóa hoặc đã chạy AWS.

| Sự kiện | Policy của template ngày 21 | Kết quả dự kiến cần kiểm tra | Chủ sở hữu tiếp theo |
| --- | --- | --- | --- |
| Xóa stack | DeletionPolicy=Retain | Bucket được giữ, rời quản lý stack; dữ liệu vẫn có thể tính phí | Người học chỉ định, hiện chưa ghi |
| Update loại resource khỏi template | DeletionPolicy=Retain | Bucket cũ được giữ; revision mới không còn quản lý resource này | Chưa ghi |
| Update replacement | UpdateReplacePolicy=Retain | Resource cũ được giữ sau replacement; resource mới có physical ID riêng | Chưa ghi cho từng physical ID |
| Muốn xóa bucket được giữ lại | Stack cũ không còn quản lý nó | Kiểm tra đúng bucket/account/Region, dependencies và mọi version trước khi xóa có chủ đích | Chưa phê duyệt xóa dữ liệu |

## Bản ghi riêng cho từng tài nguyên thực tế

- Account/Region/stack ID ban đầu và template revision: chưa xác minh.
- Logical ID/physical bucket name/ARN: chưa xác minh.
- Trạng thái stack: chưa quan sát.
- Trạng thái bucket, thời gian kiểm tra và công cụ: chưa quan sát.
- Objects/current versions/noncurrent versions/delete markers/incomplete multipart uploads: chưa kiểm kê.
- Owner, lý do giữ, thời hạn xem lại và dependencies: chưa xác định.
- Hành động xóa hoặc nhận quản lý lại bằng import: chưa quyết định.
- Kiểm tra hóa đơn sau độ trễ và khoảng usage: chưa kiểm tra.

Không biến "DELETE_COMPLETE" thành "mọi dữ liệu đã xóa". Retain bảo toàn resource, không tạo thêm bản sao dự phòng; UpdateReplacePolicy không tự chuyển object sang bucket mới. S3 versioning làm cho delete marker khác với xóa toàn bộ version. Không dùng bucket khác để thử xóa, không chạy lệnh account-wide hoặc tự động empty bucket.
