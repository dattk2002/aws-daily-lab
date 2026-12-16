# 11-2 — Phiếu liên hệ response với JSON log

Điều kiện: server block lab ở ngày 08 đang phục vụ request, format lab_json và header X-Lab-Request-Id của bài 11-2 đã qua nginx -t rồi reload. Không thêm server block mới. Chỉ dùng path/query mẫu không chứa secrets; error log có thể ghi query dù access log đã bỏ nó.

## Lấy bằng chứng tại proxy

Trên EC2 lab, chạy GET tới Nginx rồi xem headers:

```bash
date -u +%FT%TZ
curl -sS --max-time 5 -D - -o /dev/null \
  'http://127.0.0.1/health?probe=day11-log'
```

Lưu status và X-Lab-Request-Id; giá trị này do Nginx sinh, không phải token xác thực. Sau đó tại cùng EC2, thay biến bằng ID vừa nhận và lọc tối đa 200 dòng access log gần nhất:

```bash
LAB_REQUEST_ID=THAY_ID_TU_RESPONSE
sudo tail -n 200 /var/log/nginx/aws-daily-lab-access.jsonl \
  | python3 -c '
import json, sys
wanted = sys.argv[1]
found = 0
for line in sys.stdin:
    entry = json.loads(line)
    if entry.get("request_id") == wanted:
        assert type(entry["status"]) is int
        assert isinstance(entry["duration"], (int, float))
        print(json.dumps(entry, ensure_ascii=False))
        found += 1
print("matching_lines=" + str(found))
' "$LAB_REQUEST_ID"
```

Mong đợi một dòng khớp, path `/health`, status 200, không có `?probe=day11-log`, upstream_addr là loopback:3000. Không thấy dòng trong 200 dòng cuối chỉ là giới hạn tìm kiếm; kiểm tra đúng file, server block và cửa sổ thời gian trước khi gọi logging hỏng. Nếu dòng JSON parse lỗi, giữ lỗi đó để kiểm tra format; không lặng lẽ bỏ qua rồi tuyên bố đạt.

Gọi GET `/ready` qua origin ALB thật từ laptop và làm lại với header ID tương ứng. Trace header có thể khác request local, nhưng chưa chứng minh có distributed tracing. Nếu location có add_header riêng, kiểm tra inheritance theo phiên bản Nginx và headers trả thật. Header vắng không xác định được một mình lỗi nằm ở ALB, proxy hay cấu hình header.

## Ba ca suy luận không cần gây sự cố

| Ca giả lập | Cách đọc |
| --- | --- |
| JSON chứa chuỗi trace_id có `\"` được escape hợp lệ | Cú pháp an toàn hơn; nội dung bên trong vẫn có thể nhạy cảm |
| upstream_status là `-` hoặc danh sách nhiều status | Giữ chuỗi; không ép thành số và không tự kết luận chỉ có một upstream attempt |
| access log bỏ query; error log có request kèm query mẫu | Chưa có chính sách che query trên toàn tuyến thu thập; không gửi dữ liệu thật nhạy cảm |

Giữ file access cho agent bài sau, theo dõi dung lượng/logrotate. Nếu hoàn nguyên: khôi phục access_log và gỡ header riêng trong server block trước khi bỏ định nghĩa lab_json, nginx -t rồi reload. Không xóa log đang dùng. Phiếu không tạo cloud resource, log ingestion ở bài sau có thể tính phí.

Nguồn: [Nginx: log_format và escape](https://nginx.org/en/docs/http/ngx_http_log_module.html), [Nginx: add_header](https://nginx.org/en/docs/http/ngx_http_headers_module.html), [AWS: trace header và trường client](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-request-tracing.html).
