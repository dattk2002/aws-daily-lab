# 18-4 — Từ cấu hình lịch tới cửa sổ quan sát

Phiếu chưa tạo hay bật lịch. Chỉ dùng dữ liệu mẫu; giữ readback đầy đủ ở nơi riêng nếu payload có thông tin không công khai.

## Bài tính giấy

| Cấu hình giả | Diễn giải mong đợi |
| --- | --- |
| cron(0 20 * * ? *), Asia/Ho_Chi_Minh | Mỗi ngày lúc 20:00 Việt Nam |
| cron(0 13 * * ? *), UTC | Cùng giờ tường tại Việt Nam như dòng trên |
| cron(0 13 * * ? *), Asia/Ho_Chi_Minh | 13:00 Việt Nam, sớm hơn mục tiêu bảy giờ |
| at(2026-12-23T20:00:00), Asia/Ho_Chi_Minh | Một lần, tương ứng 2026-12-23T13:00:00Z |

Ngày ví dụ không phải lịch phải tạo. Chọn một thời điểm tương lai trong buổi thực hành nếu thực sự thử. Flexible window OFF vẫn có độ chính xác 60 giây cho lần gọi target, không chứng minh thời điểm handler hoàn tất. StartDate/EndDate không giới hạn one-time schedule; dùng đúng expression và timezone.

## Cấu hình phải đọc lại trước khi bật

```text
Caller identity / Region / account verified privately: not_run
Name=aws-daily-lab-summary-daily / GroupName=aws-daily-lab:
State saved and read back as DISABLED: not_run
ScheduleExpression / ScheduleExpressionTimezone:
FlexibleTimeWindow / StartDate / EndDate (or absent):
Target.Arn / Target.RoleArn / trust group matched: not_run
Target.Input parsed object window + records reviewed: not_run
Target.RetryPolicy age=60 / attempts=0: not_run
Target.DeadLetterConfig absent or exact reviewed queue:
Description / KmsKeyArn / ActionAfterCompletion (or absent):
Observation time in selected timezone / matching UTC:
Planned disable time / owner:
```

Đối chiếu từng trường sau Save bằng GetSchedule. Input cấu hình là chuỗi chứa JSON; object giải mã phải có `window` và `records` ở cấp đầu, không đặt trong `body`. Function và role không alias phải khớp thiết kế bài 18-2–3.

## Khi sửa và khi kết thúc

UpdateSchedule thay cấu hình; trường tùy chọn bị bỏ sót có thể trở về mặc định. Không sửa State bằng một request chỉ có tên và State; không gửi toàn bộ GetSchedule output vì có trường chỉ đọc. Rà diff có cả target/retry/DLQ/timezone/dates/KMS/description/ActionAfterCompletion trước khi ghi, rồi đọc lại sau đó. Nếu write timeout, inspect trước khi quyết định gửi lại.

Nếu chọn one-time tự xóa, lưu cấu hình trước; lịch biến mất chưa chứng minh handler thành công. Nếu còn object, disable/readback hoặc xóa đúng tên/group. Sau đó kiểm tra logs/async event riêng ở bài 18-5. Không giữ recurring schedule bật qua đêm chỉ để thu bằng chứng.

Nguồn: [AWS: schedule types](https://docs.aws.amazon.com/scheduler/latest/UserGuide/schedule-types.html), [AWS CLI: UpdateSchedule](https://docs.aws.amazon.com/cli/latest/reference/scheduler/update-schedule.html).
