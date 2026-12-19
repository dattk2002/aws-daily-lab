# 14-1 — Phiếu mục tiêu và cửa sổ phục hồi

Mẫu chưa thực hiện. Các giờ dưới là giả lập, không phải trạng thái tài khoản AWS. Có thể giải hoàn toàn local nếu RDS đã teardown.

## Ghi riêng ba lớp

| Lớp | Cần ghi | Kết quả thực |
| --- | --- | --- |
| Yêu cầu | RPO, RTO, dữ liệu/dịch vụ cần phục hồi, người quyết định | not_run |
| Khả năng đã đọc | Account/Region/DB, UTC readback, retention, earliest/latest thực | not_run |
| Diễn tập | Mốc dữ liệu tốt, thời gian từng bước, dữ liệu/API đã kiểm tra | not_run |

Retention khác 0 hoặc có snapshot không phải bằng chứng restore đã chạy. Ghi nguồn của từng timestamp. Không chuyển output lỗi thành restore window rỗng hay thành mốc tự tính từ số ngày retention.

## Năm ca giả

Giả định restore window 08:00Z–09:58Z, incident phát hiện 10:00Z, RPO mục tiêu 15 phút.

| Ca | Kết luận mong đợi |
| --- | --- |
| Chọn 09:52Z và đã xác minh là trạng thái tốt | Khoảng cách tới incident là 8 phút; chưa suy ra số hàng mất nếu chưa đối chiếu |
| Xóa nhầm lúc 09:50Z, chọn latest 09:58Z | Có thể phục hồi cả lỗi xóa; cần mốc tốt trước lỗi |
| Muốn PITR 09:59Z | Ngoài latest đang đọc được; chưa có bằng chứng mốc này khả dụng |
| Chỉ có dump hôm trước lúc 10:00Z | Không đáp ứng mục tiêu mất tối đa 15 phút khi incident hôm sau 10:00Z |
| Snapshot ở cùng account nhưng mất quyền account | Bản lưu có thể tồn tại nhưng quyền truy cập là dependency chưa giải quyết |

Đừng gọi khoảng dữ liệu mất trong một ca là bảo đảm RPO cho mọi ca. Một mốc trong window chỉ là ứng viên; còn cần xác nhận dữ liệu tại mốc đó đúng nhu cầu.

## Đồng hồ phục hồi

Ví dụ giả: tìm đúng archive và quyền truy cập 8 phút, download/verify 4 phút, restore 12 phút, cấu hình/kiểm thử API 6 phút. Tổng quan sát là 30 phút; riêng restore chỉ 12 phút. Nếu còn chờ quyền hoặc chưa nghiệm thu thì đồng hồ toàn dịch vụ chưa kết thúc. Ghi điểm bắt đầu/kết thúc đã chọn trước khi đo, cùng thời gian thao tác tay.

Không có tài nguyên được tạo bởi phiếu. Nếu giữ backup thật, ghi người quản lý và ngày xem lại; không xóa bản duy nhất chỉ để bảng tài nguyên trống.

Nguồn: [AWS: PITR](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PIT.html), [AWS: automated backups](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.html).
