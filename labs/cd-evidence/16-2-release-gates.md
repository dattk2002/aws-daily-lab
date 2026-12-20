# 16-2 — Cổng chuẩn bị và ranh giới chuyển release

Phiếu chưa cài helper, đổi symlink hoặc chạy cloud command. Dùng cho một EC2 lab, một PM2 daemon của labapp; không suy rộng sang ASG hay zero downtime.

```text
Instance / Region / agent version / Online observed at:
Node absolute path + version / npm / PM2 path + version / AWS CLI:
Wrapper path / direct exec Node verified:
HOME / PM2_HOME expected:
Current resolved path / candidate full SHA:
Root helper owner/mode / runtime directory owner/mode:
SSM network / S3 access / npm registry / RDS TLS prerequisites: not_run
Bootstrap path guards reviewed: not_run
Root lock before config write reviewed: not_run
Release install / pointer / PM2 / readiness observations: not_run
```

## Đọc trạng thái khi một bước hỏng

Các hàng là tình huống giả, không cố tình gây lỗi lên máy đang phục vụ.

| Lỗi hoặc trạng thái | Current code dự kiến | Việc cần xác minh |
| --- | --- | --- |
| Root lock đang được giữ | Helper thứ hai chưa sửa config | Đọc command đang chạy; không xóa lock file |
| GetParameter lỗi hoặc config rỗng/sai cú pháp | Chưa chuyển pointer, app.env cũ được giữ | Temp file được trap dọn; không in dòng secret gây lỗi |
| S3/checksum/npm ci lỗi | Pointer cũ còn giữ, config runtime có thể đã đổi | Stage chính xác, code cũ và config process đang dùng |
| Có directory SHA nhưng marker thiếu/khác | Dừng trước đổi pointer | Không coi thư mục tồn tại là release tốt |
| Pointer đã chuyển nhưng PM2/readiness lỗi | Có thể trỏ candidate chưa khỏe | Đọc current, PM2 đúng user, command; cân nhắc rollback |
| Helper exit 0 sau ready | Candidate qua phép kiểm local có giới hạn | Còn phải đối chiếu SHA, mapping và tuyến public |

Root parent phải chờ runuser hoàn tất để giữ khóa trước cả cấu hình. App lock vẫn giữ phần cài code; hướng dẫn SSM gọi entry point bằng root, không gọi nhánh app trực tiếp. HOME/PM2_HOME cố định tránh tạo daemon nhầm user/home. Khóa không tạo giao dịch nguyên tử bao gồm secrets, symlink, PM2 và DB.

`RELEASE_SHA` chỉ là marker; thư mục đã bị sửa vẫn có thể giữ marker đúng. Checksum cạnh archive chỉ giúp đối chiếu file, không thay quyền ghi S3, review source và hạn chế ai sửa app tree. Trước cleanup, phân loại từng `.stage-*` theo command đã kết thúc và đường dẫn cụ thể; giữ current và bản rollback đã biết, không xóa hàng loạt.

Nguồn: [AWS: trạng thái agent](https://docs.aws.amazon.com/systems-manager/latest/userguide/ssm-agent-status-and-restart.html), [AWS: Run Command status](https://docs.aws.amazon.com/systems-manager/latest/userguide/monitor-commands.html).
