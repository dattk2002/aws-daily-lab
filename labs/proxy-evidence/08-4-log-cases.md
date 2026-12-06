# 08-4 — Đối chiếu access và error log

Các dòng sau là dữ liệu giả, không phải log lấy từ EC2. Format `lab_timing` được định nghĩa ở http context và được chọn bằng access_log trong server của lab. Điền nguồn response và kiểm tra tiếp theo.

```text
2026-12-06T14:00:00+00:00 GET /ready 503 upstream=503 total=0.006 upstream_time=0.006
2026-12-06T14:00:01+00:00 GET /health 502 upstream=502 total=0.001 upstream_time=0.000
2026-12-06T14:00:02+00:00 GET /r/missing1 404 upstream=404 total=0.003 upstream_time=0.003
2026-12-06T14:00:03+00:00 POST /shorten 413 upstream=- total=0.001 upstream_time=-
```

Giả định error log cùng thời điểm hàng hai có `connect() failed (111: Connection refused)` tới upstream, hàng bốn có `client intended to send too large body`. Không giả định các mã lỗi hệ điều hành giống nhau trên mọi nền tảng.

## Đối chiếu

1. 503 có thể do app trả sau lỗi DB; kiểm tra direct ready/health và event readiness của app. Không bắt buộc có Nginx error line cho response upstream hợp lệ.
2. Connection refused cùng 502 chỉ ra thất bại kết nối. `upstream=502` không có nghĩa Node đã trả một HTTP response 502. Kiểm tra listener tại upstream cấu hình, không mở RDS public.
3. Mã missing1 hợp lệ 8 ký tự và giả định chưa tồn tại: app trả 404 bình thường. Error log trống phù hợp nhưng không phải bằng chứng mọi thành phần khỏe.
4. Trong ca đã cho, body bị Nginx chặn trước khi tới upstream. Demo cũng có giới hạn body riêng nên chỉ status 413 mà thiếu bằng chứng khác chưa xác định được lớp chặn.

## Ghi và đối chiếu an toàn

`$uri` không chứa query, nên sau đổi format không tìm thấy `?trace=day08-check` trong dòng mới là đúng. Query vẫn có thể còn trong log cũ hoặc error log. URI và redirect code cũng có thể nhạy cảm; không chỉ xóa query rồi đăng cả file.

`request_time` và `upstream_response_time` không có cùng phạm vi đo. Dữ liệu có retry có thể có nhiều status/time; không trừ hai số rồi tuyên bố đó là network latency. Ghi UTC, method, path vô hại, final status, upstream status/time, error liên quan và event app nếu có. Mọi ô quan sát thực bắt đầu `not_run`; giữ mẫu giả tách khỏi kết quả thật.

Không truncate log trong lúc điều tra. Kiểm tra rotation bao phủ đúng file log riêng của lab và xử lý tài nguyên cloud theo bài nếu ngừng học.

Nguồn: [Nginx logging](https://nginx.org/en/docs/http/ngx_http_log_module.html), [upstream variables](https://nginx.org/en/docs/http/ngx_http_upstream_module.html#variables), [error log](https://nginx.org/en/docs/ngx_core_module.html#error_log).
