# 10-5 — Ma trận bằng chứng TLS và ứng dụng

Các số dưới là ca giả lập để luyện đọc kết quả, không phải phép thử đã chạy trên AWS. Lệnh chỉ đọc dùng trong bài 10-5; API POST của bài 10-4 tạo một row và phải được ghi riêng.

| Ca giả lập | Kết luận được phép | Điều chưa chứng minh |
| --- | --- | --- |
| Curl exit 6, HTTP 000, stderr không resolve được host | Phép thử dừng ở DNS | Chưa kiểm tra TCP/TLS/listener |
| Exit 28, HTTP 000, stderr timeout | Hết thời gian chờ; dùng stderr/timing để xác định giai đoạn | Không tự quy mọi timeout cho SG 443 |
| Exit 60, HTTP 000, stderr hostname mismatch | Client từ chối certificate ở bước TLS | Không có response app để đánh giá DB |
| Exit 0, HTTP 503, tls_verify 0; không dùng --fail/-k | TLS được xác minh và có response HTTP lỗi | Chưa đạt readiness; cần target health/logs để xác định nguồn 503 |
| Exit 0, HTTP 200, tls_verify 0 tại `/ready` | Phép thử client HTTPS và readiness thành công | Chưa kiểm tra schema, POST, redirect nghiệp vụ hay chịu lỗi AZ |

## Hai phép thử cùng hostname

So sánh GET HTTPS bình thường với lệnh `--connect-to` trong bài. Cả hai giữ URL là domain sở hữu; phép thứ hai chỉ đổi nơi kết nối thành hostname ALB. Không hardcode IP ALB vì có thể thay đổi. Ghi phiên bản curl, UTC, môi trường proxy/VPN, exit code, HTTP code và stderr; `ssl_verify_result` đứng riêng không đủ kết luận đã handshake thành công.

- Bình thường lỗi DNS, connect-to trả 200 và TLS hợp lệ: bằng chứng hướng về đường phân giải domain; chưa chứng minh DNS public đã sửa.
- Cả hai báo mismatch: so SAN, SNI và certificate listener đang phục vụ. Header Host không thay tên xác minh TLS trong URL.
- Connect-to vẫn timeout: ALB DNS còn phải resolve được và TCP 443 phải đi được; không đủ dữ liệu để loại mọi lỗi DNS/network.

Ghi riêng openssl verify result của bài và kiểm tra HTTP redirect 301. Không coi 302 từ `/r/:code` là redirect nâng cấp HTTP: đó là redirect nghiệp vụ đến URL đã lưu. Nhánh chưa có domain để trạng thái TLS là “chưa thực hiện”, ghi HTTP smoke thực tế và kế hoạch DNS → certificate → validation → listener; không ghi pass giả.

Phiếu không tạo tài nguyên. Chỉ lưu thông tin công khai và bằng chứng cần thiết, không lưu `.env` hay private key. Dọn file output tạm khi xong; khi dừng cloud lab dùng teardown ngày 12 vì xóa DNS không dừng ALB/RDS.

Nguồn: [curl: connect-to, write-out và exit codes](https://curl.se/docs/manpage.html), [AWS: xử lý lỗi ALB](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-troubleshooting.html).
