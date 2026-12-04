# 06-3 — Sáu ca chẩn đoán EC2 đến RDS

Các ca độc lập và giả định DB private, cùng VPC với EC2, port 5432. Khi một lớp chưa được mô tả thì chưa được coi là đúng. Với mỗi ca, ghi kết luận chắc chắn và phép kiểm tra tiếp theo; không thay đổi SG thật để cố tạo lỗi.

| Ca | Quan sát |
| --- | --- |
| A | DB gắn `sg-db` nhận 5432 từ `sg-app`, đồng thời gắn `sg-extra` nhận 5432 từ toàn VPC |
| B | EC2 app và một EC2 công cụ đều gắn `sg-app`; DB cho nguồn này |
| C | Ingress DB đúng, nhưng các SG của EC2 không có egress cho TCP 5432 |
| D | DNS có kết quả private; GNU timeout kết thúc probe TCP với mã 124 |
| E | Probe TCP trả 0; psql báo password authentication failed |
| F | Rule vừa đổi, phiên psql mở từ trước vẫn SELECT được |

## Đối chiếu có giới hạn

- A: quyền được cộng giữa SG. Không thể nói chỉ `sg-app` tới được DB; phải rà rule rộng trong `sg-extra` và nhu cầu các tài nguyên dùng group đó.
- B: SG reference không phân biệt ứng dụng và công cụ. Cả hai có thể đạt lớp ingress khi traffic từ interface phù hợp; vẫn cần route, egress và xác thực DB.
- C: ingress DB không cấp egress EC2. Kiểm tra đủ các group trước khi kết luận, rồi thêm quyền tối thiểu theo nhu cầu lab; không mở inbound 5432 trên EC2 để chữa outbound.
- D: mã 124 là hết thời gian, không xác định nguyên nhân. Đọc endpoint/port, trạng thái DB, route, SG gắn thật và NACL. DNS thành công không chứng minh TCP thông.
- E: lần thử có phản hồi PostgreSQL đến được lớp xác thực. Kiểm tra user/password/database; không nới SG hoặc tắt TLS. Lỗi này chưa chứng minh truy vấn dữ liệu thành công.
- F: kiểm tra kết nối mới, vì connection tracking có thể giữ hành vi phiên cũ. Việc giữ phiên cũ không chứng minh rule mới cho phép bắt tay TCP mới.

## Ghi bằng chứng

Phiếu riêng gồm nguồn test, thời điểm, endpoint đã kiểm tra, các SG gắn thật, route/NACL có liên quan, mã thoát TCP và kết quả psql đã bỏ secrets. Không đăng output chứa URL có password. Nếu đang dùng shell `set -e`, một lệnh lỗi có thể dừng shell trước bước ghi mã; hãy dùng `if <lệnh probe>; then ...; else ...; fi` để thu kết quả có chủ đích.

Một kết nối thành công không chứng minh nguồn khác bị chặn; một kết nối thất bại cũng không chứng minh SG là lớp chặn. Bài tập giấy không tạo phí hay tài nguyên; giữ rule cần thiết cho 06-4, dọn rule thử trong đúng phạm vi lab.

Nguồn đối chiếu ngày 2026-12-04: [AWS — phép cộng rule và SG reference](https://docs.aws.amazon.com/vpc/latest/userguide/security-group-rules.html), [AWS — lỗi kết nối PostgreSQL](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ConnectToPostgreSQLInstance.Troubleshooting.html).
