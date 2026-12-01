# 03-5: Phiếu redirect và phục hồi local

Điền bản riêng bằng dữ liệu vô hại, không thêm URL chứa token. Mọi kết quả thực tế ban đầu là “chưa chạy”; cột kỳ vọng không phải ghi nhận người học đã hoàn thành.

## Điều kiện

- App và DB chỉ thuộc lab local; đã biết đúng Compose project trước khi stop/start.
- Một code 8 ký tự đã tạo với URL `https://example.com/`.
- Code `miss0001` đã xác minh không có trong DB, hoặc thay bằng code hợp lệ khác đã xác minh.

| Ca | DB | Request | Kỳ vọng từ demo | Thực tế / thời điểm |
| --- | --- | --- | --- | --- |
| R1 | Sẵn sàng | GET code đã lưu | 302, Location đúng URL | Chưa chạy |
| R2 | Sẵn sàng | GET code 8 ký tự không tồn tại | 404 sau lookup | Chưa chạy |
| R3 | Sẵn sàng | GET /r/code-qua-dai | 404 trước lookup | Chưa chạy |
| R4 | Sẵn sàng | HEAD code đã lưu | 404, demo không có route HEAD | Chưa chạy |
| R5 | Dừng | GET /health | 200 khi Node còn sống | Chưa chạy |
| R6 | Dừng | GET /ready | 503 | Chưa chạy |
| R7 | Dừng | GET code đã lưu | 503 vì lookup không được | Chưa chạy |
| R8 | Dừng | GET code 8 ký tự không tồn tại | 503 vì vẫn cần lookup | Chưa chạy |
| R9 | Dừng | GET /r/code-qua-dai | 404, không lookup | Chưa chạy |
| R10 | Phục hồi | GET /ready, GET code cũ | 200 và 302 | Chưa chạy |
| R11 | Sẵn sàng, restart Node | GET cùng code cũ | 302, dữ liệu giữ trong PostgreSQL | Chưa chạy |

`curl -i` thấy status/header của GET; `curl -I` đổi method thành HEAD; `-L` theo redirect. Chưa biết server đích trả gì nếu chưa thực sự gọi nó, và bài không cần gọi đích.

## Bằng chứng test

- Thư mục/package: chưa ghi.
- Lệnh có nạp DATABASE_URL cho DB local riêng: chưa chạy.
- Exit code, pass/fail/skipped: chưa ghi.
- Ca integration PostgreSQL thực sự chạy: chưa xác minh.
- Tài nguyên cần giữ hoặc dừng sau buổi học: chưa ghi.

Nếu nghỉ, dừng Node và stop đúng DB giữ volume. Xóa volume là quyết định riêng làm mất dữ liệu; không dùng nó để chữa lỗi test hoặc giả lập restart.

Nguồn: [Node.js — test runner](https://nodejs.org/api/test.html), [curl — manpage](https://curl.se/docs/manpage.html), đối chiếu 01/12/2026. Status từng ca lấy từ `labs/url-shortener/app.mjs`, không phải quy tắc chung của mọi dịch vụ.
