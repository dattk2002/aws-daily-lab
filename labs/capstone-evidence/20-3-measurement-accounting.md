# 20-3 — Phiếu đo mẫu nhỏ và ba pha mất DB

Ví dụ số học giả, không phải benchmark app. Không tạo traffic AWS. Đối chiếu nguồn ngày 2026-12-25. Khi thực hành, chỉ đo app local do bạn đang chạy; ghi revision, origin, endpoint, timeout, số request và khoảng UTC.

## Phân loại đủ mọi lần thử

Giả sử 10 lần thử có: 7 response 200 với duration giây đã sắp xếp `0.010, 0.012, 0.014, 0.016, 0.020, 0.030, 0.040`; 2 response 503 mất 0.005 và 0.006 giây; 1 timeout ở 3 giây, HTTP code hiển thị 000 và curl exit 28.

Tự tính trước khi xem đáp án:

- Tổng lần thử là 7 + 2 + 1 = 10. Tỷ lệ 200 trong cửa sổ này là 7/10, không phải 7/9 khi bỏ timeout.
- Theo nearest-rank trên **chỉ 7 mẫu 200**, p95 ở vị trí ceil(0.95 × 7) = 7, bằng 0.040 giây. Ghi rõ tập mẫu và phương pháp; đây không phải p95 của toàn bộ 10 lần thử.
- Response 503 nhanh vẫn là nghiệp vụ chưa sẵn sàng. Timeout không có latency thành công; không thay 3 giây bằng 0, không gọi 000 là HTTP status của server.
- Exit code curl và HTTP status là hai trường khác nhau. Nếu không dùng `--fail`, response 503 hoàn chỉnh có thể đi cùng curl exit 0; exit 0 không đủ kết luận API tốt.

Với mẫu 30 lần trong bài, tổng các nhóm phải bằng 30. Dòng thiếu output, lỗi DNS/connect và timeout đều cần phân loại riêng, không tự đổi thành 200. Không suy ra capacity tối đa, uptime tháng hoặc SLA từ mẫu tuần tự này.

## Ba pha giữ nguyên dữ liệu

| Pha | DB local | health | ready | Code cũ và phép thử nghiệp vụ | Trạng thái thực tế |
| --- | --- | --- | --- | --- | --- |
| Trước lỗi | Chạy, schema đã init | Mong đợi 200 | Mong đợi 200 | Tạo code mới 201, GET cùng code 302 | Chưa chạy |
| Trong lỗi | Dừng đúng service db, giữ volume | Mong đợi 200 nếu Node sống | Mong đợi 503 | GET code hợp lệ cần DB, ghi response thực | Chưa chạy |
| Sau phục hồi | DB healthy lại, volume giữ nguyên | Mong đợi 200 | Mong đợi 200 | Cùng code cũ trả 302/Location đúng | Chưa chạy |

Nếu cần restart app để hồi phục, ghi thao tác và thời điểm. Không đổi kết quả thành tự hồi phục. Bảo đảm cùng origin/revision/code và schema trong ba pha; thay volume hoặc tạo lại code sẽ làm mất tính so sánh.

## Kiểm tra 404 có ý nghĩa

Route demo chỉ tra DB với code gồm đúng tám ký tự thuộc A–Z, a–z, 0–9, `_`, `-`. `unknown1` có dạng hợp lệ nhưng phải xác nhận chưa tồn tại trong DB lab. Một chuỗi dài tùy ý có thể 404 ngay ở router và không chứng minh lookup DB đã chạy. Khi DB dừng, GET code hợp lệ giúp phân biệt nhánh phụ thuộc DB với route bị loại ngay.

## Bằng chứng và dọn

Giữ output thực ngắn gồm timestamp, phase, status, curl exit và duration; không ghi URL đích có dữ liệu cá nhân. POST tạo row lab: ghi code để dọn đúng row khi không còn cần. Kết thúc đưa DB local về chạy tốt hoặc ghi rõ đã dừng; không xóa volume trong phép thử phục hồi. Không áp dụng lệnh stop lên RDS thật.

## Nguồn

- [curl: write-out, http_code và exitcode](https://curl.se/docs/manpage.html)
- [Docker Compose: stop giữ container để start lại](https://docs.docker.com/reference/cli/docker/compose/stop/)
