# 09-3 — Ma trận readiness và giới hạn health check

Tách dự đoán khỏi số liệu đã đo. Chỉ thử lỗi bằng process local ở 09-3; các hàng còn lại là bài đọc mã, không yêu cầu làm hỏng cloud DB hoặc xóa schema.

| Trạng thái | GET /health | GET /ready | POST /shorten hợp lệ | Giới hạn |
| --- | --- | --- | --- | --- |
| Node đã dừng | Không có HTTP từ app | Không có HTTP từ app | Không có HTTP từ app | Proxy phía trước có thể tự tạo 502; không gán cho app |
| Node sống, DB và schema tốt | 200 | 200 | 201 | Một request thành công chưa chứng minh toàn bộ hệ thống chịu lỗi |
| Node sống, DB không kết nối được | 200 | 503 khi app trả được trong deadline | 503 khi app trả được trong deadline | Client có deadline ngắn hơn có thể timeout trước |
| Node sống, SELECT 1 được, thiếu links | 200 | 200 | 503 | ping không xác minh bảng hoặc quyền INSERT/SELECT trên bảng |
| Mọi target đều unhealthy | Tùy target nhận request | Tùy lỗi dependency | Tùy lỗi dependency | ALB có thể fail-open; unhealthy không phải hàng rào truy cập |

## Đọc phép đo đúng

Ghi thời điểm, URL local, HTTP code, curl exit và tổng thời gian. `http=503, curl_exit=0` nghĩa curl nhận HTTP lỗi nhưng truyền tải hoàn tất vì không dùng --fail. `http=000, curl_exit=28` nghĩa chưa nhận được HTTP status trong deadline. Với port không có listener, curl thường exit 7 nhanh hơn timeout. Không gộp ba trường hợp này thành “503”.

Lệnh khởi động dùng DATABASE_URL giả cùng PGSSLROOTCERT rỗng riêng cho process phụ. Xác minh 6543 không phải DB khác của mình; không dùng tài khoản RDS. Nếu 3001 bận, chọn port khác và đổi cả hai probe cùng PUBLIC_BASE_URL. Dừng đúng foreground bằng Ctrl+C.

## Chuyển trạng thái ALB

Với interval 15s, timeout 5s và ngưỡng lỗi hai lần, hãy vẽ hai probe thất bại liên tiếp trên trục thời gian giả. Dịch thời điểm sự cố vào giữa hai probe và giải thích vì sao không thể hứa đúng 30s. Target mới chỉ cần vượt qua initial health check để được coi healthy; target đang unhealthy cần ngưỡng thành công cấu hình để hồi phục. Không dùng timeline giả làm số đo AWS.

Không đổi health check cloud trong worksheet này; giữ /ready và matcher 200. Nguồn: [AWS: health check settings và fail-open](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html). Hành vi app: `labs/url-shortener/app.mjs`, `repository.mjs`, `config.mjs`.
