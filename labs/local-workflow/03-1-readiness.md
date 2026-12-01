# 03-1: Phiếu kiểm tra môi trường local

Bản mẫu chưa ghi nhận máy nào đã chạy thành công. Điền bản riêng, chỉ dùng cấu hình dummy và không sao chép environment hoặc Docker context chứa thông tin riêng lên Git.

| Lớp | Bằng chứng cần ghi | Chưa chứng minh điều gì | Trạng thái ban đầu |
| --- | --- | --- | --- |
| Package | CWD, tên package, Node version, npm ci exit code | App hoặc DB hoạt động | Chưa chạy |
| Container | Service db trong đúng Compose project/context | Server đã nhận kết nối | Chưa chạy |
| PostgreSQL | pg_isready và exit code | Mật khẩu đúng hoặc schema tồn tại | Chưa chạy |
| Truy vấn | current_database, current_user, version qua psql | Node trên host đi qua port publish được | Chưa chạy |
| Host mapping | docker compose port db 5432 | App đã đọc đúng DATABASE_URL | Chưa chạy |

## Đối chiếu

- Package demo: `aws-daily-lab-url-shortener`, Node >=22.12.0. Website root: Node >=22.18.0. Node 24 đáp ứng cả hai engine.
- Compose dùng `postgres:17-alpine`, user/database `lab`, mặc định publish `127.0.0.1:5432` trên host.
- `pg_isready` exit 0: accepting; 1: rejecting; 2: no response; 3: không thực hiện được kiểm tra, chẳng hạn tham số không hợp lệ. Ghi exit code ngay sau lệnh, vì lệnh tiếp theo sẽ thay `$?`.
- PostgreSQL có thể trả trạng thái accepting dù giá trị user/password/database kiểm tra không đúng. Đừng ghi “đăng nhập thành công” chỉ từ kết quả đó.

## Ba tình huống

1. npm báo không có script db:init, tên package là aws-daily-lab: kiểm tra thư mục root và chuyển vào demo, không cài thêm package để chữa sai thư mục.
2. Container Running nhưng pg_isready rejecting: đọc log khởi tạo có giới hạn, kiểm tra lại khi sẵn sàng, chưa chạy app.
3. psql trong container thành công nhưng app trên host connection refused: đối chiếu port publish, Docker context và địa chỉ DB. Chưa có căn cứ kết luận mật khẩu sai.

Giữ DB và volume cho bài kế tiếp. Nếu nghỉ, stop đúng service trong đúng project; không dùng prune hay xóa volume để vượt qua một lỗi chưa hiểu.

Nguồn: [PostgreSQL 17 — pg_isready](https://www.postgresql.org/docs/17/app-pg-isready.html), đối chiếu 01/12/2026.
