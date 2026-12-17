# 12-1 — Ma trận nghiệm thu qua public origin

Phiếu trống cho người học; không phải kết quả AWS. Sao chép ra thư mục chứng cứ riêng. Origin dùng HTTP khi chưa có domain hoặc HTTPS đã xác minh; không dùng `-k`, không follow redirect. Chỉ dùng URL đích công khai `https://example.com` trong phép thử này.

## Ghi từng request

Mỗi dòng ghi thêm UTC bắt đầu/kết thúc, curl exit, HTTP status thực, tên file body/header và request ID nếu nhận được. Giữ kết quả đầy đủ ở nơi riêng; bản chia sẻ dùng cùng một nhãn origin đã che.

| Request qua ALB | Mong đợi | Chứng minh được khi khớp | Kết quả thực |
| --- | --- | --- | --- |
| GET /health | 200, status=ok | HTTP tới Node theo tuyến đã chọn | not_run |
| GET /ready | 200, status=ready | SELECT 1 thành công tại thời điểm đó | not_run |
| POST /shorten với JSON URL mẫu | 201, code 8 ký tự, shortUrl đúng origin | INSERT mapping thành công | not_run |
| GET /r/<code vừa tạo> | 302, Location=https://example.com/ | Đọc được mapping của POST | not_run |
| GET /r/00000000 nếu chưa có mapping | 404 | Lookup mã hợp lệ trả không có mapping | not_run |
| GET /r/invalid-length | 404 | Router từ chối path; chưa chứng minh DB | not_run |

Demo nhận mã bằng `[A-Za-z0-9_-]{8}`. Nếu `00000000` đã tồn tại, nó phải trả 302; chọn mã hợp lệ khác cho ca thiếu và ghi thay đổi. Không xóa dữ liệu để ép 404. So sánh Location sau chuẩn hóa URL: `https://example.com` được lưu thành `https://example.com/` trong `labs/url-shortener/app.mjs`.

## Tách curl exit và HTTP

Sau khi biến base đã được kiểm tra, ví dụ một probe GET từ Bash:

```bash
date -u +%Y-%m-%dT%H:%M:%SZ
if LAB_PROBE_STATUS=$(curl -sS --max-time 10 -o /dev/null \
  -w '%{http_code}' "${LAB_BASE_URL:?dien public origin}/ready"); then
  LAB_PROBE_EXIT=0
else
  LAB_PROBE_EXIT=$?
fi
printf 'curl_exit=%s http=%s\n' "$LAB_PROBE_EXIT" "$LAB_PROBE_STATUS"
date -u +%Y-%m-%dT%H:%M:%SZ
```

Không có `-f` nên HTTP 503 có thể đi với curl exit 0. Exit 28 cho biết timeout; nếu đã nhận headers trước timeout thì HTTP status có thể khác 000 nhưng response vẫn chưa hoàn tất. TLS/DNS/transport lỗi không tự xác định lỗi ở DB. Đối chiếu log cùng request/time nếu cần.

Nếu POST timeout, không dùng vòng retry: DB có thể đã commit dù client không nhận 201. Ghi kết quả `inconclusive` cho việc tạo mapping của request đó. Một lần POST mới là thao tác mới, không phải bản retry an toàn được demo bảo đảm. Giữ code thành công và Location cho bài reboot; không dùng mã mới để thay bằng chứng cũ.

Nguồn: [mã API trong repo](../url-shortener/app.mjs), [AWS: ALB troubleshooting](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-troubleshooting.html).
