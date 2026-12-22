# 18-2 — Ai cần quyền ở chặng nào?

Phiếu chưa tạo/sửa IAM. `REGION` và `ACCOUNT_ID` là placeholder phải thay trong bản riêng trước khi dùng. Không ghi credentials hoặc thông tin khôi phục vào phiếu.

## Trust mẫu cho Scheduler role

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": {"Service": "scheduler.amazonaws.com"},
    "Action": "sts:AssumeRole",
    "Condition": {
      "StringEquals": {
        "aws:SourceAccount": "ACCOUNT_ID",
        "aws:SourceArn": "arn:aws:scheduler:REGION:ACCOUNT_ID:schedule-group/aws-daily-lab"
      }
    }
  }]
}
```

Policy quyền riêng của role này chỉ cho `lambda:InvokeFunction` lên function `aws-daily-lab-summary` đúng account/Region. Trust trên giới hạn cả group, không chỉ lịch daily; kiểm soát cả người được tạo/sửa lịch trong group. Không đổi SourceArn thành ARN `schedule/...`.

## Sáu ca chẩn đoán synthetic

| Hiện tượng | Chủ thể/chặng cần rà trước | Điều không sửa được bằng cấp quyền sai role |
| --- | --- | --- |
| Tạo function bị PassRole denied | Người triển khai pass Lambda role cho Lambda | Thêm IAM admin vào Lambda role |
| Tạo schedule bị PassRole denied | Người triển khai pass Scheduler role cho Scheduler | Thêm quyền ghi log vào Scheduler role |
| Lịch ở default, trust chỉ group lab | Schedule group và trust Scheduler | Cấp s3:* cho Lambda |
| Trust đúng, target function khác ARN cho phép | Target và permission của Scheduler role | Cấp quyền invoke cho Lambda role |
| Test trả đúng, log group/stream không xuất hiện | Logging config, group có sẵn, Lambda role | Cấp lambda:* cho Scheduler |
| Target dùng alias, permission chỉ function không qualifier | So khớp ARN target và permission | Bỏ mọi điều kiện trust |

Kiểm tra thêm SCP, permission boundary và explicit deny nếu policy nhìn đúng mà API vẫn bị từ chối. Đừng khẳng định một nguyên nhân duy nhất từ thông báo tóm tắt.

## Bằng chứng để trống

```text
Account/Region verified privately / caller role:
Lambda trust principal / attached + inline policy review: not_run
Log group exact name / retention=1 day / configured function destination: not_run
Scheduler group / trust conditions / invoke resource review: not_run
Caller PassRole role resources + PassedToService conditions reviewed: not_run
Runtime happy invoke + log evidence (lesson 18-3): not_run
Scheduler delivery + handler evidence (lesson 18-4): not_run
```

Giữ role/log group chỉ khi tiếp tục bài sau. Nếu dừng, rà tài nguyên tham chiếu rồi dọn đúng policy/role/group của lab; không xóa role dùng chung.

Nguồn: [AWS: scope trust bằng schedule group](https://docs.aws.amazon.com/scheduler/latest/UserGuide/cross-service-confused-deputy-prevention.html), [AWS: iam:PassRole](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_passrole.html).
