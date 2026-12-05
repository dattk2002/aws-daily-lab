# 07-2 — Sáu tình huống cấu hình runtime

Dữ liệu giả dùng để suy luận từ `labs/url-shortener/config.mjs` và package scripts. Không sao chép credentials thật, không gửi request tắt TLS tới RDS để thử đáp án.

| Ca | Cấu hình giả | Dự đoán cần viết |
| --- | --- | --- |
| A | URI có `sslmode=verify-full`, không có `PGSSLROOTCERT` | Demo có bật TLS không? |
| B | CA path có giá trị nhưng file không đọc được | Lỗi trước hay sau khi server listen? |
| C | CA đọc được nhưng không tin cậy certificate server | Có được bỏ verify để sửa lỗi không? |
| D | app.env export PORT=3000, `.env` local PORT=9999 | npm start chọn cổng nào? |
| E | app.env không có PUBLIC_BASE_URL, `.env` local có giá trị cũ | Giá trị cũ có thể lọt vào process không? |
| F | app.env root:labapp 640, thư mục cha root:root 700 | User app có đọc được file không? |

## Đối chiếu với code

- A: Không. Demo loại `sslmode` khỏi URL trước khi tạo pool và đặt `ssl: false` khi CA path thiếu. Không suy ra chính sách client từ URI hoặc từ việc server có force_ssl.
- B: Khi `databaseConfig()` đọc CA, trước `server.listen()`. Event công khai của server là `startup_failed`; không cần in URL hoặc lỗi driver để nhận diện bước này.
- C: Kết nối TLS bị từ chối khi truy vấn cần DB. Xác minh bundle RDS, endpoint DNS, thời gian máy và quyền đọc. Không đổi sang `rejectUnauthorized: false`.
- D: 3000, vì biến trong environment đã được export có ưu tiên cao hơn khóa cùng tên trong env file Node đọc.
- E: Có. Script đọc `.env` nếu tồn tại, nên file local có thể bổ sung khóa chưa có trong environment. Loại cấu hình không được duyệt khỏi deployment theo quy trình riêng, không xóa mù quáng file đang dùng.
- F: Không. Mode 640 của file không thay thế quyền traverse thư mục cha. Kiểm tra bằng user app, không dùng khả năng đọc của root làm bằng chứng.

## Phiếu xác minh riêng

Ghi đường dẫn file, owner/group/mode, kết quả đọc/không ghi bằng user app, việc không có `.env` chưa duyệt và thời điểm kiểm tra. Mỗi mục bắt đầu `not_run`, đổi thành `pass` hoặc `fail` chỉ sau quan sát. Không ghi password, URI đầy đủ hoặc nội dung CA vào phiếu.

File ngoài repo vẫn có thể lộ qua backup, terminal, process environment hoặc quyền user bị chiếm. Khi nghi lộ credentials, rotation và kiểm tra hoạt động sử dụng là bước riêng; đổi mode không thu hồi secret cũ. Phiếu chỉ đọc cấu hình, không tạo tài nguyên, giữ cùng hồ sơ deploy riêng.

Nguồn: [Node env file](https://nodejs.org/api/cli.html#--env-filefile), [node-postgres SSL](https://node-postgres.com/features/ssl), [RDS PostgreSQL TLS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/PostgreSQL.Concepts.General.SSL.html).
