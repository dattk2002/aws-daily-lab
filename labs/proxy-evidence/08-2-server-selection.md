# 08-2 — Chọn server và kiểm chứng reload

Tình huống giả: cùng socket IPv4 port 80 có hai server. A dùng `default_server`, `server_name _`, proxy tới Node. B dùng `server_name legacy.example`, trả welcome page. Không cần tạo B trên máy thật để làm bài.

| Request hoặc thay đổi | Dự đoán | Giải thích |
| --- | --- | --- |
| Host lab.invalid tới socket trên | A | Không khớp tên nên chọn default của socket |
| Host legacy.example tới cùng socket | B | Tên khớp được ưu tiên trước fallback default |
| Đổi server_name của A thành _ nhưng bỏ default_server | Chưa đủ biết | Dấu _ không phải wildcard; cần xem default còn lại hoặc thứ tự cấu hình |
| Thêm default_server thứ hai trên cùng địa chỉ/port | Syntax test lỗi | Cần xử lý cấu hình trùng, không bỏ qua lỗi rồi reload |
| Sửa file, nginx -t thành công, chưa reload | Worker vẫn dùng cấu hình cũ | Kiểm tra file trên đĩa không áp dụng thay đổi |
| Reload không áp dụng được, service vẫn active | Có thể còn cấu hình cũ | Active không đủ chứng minh lần thay đổi đã có hiệu lực |

IPv6 hoặc listen địa chỉ cụ thể là phạm vi lựa chọn riêng; bảng này chỉ áp dụng socket đã nêu. Host trong ví dụ là dữ liệu công khai giả, không dùng hostname nội bộ thật trong bằng chứng chia sẻ.

## Phiếu cho máy lab riêng

| Thuộc tính | Kết quả thật |
| --- | --- |
| File include và vị trí backup ngoài glob include | not_run |
| Exit status nginx -t, thời điểm | not_run |
| Exit status reload, service active, error log liên quan | not_run |
| GET /health với Host lab.invalid trả JSON demo | not_run |
| GET /health với Host dự kiến sử dụng trả JSON demo | not_run |
| Ready qua proxy và direct | not_run |

Đọc `nginx -T` tại máy để hiểu cấu hình trên đĩa; không đăng toàn bộ output. Nếu `conf.d/*.conf` được include, `backup.conf` trong đó vẫn hoạt động. Giữ bản sao ngoài include và phục hồi chính xác file đã thay, rồi test/reload/request lại. Không xóa toàn bộ nginx.conf hoặc các server khác.

Phiếu không tự sửa file hay rule SG. Nếu ngừng lab, xử lý rule 80 riêng và vòng đời tài nguyên theo bài học; giữ backup không có secret khi cần đối chiếu.

Nguồn: [Nginx server selection](https://nginx.org/en/docs/http/request_processing.html), [reload behavior](https://nginx.org/en/docs/control.html).
