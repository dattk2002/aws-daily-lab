# 11-5 — Timeline lỗi upstream và phục hồi

Chỉ dành cho instance lab riêng; dừng một Node process duy nhất làm gián đoạn lab một target. Chuẩn bị hai phiên quản trị độc lập và lệnh restart trước khi thao tác. Phiếu không tự động dừng app hay gọi API AWS. Không thử trên máy đang phục vụ người khác.

## Ba pha cần ghi

| Pha | Quan sát cần ghi cùng UTC và nguồn | Điều kiện đi tiếp |
| --- | --- | --- |
| Baseline | PM2 online đúng user/tên; Node local ready 200; Nginx và ALB ready 200; target healthy; một code link cũ GET được | Đã biết cấu hình/working directory để restart và truy cập quản trị vẫn còn |
| Lỗi có kiểm soát | Chỉ stop aws-daily-lab; PM2 stopped; port 3000 không listener; Nginx error upstream loopback; client status/ID nếu có | Thu chứng cứ ngắn rồi restart ngay, không chờ alarm cho đủ thời gian |
| Phục hồi | PM2 online; Node/Nginx/ALB ready 200; target về healthy sau threshold; code cũ trả 302 đúng Location | Ghi mọi mục còn chưa xác minh trước khi đóng phiên |

Lấy code baseline từ dữ liệu lab đã có; kiểm tra GET qua origin thật và không follow Location. Không in connection string để kiểm tra DB và không tạo POST mới sau restart thay cho kiểm tra dữ liệu cũ. `/ready` chỉ chạy SELECT 1, chưa chứng minh bảng links và mapping cũ vẫn đọc được.

## Những ca không đủ để kết luận

| Quan sát giả lập | Bước tiếp theo |
| --- | --- |
| Chỉ có client 502 | Xác định ALB hay Nginx sinh lỗi bằng logs/metrics cùng cửa sổ; chưa restart DB |
| Nginx 502 + connect refused 127.0.0.1:3000 + không listener | Đối chiếu PM2 user/process/port; đây là bằng chứng cho lỗi nối Node loopback |
| Không tìm thấy JSON event trên CloudWatch | Kiểm tra local file, đúng stream/time và agent; chưa chứng minh request không tới Nginx |
| Alarm còn OK khi app vừa dừng rất ngắn | Ghi trung thực thời lượng; không đổi ngưỡng hay kéo dài gián đoạn chỉ để ép ALARM |
| Local Node đã 200 nhưng external chưa 200 | Kiểm tra Nginx, target health, listener/network từng lớp; phục hồi một process chưa đủ nghiệm thu toàn tuyến |

Trong sự cố một target, ALB có thể còn gửi traffic trước khi target bị đánh unhealthy hoặc fail-open khi mọi target đều unhealthy. Không đòi một mã response giống nhau ở mọi thời điểm. Metrics có độ trễ, access/error logs và event timestamp cũng có thể khác nhau theo cấu hình agent; ghi nguồn từng mốc thay vì ghép theo thứ tự màn hình.

## Truy vấn sau khi app đã phục hồi

Chọn riêng access group và cửa sổ vài phút quanh UTC đã ghi. Trong Logs Insights của bài 11-5, có thể thêm field `timestamp` và `upstream_addr` để đối chiếu thời điểm Nginx và đích upstream; `@timestamp` vẫn là event time do agent đặt. Chọn error group riêng để đọc connect() failed. `limit 20` không giới hạn dữ liệu scan; giữ nhóm/cửa sổ hẹp và dừng query khi xong.

Lưu kết quả thực: bắt đầu lỗi, restart, readiness phục hồi, healthy phục hồi, code cũ/Location, nguyên nhân và phần chưa kiểm tra. Không lưu nguyên logs chứa query/secrets. Không pm2 save trong pha stopped. Nếu restart/readiness chưa thành công, giữ phiên quản trị và xử lý trước khi kết thúc; không đánh dấu lab phục hồi chỉ vì lệnh restart exit 0.

Giữ bằng chứng tối thiểu cho ngày 12, dọn file tạm sau khi đã lưu phần cần thiết. EC2/ALB/RDS vẫn có thể tính phí dù app stopped. Dừng query và để app hoạt động đúng baseline khi kết thúc bài.

Nguồn: [AWS: ALB troubleshooting](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-troubleshooting.html), [AWS: target health và fail-open](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html), [AWS: giới hạn phạm vi Logs Insights](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CWL_QuerySyntax.html).
