# 02-4: Phiếu diễn tập cảnh báo Budget

Bài tập offline, không gọi Billing, gửi email, bật Actions hoặc tạo chi phí. Không thay cấu hình giám sát có sẵn của tổ chức.

## Dữ liệu giả định

Budget 10 USD/tháng, actual thresholds 50%, 80%, 100%. Snapshot A và B dùng cùng scope và cách tính cost; không phải dữ liệu tài khoản thật.

| Snapshot | Actual đã hiển thị | Forecast | Chi phí giả định chưa cập nhật |
| --- | --- | --- | --- |
| A | 4.80 USD | Chưa có dữ liệu | Chưa biết |
| B | 8.40 USD | Chưa có dữ liệu | 3.00 USD |

Điền cho mỗi snapshot: mốc tiền tương ứng; mốc đã vượt theo dữ liệu hiển thị; điều chưa biết; hành động tiếp theo. Ghi thời điểm dữ liệu và thời điểm đọc là “giả định”, không tự tạo timestamp quan sát thật.

## Đối chiếu

- Các mốc: 5, 8, 10 USD. A chưa vượt; B vượt 5 và 8, chưa vượt 10 theo actual hiển thị.
- Tổng B nếu cộng khoản chưa cập nhật: 11.40 USD. Email-only budget không dừng tài nguyên.
- Chưa có forecast không đồng nghĩa forecast bằng 0. Không biết email đã tới chỉ từ phép so sánh ngưỡng.
- Trước teardown, xác minh account, Region, ID và chủ sở hữu từng tài nguyên lab; đọc hướng dẫn dọn của đúng dịch vụ. Không xóa tài nguyên chưa nhận diện.

## Phiếu cấu hình thật để điền riêng

| Mục | Trạng thái ban đầu |
| --- | --- |
| Tên budget, chu kỳ, amount/currency | Chưa xác minh |
| Scope account/Region/tag và loại cost | Chưa xác minh |
| Include/exclude credits, refunds, tax | Chưa xác minh |
| Actual/forecast thresholds | Chưa xác minh |
| Người nhận thuộc quyền kiểm soát | Chưa xác minh — không công khai email |
| Cấu hình đã lưu và đọc lại summary | Chưa xác minh |
| Email thật đã nhận | Chưa xác minh |
| Lần cập nhật dữ liệu / thời điểm kiểm tra | Chưa xác minh |
| Chủ tài nguyên và lịch dọn | Chưa xác minh |

Nguồn: [AWS Budgets — quản lý chi phí](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html), đối chiếu 30/11/2026. Không coi tần suất cập nhật là cam kết giao email.
