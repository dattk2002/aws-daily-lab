# 03-2: Phiếu tình huống cấu hình

Giả định file local có HOST=127.0.0.1, PORT=3000, PUBLIC_BASE_URL=http://127.0.0.1:3000 và DATABASE_URL dummy của Compose. Không ghi credentials thật vào phiếu.

| Tình huống | Kết quả cần giải thích |
| --- | --- |
| npm start trong thư mục demo, không export biến cũ | Script nạp .env qua --env-file-if-exists |
| Chạy node server.mjs trực tiếp, environment không có DATABASE_URL | Không tự nạp file, startup_failed |
| Chạy node --env-file=.env khi file không có | Node báo lỗi file thiếu |
| PORT=3001 đặt trước một lệnh Node, file có PORT=3000 | Tiến trình đó dùng 3001, không đổi file hay terminal cha |
| App listen 3001, PUBLIC_BASE_URL còn cổng 3000 | POST đúng cổng có thể 201, shortUrl vẫn sai địa chỉ client |
| Node trên host dùng DATABASE_URL có hostname db | db là tên service trong mạng Compose, không mặc định phân giải từ host |

## Thực hành

1. Dự đoán hai lệnh in PORT trong bài trước khi chạy.
2. Ghi kết quả thật và có/không có biến PORT export trước đó; không ghi toàn bộ environment.
3. Ghi ý nghĩa của HOST, PORT, PUBLIC_BASE_URL, DATABASE_URL và PGSSLROOTCERT bằng lời của bạn.
4. Xác minh .env được ignore và chưa track bằng hai lệnh Git trong bài.

Kết quả ban đầu của mọi bước là “chưa chạy”. Bảng trên là đáp án theo giả định, không phải bằng chứng máy của bạn đã cấu hình đúng.

## Giới hạn

`dbConfigured: true` chỉ cho biết có giá trị, không xác nhận URL hợp lệ, kết nối được hoặc có schema. Cấu hình thay đổi cần khởi động lại app để tiến trình mới đọc giá trị mới. File .env vẫn cần được tin cậy; tránh nạp cấu hình tải từ nguồn lạ.

Nguồn: [Node.js — --env-file](https://nodejs.org/api/cli.html#--env-filefile), đối chiếu 01/12/2026. Cách npm scripts nạp file lấy từ `labs/url-shortener/package.json`.
