# 07-4 — Phiếu phục hồi process và reboot

Đây là mẫu trống, không phải tuyên bố máy đã reboot. Chỉ thực hiện reboot sau khi tự xác nhận đúng EC2 lab và chấp nhận gián đoạn. Không cần gây reboot để giải phần chẩn đoán.

## Hai cột bằng chứng

| Bằng chứng | Trước reboot | Sau reboot |
| --- | --- | --- |
| Boot ID từ /proc/sys/kernel/random/boot_id | not_run | not_run |
| User chạy app và đường Node tuyệt đối đã kiểm tra | not_run | not_run |
| Startup unit enabled / active | not_run | not_run |
| PM2 app aws-daily-lab online trong user labapp | not_run | not_run |
| HTTP health / ready | not_run | not_run |
| GET lại mã đã lưu trước reboot | not_run | not_run |
| Có cần source env / resurrect thủ công? | not_run | not_run |

Chỉ ghi kết quả đã quan sát. Boot ID đổi phân biệt reboot với reconnect SSH; GET mã cũ kiểm tra persistence tốt hơn tạo một mã mới. Không ghi toàn bộ `pm2 jlist`, `pm2 env`, dump hoặc environment vì có thể chứa secrets. Dùng `ps` chỉ với cột user/pid/ppid/comm để nhận diện, không thu thập toàn command line tùy ý.

## Đối chiếu bốn tình huống giả

1. Unit enabled nhưng inactive, PM2 list rỗng sau reboot: chưa đạt. Kiểm tra startup unit, user/home và đường binary. Không kết luận chỉ do thiếu save khi chưa xem các lớp này.
2. Unit active, PM2 online, health 200 nhưng ready 503: process đã sống, phần DB chưa đạt. Kiểm tra cấu hình runtime và kết nối; restart service lặp lại chưa chứng minh nguyên nhân.
3. Chạy `sudo pm2 list` rỗng nhưng PM2 của labapp có app: đang xem hai môi trường PM2 khác nhau. Quay về user/home đúng, không tạo thêm process root.
4. Sau reboot phải chạy `pm2 resurrect` thủ công mới có 200: phục hồi thủ công được nhưng mục tiêu tự khởi động chưa đạt. Ghi rõ fail tại automatic recovery, sửa hook/list rồi kiểm chứng lần khác.

## Đổi env và Node path

Wrapper source app.env tại mỗi lần chạy rồi exec Node; chỉnh file không đổi environment của process đang sống. Sau thay cấu hình đã duyệt, restart đúng tên app và kiểm tra lại. Không cần dùng `--update-env` để đưa secret từ shell vào PM2; tránh kế thừa secret ngay từ phiên tạo daemon. Wrapper đọc file Bash đáng tin do admin quản lý, không source nội dung tải từ mạng.

Sau thay Node, kiểm tra cả Node path trong wrapper và PATH/binary của startup unit. Cài Node mới trong shell chưa sửa được service cũ. Chỉ save danh sách process mong muốn sau khi rà soát; save có thể ghi thêm process khác đang có trong cùng daemon.

Giữ mẫu riêng cho lần deploy tiếp; không coi PM2 là backup dữ liệu. Khi kết thúc, xóa đúng app và cập nhật saved list theo bài học; việc tắt startup không tự xóa EC2, EBS hoặc RDS.

Nguồn: [PM2 startup](https://pm2.keymetrics.io/docs/usage/startup/), [PM2 process management](https://pm2.keymetrics.io/docs/usage/process-management/).
