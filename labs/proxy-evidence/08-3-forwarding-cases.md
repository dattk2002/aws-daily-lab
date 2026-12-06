# 08-3 — URI, header và timeout

Dự đoán trước khi đọc đáp án. Bảng URI giả định prefix location thông thường, không regex, rewrite hoặc biến trong proxy_pass. Đây là bài đọc cấu hình, không yêu cầu sửa route đang chạy.

| Location / proxy_pass | Request | URI upstream mong đợi |
| --- | --- | --- |
| /api/ ; http://127.0.0.1:3000 | /api/health?x=1 | /api/health?x=1 |
| /api/ ; http://127.0.0.1:3000/ | /api/health?x=1 | /health?x=1 |
| / ; http://127.0.0.1:3000 | /r/abc_123- | /r/abc_123- |

Hai hàng đầu khác nhau ở phần URI `/` của proxy_pass: có URI thì prefix khớp được thay bằng URI cấu hình. Mẫu repository dùng hàng thứ ba, giữ route của demo.

## Header giả trên tuyến direct client → Nginx

Client peer là `198.51.100.10`, gửi `X-Forwarded-For: 203.0.113.77` và `X-Forwarded-Proto: https` qua HTTP. Giả định chưa bật Real IP module để đổi remote_addr.

- Với `$proxy_add_x_forwarded_for`, upstream nhận chuỗi `203.0.113.77, 198.51.100.10`: giá trị do client cung cấp vẫn ở đầu, không phải chứng minh IP thật.
- Với `proxy_set_header X-Forwarded-Proto $scheme`, giá trị upstream là `http`, phản ánh kết nối tới Nginx ở giai đoạn này.
- Với `X-Real-IP $remote_addr`, upstream nhận peer `198.51.100.10`, không phải một danh tính được đăng nhập.
- Host như `lab.invalid:8080` có thể mất port khi chuyển bằng `$host`; demo vẫn dựng shortUrl từ PUBLIC_BASE_URL, không từ header này.

Không thêm endpoint echo header công khai để lấy bằng chứng. Đối chiếu cấu hình hoặc dùng fixture cục bộ riêng chỉ với dữ liệu giả nếu cần quan sát. POST/GET thành công của demo không tự xác minh mọi header đã đến app.

## Timeout giả

Với read timeout 15s, upstream gửi một phần response mỗi 10s có thể giữ luồng lâu hơn 15s tổng cộng. Khoảng im lặng 16s có thể kích hoạt read timeout; kết quả client còn tùy response đã bắt đầu hay chưa. Connect 5s áp dụng bước kết nối, send 15s áp dụng khoảng giữa các lần ghi tới upstream, không phải deadline chung của mọi giai đoạn.

Ghi dự đoán và giới hạn, không điền thời gian đo khi chưa thử. Không tăng timeout để che lỗi TLS/database. Bài không tạo cloud resource; giữ cấu hình đã kiểm tra, không lưu header debug nhạy cảm.

Nguồn: [Nginx proxy directives và variables](https://nginx.org/en/docs/http/ngx_http_proxy_module.html), [request variables](https://nginx.org/en/docs/http/ngx_http_core_module.html#variables).
