# 04-5: Sáu hồ sơ chẩn đoán giả định

Không có sự cố AWS nào đã được tạo hoặc kiểm tra trong file này. Các quan sát bên dưới là dữ liệu bài tập; ghi kết quả thực tế riêng là “chưa chạy”. Không thực hiện thay đổi cloud để làm giống hồ sơ.

## F1 — Chưa phân giải được tên

- Quan sát giả định: client báo không phân giải được hostname; chưa có HTTP status.
- Hướng ưu tiên: kiểm tra hostname, resolver và bản ghi DNS phù hợp.
- Chưa biết: endpoint, TCP, SG và app có hoạt động không.
- Bằng chứng tiếp: kết quả phân giải đúng hostname từ đúng môi trường client.
- Đối chiếu: chưa có căn cứ đổi SG hoặc reset database.

## F2 — TCP timeout ở cửa vào

- Quan sát giả định: hostname phân giải được, TCP tới port listener timeout, chưa có HTTP response.
- Hướng ưu tiên: endpoint/IP, listener, route, SG, NACL và đường mạng client.
- Chưa biết: lớp nào gây timeout; không mặc định đó là SG hoặc password sai.
- Bằng chứng tiếp: cấu hình hiệu lực của đúng subnet/interface và phép kiểm tra đúng port từ cùng nguồn.
- Đối chiếu: kết nối từ một nguồn khác thành công chưa chứng minh nguồn ban đầu được allow.

## F3 — Nginx 502, loopback không nhận kết nối

- Quan sát giả định: Nginx trả 502; kiểm tra trên cùng host đến 127.0.0.1:3000 bị connection refused.
- Hướng ưu tiên: process Node, địa chỉ/port listen và upstream Nginx.
- Chưa biết: vì sao process không listen; chưa có căn cứ kết luận RDS hỏng.
- Bằng chứng tiếp: trạng thái process, cấu hình listen/upstream và log khởi động đã che dữ liệu nhạy cảm.
- Đối chiếu: mở inbound3000 cho Internet không làm một process đã dừng tự chạy lại.

## F4 — Liveness được, readiness lỗi

- Quan sát giả định: cùng app trả health200 và ready503; log an toàn có operation=readiness.
- Hướng ưu tiên: kết nối/truy vấn DB của tiến trình, endpoint/port, TLS, credentials và trạng thái DB.
- Chưa biết: timeout, xác thực hay TLS; tên operation chưa chứa nguyên nhân gốc.
- Bằng chứng tiếp: kiểm tra từng lớp từ đúng host app với cấu hình dự định, giữ chi tiết nhạy cảm riêng.
- Đối chiếu: không đổi DB sang public hoặc tắt kiểm chứng TLS để thử.

## F5 — Readiness được, ghi link lỗi

- Quan sát giả định: ready200 nhưng POST hợp lệ503; log có operation=create_link.
- Hướng ưu tiên: schema, quyền ghi và thao tác INSERT trong đúng DB; readiness demo chỉ SELECT1.
- Chưa biết: bảng thiếu, quyền thiếu hay lỗi ghi khác.
- Bằng chứng tiếp: đối chiếu DB/schema của app, mô tả bảng và quyền phù hợp mà không sửa dữ liệu ngẫu nhiên.
- Đối chiếu: nếu phát hiện public.links thiếu trong đúng DB, có căn cứ cho nhánh schema; nếu bảng đầy đủ, tiếp tục điều tra, không giữ giả thuyết bằng mọi giá.

## F6 — Cùng 503, nguồn tạo response khác nhau

Hai bản log rút gọn giả định, mỗi bản thuộc một request riêng:

| Bản | elb_status_code | target_status_code | Bằng chứng tiếp |
| --- | --- | --- | --- |
| A | 503 | - | Đối chiếu listener/rule, target group và target đăng ký; không có status target được ghi nhận |
| B | 503 | 503 | Đã có status target; nối đúng target/access log và log ứng dụng để tìm thao tác lỗi |

Không đủ dữ liệu để kết luận DB hỏng cho cả A hoặc B. “ALB 503” không đồng nghĩa “mọi target unhealthy”; không thay thế việc xem trạng thái target thực tế.

## Phiếu kết quả riêng

Với từng hồ sơ ghi: quan sát / giả thuyết ưu tiên / bằng chứng tiếp / điều kiện bác bỏ / nguyên nhân đã chứng minh. Trường cuối mặc định **chưa xác minh**, kể cả khi bạn đoán đúng hướng ưu tiên.

Nguồn đối chiếu 02/12/2026: [ALB troubleshooting](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-troubleshooting.html), [ALB access logs](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-access-logs.html). Giới hạn readiness lấy từ `labs/url-shortener/repository.mjs` của repo.
