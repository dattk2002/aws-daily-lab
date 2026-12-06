# 08-5 — Phiếu thử 502 và phục hồi

Chỉ dùng máy lab riêng đã được chủ máy cho phép gián đoạn. Không dừng process trên máy có người dùng thật. Bảng này là mẫu, không chứng minh đã chạy PM2 hay EC2.

## Điều kiện vào thử nghiệm

- Đúng EC2 và PM2 user labapp, tên process aws-daily-lab; phiên quản trị còn hoạt động.
- Cả direct và proxy health/ready đều 200, có một mapping công khai đã ghi code trước sự cố.
- Biết upstream, vị trí log, thời điểm bắt đầu và cách restart đúng process. Không sửa SG/password/TLS cùng lúc.
- Có thể phục hồi ngay; nếu chưa đạt điều kiện, giữ phiếu `not_run` và sửa baseline trước.

| Bằng chứng | Trước lỗi | Khi dừng app | Sau restart |
| --- | --- | --- | --- |
| Thời điểm UTC | not_run | not_run | not_run |
| Proxy health status | not_run | not_run | not_run |
| Direct health status hoặc lỗi transport | not_run | not_run | not_run |
| Direct / proxy ready | not_run | not_run | not_run |
| Listener 80 và 3000 | not_run | not_run | not_run |
| PM2 đúng user và error log đã lọc | not_run | not_run | not_run |
| GET mapping cũ, không -L | not_run | not_run | not_run |
| POST mới rồi GET mã mới | not_run | not_run | not_run |

## Mong đợi và giới hạn

Khi dừng đúng app: Nginx vẫn listen, proxy health thường 502, direct health connection refused, error log có dấu hiệu connect failed tới upstream. Đây là lỗi transport ở direct curl; HTTP 000 không phải response server. Curl mặc định có thể exit 0 khi proxy trả 502, nên phải ghi status riêng.

Sau restart: chờ health/ready qua cả hai đường 200; GET mapping cũ 302 cùng Location, POST mới 201 rồi GET mã mới 302. Với URL https://example.com, Location được chuẩn hóa https://example.com/. Chỉ save PM2 sau khi các kiểm tra đạt và danh sách process đã được rà soát. Không save trạng thái cố ý dừng.

## Nếu chưa phục hồi

Direct health 200 nhưng proxy 502: kiểm tra server selection, upstream address/port và log Nginx. Health 200 nhưng ready 503 cả hai đường: kiểm tra DB/TLS/credentials. Ready 200 nhưng POST 503: mở rộng sang schema/quyền trên links; SELECT 1 chưa kiểm tra bảng. Không dùng một thao tác restart nhiều dịch vụ để thay cho xác định lớp lỗi.

Ghi kết quả fail/unknown trung thực nếu chưa phục hồi; không điền pass theo cột mong đợi. Hoàn tác thay đổi gây lỗi trước khi kết thúc phiên. Xóa chỉ mapping test của mình nếu cần, giữ rule/proxy đúng cho ngày sau hoặc teardown EC2/RDS/EBS/backup theo quyết định dữ liệu để dừng chi phí.

Nguồn: [PM2 process management](https://pm2.keymetrics.io/docs/usage/process-management/), [Nginx upstream failure handling](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_next_upstream).
