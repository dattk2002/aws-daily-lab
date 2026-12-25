# 20-2 — Phiếu checkpoint không bỏ qua lớp lỗi

Mẫu nghiệm thu chưa chạy, đối chiếu ngày 2026-12-25. Không chứa cấu hình tài khoản thật. Chọn local trước; cột cloud chỉ dùng khi đã chủ động chuẩn bị tài nguyên lab.

## Ghi rõ runtime và môi trường

- App `labs/url-shortener/package.json` yêu cầu Node >=22.12.0. Package gốc website yêu cầu >=22.18.0; hai package có script và mục đích riêng.
- `npm start` và `npm run db:init` của app nạp `.env` nếu có. `npm test` không tự nạp file này. Biến đã có trong process được ưu tiên hơn file; kiểm tra nguồn cấu hình trước khi chạy test tích hợp.
- Chỉ dùng `.env` với database local chuyên cho lab, không trỏ nhầm RDS. Không in `DATABASE_URL`, không bật shell tracing. Sao chép `.env.example` chỉ khi chưa có file của bạn.

## Bảy gate cần kết quả quan sát được

| Gate | Đầu vào phải có | Bằng chứng tối thiểu | Nếu không đạt |
| --- | --- | --- | --- |
| G1 runtime | Đúng thư mục app, Node/npm và Docker hoạt động | Version và script đúng package | Dừng trước cài/chạy app |
| G2 DB local | Compose đúng project, port và volume | DB healthy rồi db:init thành công | Xem DB/config, không bỏ qua init lỗi |
| G3 integration | DB lab đã xác minh và env nạp rõ | Test PostgreSQL thực đạt, không skip | Ghi thiếu kiểm thử DB, không gọi toàn bộ integration xanh |
| G4 app local | DB/schema/config đúng | health, ready, POST 201 và redirect 302 | Khoanh vùng client/DB/API |
| G5 cloud runtime | Scope AWS, artifact và TLS đã chuẩn bị | Node ready trên đúng EC2 và đúng release | Chưa nghiệm thu proxy hoặc ALB |
| G6 proxy/target | G5 đạt, Nginx config hợp lệ, đúng TG | Nginx response và health từng target | Dừng, đọc reason code/vhost/SG |
| G7 tuyến ngoài | Listener/DNS theo scope | POST rồi GET cùng code qua đúng origin | Không lấy local response thay cloud evidence |

Mọi gate bắt đầu `chưa chạy`. Scope local ghi G5–G7 `ngoài phạm vi đã chọn`, không ghi pass. G3 là kết quả độc lập với unit test; thiếu DB không nên tạo một kết quả “đã kiểm thử PostgreSQL”.

## Ba tình huống tự xét

1. Compose healthy nhưng `db:init` báo sai database: G2 chưa đạt. Healthy của container không chứng minh URL kết nối đúng.
2. `npm test` đạt nhưng có một integration skip: unit tốt trong phạm vi của nó; G3 còn thiếu. Sau xác minh `.env` chỉ trỏ DB lab, chạy lệnh tích hợp trong bài để nạp env rõ ràng.
3. EC2 `/ready` 503 nhưng target `/health` healthy: G5 chưa đạt cho phụ thuộc DB. Không đổi matcher để gọi nghiệm thu xong.

## Dòng ghi nhận dùng lại cho mỗi gate

`gate | scope | revision | observed_at_utc | command_without_secrets | actual_result | evidence_ref | next_action`

Lưu output thật riêng, không thay `actual_result` bằng kết quả mong đợi. Khi thay artifact hoặc nguồn cấu hình, chạy lại gate bị ảnh hưởng. Không cần chạy lại mọi bước tạo hạ tầng khi chỉ sửa một lỗi cấu hình đã xác định.

Không tạo AWS qua phiếu. Nếu thực hành local, giữ volume cho phép thử phục hồi ở 20-3, dừng process/container khi nghỉ; cloud đang giữ cần hạn teardown riêng.

## Nguồn

- [Node.js 22.12: env file trong CLI](https://nodejs.org/download/release/v22.12.0/docs/api/cli.html#--env-file-if-existsconfig)
- [Docker Compose: up và wait](https://docs.docker.com/reference/cli/docker/compose/up/)
- [AWS: phân biệt môi trường kiểm thử](https://docs.aws.amazon.com/wellarchitected/latest/operational-excellence-pillar/ops_dev_integ_multi_env.html)
