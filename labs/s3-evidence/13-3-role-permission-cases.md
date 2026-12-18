# 13-3 — Phiếu tách identity và quyền API

Bài suy luận, không phải kết quả IAM đang chạy. Giả định policy duy nhất cấp S3 là Allow GetObject/PutObject trên `arn:aws:s3:::TEN-BUCKET-LAB/scratch/*`, không có Allow rộng hơn hay Deny khác. Các thao tác thật chỉ chạy sau khi kiểm tra quyền và phạm vi lab.

## Dự đoán dưới giả định trên

| Request | Dự đoán | Vì sao | Quan sát thực |
| --- | --- | --- | --- |
| PutObject scratch/check.txt | allow | Action và object ARN khớp | not_run |
| GetObject scratch/check.txt đã có | allow | Action và object ARN khớp | not_run |
| PutObject outside-role/check.json | deny | Không có Allow cho object ARN này | not_run |
| DeleteObject scratch/check.txt | deny | Chưa cấp DeleteObject | not_run |
| ListObjectsV2 prefix scratch/ | deny | Cần ListBucket trên bucket ARN, không phải object ARN | not_run |

Nếu công cụ thật cần liệt kê, statement tùy chọn dưới đây dùng ARN bucket và điều kiện prefix riêng. Đây là đề xuất để quản trị viên rà soát, không tự áp dụng; script SDK của bài 13-4 không cần ListBucket:

```json
{
  "Effect": "Allow",
  "Action": "s3:ListBucket",
  "Resource": "arn:aws:s3:::TEN-BUCKET-LAB",
  "Condition": {
    "StringLike": { "s3:prefix": ["scratch/*"] }
  }
}
```

Với statement này, caller cần truyền prefix khớp như `scratch/`; request liệt kê không có prefix chưa được statement này cấp quyền. Một Allow khác có thể thay đổi kết quả. Không ghép điều kiện prefix bucket vào statement Get/Put rồi coi đó là cách giới hạn object.

## Ba lớp phải phân biệt

- Trust: service EC2 có được nhận role không?
- Instance profile: đúng role có gắn với đúng instance không?
- Permission: sau khi nhận role, action/resource nào được phép?

Trong sổ riêng ghi user/service chạy SDK, các nguồn cấu hình đang hiện diện theo tên và ARN identity đã đối chiếu. CLI ở shell admin không đại diện cho môi trường service. Không đọc metadata credentials ra terminal để chụp ảnh; không đưa access key vào source.

Hai ca đối chiếu: role có S3 policy nhưng chưa gắn profile không tự xuất hiện trong app; đúng profile nhưng provider ưu tiên khác đang được chọn cũng chưa chứng minh app dùng role đó. Nếu thêm quyền vào role đang dùng chung nhiều máy, phạm vi ảnh hưởng không chỉ một instance: kiểm kê trước và giữ quyền SSM/CloudWatch hiện có.

Nguồn: [AWS: EC2 roles và instance profiles](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/iam-roles-for-amazon-ec2.html), [AWS SDK: provider chain](https://docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/setting-credentials-node.html), [AWS: S3 prefix conditions](https://docs.aws.amazon.com/AmazonS3/latest/userguide/amazon-s3-policy-keys.html).
