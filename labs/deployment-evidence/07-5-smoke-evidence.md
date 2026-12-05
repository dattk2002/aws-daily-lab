# 07-5 — Ma trận smoke test và phạm vi bằng chứng

Thực hiện từ loopback EC2 sau khi đọc prerequisites trong bài. Chỉ dùng URL công khai `https://example.com`, không ghi URL cá nhân hoặc credentials. Trạng thái mặc định là `not_run`; kết quả mong đợi không phải kết quả đã đo.

| Ca | Mong đợi | Kết quả thật | Chứng minh khi đạt |
| --- | --- | --- | --- |
| GET /health | 200, status ok | not_run | HTTP process còn sống |
| GET /ready | 200, status ready | not_run | Truy vấn SELECT 1 dùng được |
| POST /shorten URL hợp lệ | 201, code 8 ký tự, shortUrl đúng base | not_run | Luồng tạo mapping trả thành công |
| GET /r/code vừa nhận, không -L | 302, Location https://example.com/ | not_run | Mapping đọc được và URL được chuẩn hóa |
| SELECT đúng code trong links | Một record, URL đúng, có timestamp | not_run | Dữ liệu ở DB đã đối chiếu |
| GET /r/missing1 sau khi xác minh mã không có | 404 | not_run | Tra cứu mã hợp lệ chưa có dữ liệu |
| GET /r/missing12 | 404 | not_run | Route từ chối định dạng 9 ký tự; chưa chứng minh DB |
| Restart đúng process, chờ ready rồi GET mã cũ | 302 cùng Location | not_run | Mapping vượt qua restart process |

Nếu `missing1` tồn tại, chọn một mã 8 ký tự hợp lệ khác và xác nhận chưa có bằng truy vấn riêng. Không xóa record của người khác để làm test. Không POST lại trước khi kiểm tra persistence: mã mới làm mất mục đích thử dữ liệu cũ.

## Suy luận khi có sự cố

- Health 200, ready 503, mã hợp lệ trả 503: phù hợp lỗi DB; chỉ xác định lớp, chưa xác định network hay TLS. Đọc event theo operation mà không xuất raw driver error.
- Mã sai định dạng trả 404 dù DB hỏng: hành vi route, không phải bằng chứng khôi phục DB.
- POST timeout: ghi `unknown`, không suy ra INSERT thất bại. Demo không hỗ trợ idempotency key; retry cùng URL có thể tạo record mới. Kiểm tra riêng bằng dữ liệu lab đã biết trước khi quyết định thao tác tiếp.
- 201 nhưng shortUrl dùng base sai: DB có thể vẫn đúng. Sửa PUBLIC_BASE_URL, restart rồi tạo một record kiểm tra mới; base được dùng tạo response, không phải đích URL lưu trong links.

Các ca DB hỏng ở trên là suy luận, không yêu cầu dừng RDS hay sửa SG. Smoke test loopback không kiểm tra Nginx, ALB, DNS, HTTPS hoặc đường public. curl mặc định có thể exit 0 với HTTP 503; ghi status HTTP riêng, không chỉ ghi exit code.

## Kết thúc

Ghi thời điểm, SHA, mã test và phạm vi `loopback`. Nếu cần xóa mapping, kiểm tra đúng record và dùng điều kiện cả code lẫn URL chuẩn hóa `https://example.com/` như bài học; không DELETE toàn bảng. Giữ một mapping công khai nếu tiếp tục ngày 08. Dọn dữ liệu không tự dừng phí cloud.

Nguồn: [Node HTTP](https://nodejs.org/api/http.html), [PostgreSQL SELECT](https://www.postgresql.org/docs/current/sql-select.html). Quy tắc route/status đối chiếu trực tiếp `labs/url-shortener/app.mjs`.
