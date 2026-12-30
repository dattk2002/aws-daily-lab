# Bản đồ reference — bài 21-2

Dữ liệu suy luận local, không phải output AWS. Template: `21-1-private-bucket.json`.

| Biểu thức | Kết quả phải giải thích | Khi nào biết giá trị thật? |
| --- | --- | --- |
| `Ref: Environment` | Chuỗi parameter `dev` hoặc `test` dùng làm tag | Khi xác định input/default của stack operation |
| `Ref: EvidenceBucket` | Tên vật lý S3 bucket, không phải logical ID hay ARN | Sau khi CloudFormation cấp tên và tạo bucket |
| `Fn::GetAtt: [EvidenceBucket, Arn]` | ARN bucket | Khi resource được tạo và attribute được giải quyết |

## Ba input độc lập

1. Không truyền Environment: tag dự kiến `dev`.
2. Truyền Environment=`test`: tag dự kiến `test`; logical ID vẫn `EvidenceBucket`.
3. Truyền Environment=`production`: không thỏa AllowedValues; sửa input, không nới quyền IAM để chữa lỗi này.

Không tự điền tên bucket đã deploy khi mới đọc file. Hai stack dùng cùng template có thể nhận tên vật lý khác nhau. Chưa có stack không có nghĩa `Ref` trả literal `EvidenceBucket`.

## Ranh giới thông tin

Parameter này không phải secret. Không thêm mật khẩu DB vào Outputs hoặc Metadata; NoEcho không che mọi vị trí. Template không cấp quyền đọc object cho app, không tạo role, không di chuyển dữ liệu của bucket cũ vào bucket mới.

Trạng thái thực thi AWS của worksheet: **chưa chạy**. Nếu tự chạy, lưu account/Region, stack ID, parameter và output tại nơi riêng; không đưa thông tin xác thực vào repository.
