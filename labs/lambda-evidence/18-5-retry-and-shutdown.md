# 18-5 — Timeline retry và xác minh dừng lịch

Đây là mẫu bằng chứng chưa thực hiện AWS. ID/timestamp bên dưới do người học điền sau phép thử được cho phép, không điền bằng dữ liệu giả rồi gọi là thực nghiệm.

## Hai lớp cần đối chiếu

| Cấu hình | Đọc từ | Điều khiển |
| --- | --- | --- |
| Target.RetryPolicy của lịch | Scheduler GetSchedule đúng group/name | Retry khi giao tới target thất bại |
| MaximumRetryAttempts / MaximumEventAgeInSeconds | Lambda GetFunctionEventInvokeConfig đúng function/qualifier | Xử lý event async sau khi Lambda nhận |

Đặt Scheduler retry=0 chưa tắt Lambda retry. Đặt Lambda retry=0 cũng không hứa exactly-once. Console Test đồng bộ không đi qua async queue; HTTP 200 của invoke đồng bộ còn cần kiểm tra FunctionError và response body.

## Ca quan sát synthetic để suy luận trước

| Quan sát | Cách diễn giải có giới hạn |
| --- | --- |
| Scheduler lỗi quyền, chưa có request ID | Rà delivery/trust/permission; không suy ra handler code sai |
| Async accepted 202 rồi ValueError | Delivery được nhận; logic validation đã lỗi sau đó |
| DISABLED rồi mới thấy log summary | Có thể event cũ hoặc log đến chậm; chưa chứng minh lịch phát mới |
| Metric group tăng trong lúc lịch lab tắt | Rà group/dimension và lịch khác; chưa quy cho lịch lab |
| Không có log sau một phút | Bằng chứng còn thiếu; việc chuyển log có thể chậm 5–10 phút |

## Timeline thực tế

```text
Scope / Region / function ARN + qualifier / schedule group + name:
Scheduler retry age/attempts readback UTC: not_run
Lambda async age=60 / attempts=0 readback UTC: not_run
Invocation mode (sync Test / async CLI / Scheduler):
Synthetic window label / known concurrent test sources:
Send time UTC / 202 accepted time (if async): not_run
Lambda request ID / execution time / observed log arrival time: not_run
Result summary or FunctionError / evidence location: not_run
Disable requested UTC / saved State readback UTC: not_run
Next scheduled occurrence / observation end UTC:
One full next period observed: not_run
Remaining uncertainty / pending_evidence / next_period_not_observed:
```

Không có định danh lần phát trong payload hiện tại: chỉ đối chiếu theo nguồn thử đã biết và thời gian, không khẳng định ghép chính xác mỗi Scheduler delivery với request ID. Scheduler metrics là best effort, không phải sổ cái cho từng event. Chỉ thử một event lỗi synthetic, không tạo vòng lặp gửi lỗi.

## Dọn theo tài nguyên đã xác định

Ghi trạng thái schedule sau disable; event đã nhận có thể còn xử lý. Lưu bằng chứng cần thiết, xóa đúng lịch daily và one-time thử nếu có; xác minh group không còn lịch rồi mới xóa group. Xóa đúng function, log group và hai role/policy chỉ khi không còn tài nguyên khác tham chiếu. Mỗi dòng cần thời điểm đọc lại, không chỉ thời điểm bấm Delete.

```text
Exact schedule(s) removed / group membership checked: not_run
Lab group removed: not_run
Function removed: not_run
Log group retention/deletion decision + readback: not_run
Role dependencies reviewed / exact policies and roles removed: not_run
Other retained resources / cost owner + review deadline:
```

Không suy ra hóa đơn bằng 0 từ việc xóa function; logs và tài nguyên của các ngày trước cần ledger riêng, billing còn có độ trễ.

Nguồn: [AWS: async error handling](https://docs.aws.amazon.com/lambda/latest/dg/invocation-async-error-handling.html), [AWS: Scheduler metrics](https://docs.aws.amazon.com/scheduler/latest/UserGuide/monitoring-cloudwatch.html), [AWS: CloudWatch log delivery](https://docs.aws.amazon.com/lambda/latest/dg/monitoring-cloudwatchlogs.html).
