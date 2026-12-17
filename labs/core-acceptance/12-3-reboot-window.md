# 12-3 — Phiếu reboot và cửa sổ quan sát

Mẫu này bổ sung phép đo qua public origin cho phiếu PM2 ngày 7. Không chứa kết quả reboot thật. Trước thao tác, xác nhận chỉ đúng instance lab sẽ gián đoạn, DB fault trước đó đã phục hồi và không có cập nhật hệ điều hành đang cài.

## Giữ nguyên phép thử dữ liệu

Ghi riêng code và Location thành công từ 12-1, UTC kiểm tra cuối trước reboot và phiên bản source/runtime. Sau reboot phải GET lại chính code đó qua cùng origin trước khi tạo mã mới. Ready 200 chỉ chứng minh SELECT 1; POST mới thành công không thay thế được việc đọc dữ liệu cũ.

| Quan sát | Trước reboot | Sau reconnect, trước can thiệp |
| --- | --- | --- |
| Boot ID và UTC lấy mẫu | not_run | not_run |
| Nginx active / startup enabled | not_run | not_run |
| PM2 unit active / app online đúng user | not_run | not_run |
| Local Node ready / Nginx ready | not_run | not_run |
| Public ready / target state | not_run | not_run |
| GET code cũ: status và Location | not_run | not_run |
| Có restart/resurrect/source env thủ công không? | not_run | not_run |

Boot ID đọc từ `/proc/sys/kernel/random/boot_id`; một reconnect SSH có thể vẫn ở boot cũ. `running` và EC2 status checks không mô tả đầy đủ startup của app. Không chụp `pm2 env`, dump hay toàn command line có secrets.

## Sổ lấy mẫu hữu hạn

Từ laptop có thể lấy tối đa 24 GET readiness, nghỉ 5 giây sau mỗi request, timeout 3 giây. Bắt đầu lấy mẫu trước reboot trong terminal khác; nếu hết số mẫu thì kết thúc phép đo và ghi phần chưa quan sát. Mỗi dòng cần:

```text
sample_number, started_at_utc, ended_at_utc, curl_exit, http_status
```

Đừng dùng POST lặp để đo availability. Thời gian giữa các mẫu bao gồm thời gian chờ response và khoảng nghỉ. Ghi đồng hồ/tần suất thực thay vì tuyên bố độ chính xác theo cấu hình sleep.

## Ví dụ suy luận, không phải kết quả thực

Một chuỗi giả có readiness tốt ở giây 0, lỗi ở giây 7 và 14, rồi tốt ở giây 21. Khoảng 0–21 giây bao quanh các lỗi đã quan sát; không đủ nói downtime chính xác là 14 hay 21 giây. Thời điểm lỗi bắt đầu/kết thúc có thể nằm giữa các mẫu, và có thể có nhiều lần gián đoạn. Không thấy lỗi trong chuỗi thưa cũng không chứng minh zero downtime.

Nếu sau boot phải `pm2 resurrect` mới lên, tách kết quả: phục hồi thủ công thành công, tự khởi động chưa đạt. Sửa hook/user/runtime và thử lần khác để xác minh mục tiêu đó. Một reboot EC2 không kiểm thử RDS restore, mất AZ hay thay instance.

Nguồn: [AWS: reboot EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-reboot.html), [PM2: startup](https://pm2.keymetrics.io/docs/usage/startup/).
