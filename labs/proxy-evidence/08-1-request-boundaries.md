# 08-1 — Sáu tình huống theo lớp request

Phiếu suy luận dùng dữ liệu giả; không yêu cầu gây outage. Với mỗi ca, viết nơi tạo response, điều đã biết và một phép kiểm tra tiếp theo trước khi đọc đối chiếu.

| Ca | Quan sát giả | Đối chiếu |
| --- | --- | --- |
| A | Direct 3000 health 200; loopback 80 refused | Node sống; kiểm tra listener/service Nginx. Chưa biết tuyến public |
| B | Loopback 80 health JSON 200; laptop timeout | Proxy nội bộ hoạt động. Kiểm tra IP đích, tuyến public, SG/NACL/firewall và mạng client |
| C | Proxy health 200, ready 503; direct có cùng hai status | App trả lỗi phụ thuộc DB. Kiểm tra kết nối/credentials/TLS; không coi Nginx chết |
| D | Proxy health 502; direct 3000 refused | Không có listener tại endpoint direct vừa thử. Đối chiếu upstream thật và PM2 đúng user |
| E | GET mã cũ 302; curl với -L kết thúc 200 | 200 cuối thuộc request tới trang đích; cần GET không -L để lưu 302/Location của shortener |
| F | GET /r/missing12 trả 404 dù ready 503 | Route sai độ dài không tra DB; không dùng 404 này để kết luận DB khỏe |

## Sơ đồ phải thể hiện gì?

Client kết nối Nginx:80; Nginx kết nối Node:127.0.0.1:3000; Node kết nối endpoint DNS RDS:5432 qua TLS. Với redirect, vẽ thêm client kết nối trang đích sau khi nhận 302, không vẽ Nginx tải trang đích.

Ba phép đo dùng ba tuyến khác nhau. Curl loopback không kiểm tra rule inbound public của EC2; request từ laptop lại có thể thất bại trước khi đến Nginx. Ghi nơi chạy, giờ UTC, host/port đã che thông tin riêng và HTTP status hoặc lỗi transport. Không gán status 000 của công cụ cho một response HTTP thực.

## Giới hạn

Ready của demo là SELECT 1, không phải kiểm tra bảng links. Hai request tới hai endpoint cũng có thể rơi vào hai thời điểm khác nhau; ghi timestamp thay vì suy mọi thứ từ một ảnh chụp. Không có dòng access log chưa đủ chứng minh request không tới máy nếu chưa kiểm tra đúng log, buffering và server selection.

Giữ bản trả lời riêng để dùng ở bài 08-5. Phiếu không tạo cloud resource; EC2/RDS đang giữ từ trước vẫn có thể phát sinh phí.

Nguồn: [Nginx reverse proxy](https://nginx.org/en/docs/beginners_guide.html), [proxy module](https://nginx.org/en/docs/http/ngx_http_proxy_module.html). Hành vi app đối chiếu `labs/url-shortener/app.mjs`.
