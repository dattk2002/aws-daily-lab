# 15-3 — Phiếu phạm vi contract test qua process

Mẫu chưa thực hiện. Chỉ dùng PostgreSQL tạm và runner cô lập. Snippet là bài tập riêng; không tự thêm test server vào package hoặc sửa ứng dụng đang dùng.

| Assertion/điều kiện | Điều chứng minh | Kết quả thực |
| --- | --- | --- |
| Port 3100 chưa dùng khi probe | Từ chối xung đột đã có trước spawn | not_run |
| Spawn không lỗi, process chưa thoát | Process thử có thể tiếp tục tới readiness | not_run |
| Ready trước deadline | HTTP trả trạng thái dependency mong đợi | not_run |
| Health 200 và JSON ok | Liveness response đúng | not_run |
| POST 201, code 8 ký tự và shortUrl đúng | Contract tạo link đúng hình dạng | not_run |
| SELECT theo chính code trả URL mẫu | Có mapping trong PostgreSQL đã chọn | not_run |
| GET manual trả 302 và Location đúng | Redirect của API, không follow website ngoài | not_run |
| Cleanup xóa code, đóng pool và dừng process | Bài thử không để dữ liệu/process ngoài dự kiến | not_run |

Probe port đóng trước spawn nên vẫn có race nếu process khác tranh port. Giả định runner cô lập phải được ghi; snippet không phải bộ quản lý process dùng chung. Không kill mọi Node khi gặp EADDRINUSE.

## Lượt đỏ và xanh

Giữ nguyên app, đổi một assertion redirect từ expected 302 sang 301 trong bản bài tập. Ghi actual/expected và test name của lượt đỏ. Khôi phục expected 302 rồi chạy lại cùng môi trường để có lượt xanh. Thiếu dependency hay không kết nối được DB không phải lượt đỏ chứng minh assertion redirect có tác dụng.

Đặt timeout cho readiness, từng HTTP request và truy vấn SQL. Timeout toàn test không tự dọn tài nguyên; hook vẫn phải đóng đúng pool/process. Nếu cleanup lỗi, ghi thất bại đó, không che bằng catch quanh toàn bài. Chỉ input cố định không nhạy cảm được đưa vào log/phiếu.

`npm test` đã tìm file `test/ci-contract.test.mjs`; lệnh explicit dành cho chẩn đoán riêng. Không chạy hai bản test cùng port song song. Một round trip pass chưa kiểm tra restart persistence, ALB/Nginx, tải cao hoặc TLS của RDS.

Nguồn: [Node.js: test runner](https://nodejs.org/api/test.html), [mã app và entrypoint trong repo](../url-shortener/server.mjs).
