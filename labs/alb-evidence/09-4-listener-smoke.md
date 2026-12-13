# 09-4 — Phiếu smoke test listener ALB

Điều kiện: ALB active, đúng listener HTTP:80, rule forward đúng group, target healthy, máy thử nằm trong CIDR được SG ALB cho phép. Các lệnh AWS ở bài học do người học chủ động chạy; phiếu này không tạo ALB tự động. Chỉ gửi URL công khai mẫu qua HTTP. Cần Bash, curl và Node trên máy cá nhân để đọc JSON.

## Bắt đầu từ request chỉ đọc

```bash
: "${LAB_ALB_DNS:?khôi phục hostname ALB từ sổ lab}"
curl --noproxy '*' -sS -i --max-time 10 "http://$LAB_ALB_DNS/ready"
```

Chỉ tiếp tục nếu response 200, body status ready. Ghi thời gian kiểm tra và target health. Nếu có listener rule theo Host/path, phải chứng minh request này khớp rule nào trước khi quy lỗi cho target group.

## POST đúng một lần, giữ response

```bash
LAB_SMOKE_DIR=$(mktemp -d)
curl --noproxy '*' -sS --max-time 10 \
  -D "$LAB_SMOKE_DIR/create.headers" \
  -o "$LAB_SMOKE_DIR/create.json" \
  -H 'Content-Type: application/json' \
  --data '{"url":"https://example.com"}' \
  "http://$LAB_ALB_DNS/shorten"
LAB_POST_EXIT=$?
echo "curl_exit=$LAB_POST_EXIT"
cat "$LAB_SMOKE_DIR/create.headers"
cat "$LAB_SMOKE_DIR/create.json"
```

Nếu exit khác 0 hoặc không nhận 201, dừng phần còn lại để chẩn đoán. Timeout không phủ nhận khả năng transaction đã ghi xong. Không chạy lại cả khối để tìm một kết quả xanh. Demo chưa có idempotency key.

Sau khi tự xác nhận 201 và body hợp lệ, lấy code rồi GET qua cùng ALB:

```bash
LAB_CODE=$(node --input-type=module -e '
  import { readFileSync } from "node:fs";
  const result = JSON.parse(readFileSync(process.argv[1], "utf8"));
  if (!/^[A-Za-z0-9_-]{8}$/.test(result.code)) process.exit(1);
  console.log(result.code);
' "$LAB_SMOKE_DIR/create.json")
if [[ "$LAB_CODE" =~ ^[A-Za-z0-9_-]{8}$ ]]; then
  curl --noproxy '*' -sS -D - -o /dev/null --max-time 10 \
    "http://$LAB_ALB_DNS/r/$LAB_CODE"
fi
```

Mong đợi 302 với Location `https://example.com/`. Không thêm -L vì response tiếp theo thuộc website đích; không dùng -I vì app chỉ định nghĩa GET. Ghi riêng shortUrl trả về và route vừa thử nếu PUBLIC_BASE_URL còn hostname cũ.

## Phiếu kết quả và dọn dẹp

Ghi: listener ARN/action; group ARN/target state; GET readiness status; POST exit/status/code; GET redirect status/Location; mục chưa kiểm tra. Không ghi “đạt” trước khi chạy. Phiếu không chứng minh TLS, rate limit, authentication hoặc chịu lỗi AZ.

Response chỉ chứa URL mẫu có thể xóa bằng trình quản lý file sau khi lưu bằng chứng cần thiết. Một row links đã được tạo; giữ cho bài sau, không reset DB chung. ALB/EC2/RDS vẫn tính phí theo tài nguyên; xem teardown 09-4 nếu dừng lab.

Nguồn: [AWS: listener](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/create-listener.html), [AWS: chẩn đoán 5xx](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-troubleshooting.html). API contract: `labs/url-shortener/app.mjs`.
