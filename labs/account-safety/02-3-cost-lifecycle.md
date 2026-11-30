# 02-3: Phiếu dự trù vòng đời tài nguyên

Không phải báo giá AWS. Mọi đơn giá dưới đây được đặt giả để luyện tính, chưa gồm thuế, data transfer, backup, log, ưu đãi hoặc credits. Không dùng tổng ví dụ để quyết định chi tiêu thật.

## Ví dụ offline

Quy ước riêng cho phép tính: một tháng = 720 giờ. Giá thật và cách tính thực tế phải đọc theo dịch vụ/Region.

| Thành phần | Lượng dùng giả định | Đơn giá giả định USD | Thành tiền USD |
| --- | --- | --- | --- |
| EC2 compute | 6 giờ | 0.02 / giờ | Chưa tính |
| EBS | 10 GB giữ 24 giờ | 0.10 / GB-tháng | Chưa tính |
| Public IPv4 | 1 địa chỉ giữ 8 giờ | 0.01 / địa chỉ-giờ | Chưa tính |
| RDS compute | 12 giờ | 0.03 / giờ | Chưa tính |
| RDS storage | 20 GB giữ 24 giờ | 0.12 / GB-tháng | Chưa tính |
| ALB base | 8 giờ | 0.02 / giờ | Chưa tính |
| ALB capacity | 1 LCU trung bình trong 8 giờ | 0.01 / LCU-giờ | Chưa tính |

Đối chiếu sau khi làm: `0.12 + (10 × 24/720 × 0.10) + 0.08 + 0.36 + (20 × 24/720 × 0.12) + 0.16 + 0.08 = 0.913333… USD`, làm tròn tổng ví dụ thành 0.91 USD. Đây là tổng các dòng đã nêu, chưa phải tổng đầy đủ của một lab thật.

## Bản dự trù thật để điền riêng

Với mỗi dòng ghi: tài nguyên, Region, cấu hình, URL giá chính thức, thời điểm đọc, đơn vị, lượng dùng, số tiền dự kiến, khoản chưa tính, người dọn và thời điểm dọn. Tất cả ban đầu là “chưa xác minh”. Stop app không tự kết thúc vòng đời của đĩa, DB hoặc load balancer.

## Kế hoạch account

- Plan và nhóm điều kiện tài khoản: chưa xác minh.
- Credits, hạn dùng credits và hạn Free plan nếu có: chưa xác minh riêng từng trường.
- Thời điểm phải lưu bản sao dữ liệu: chưa xác minh.
- Dịch vụ/cấu hình lab có được plan hỗ trợ: chưa xác minh.
- Phần có thể thanh toán ngoài ưu đãi: chưa xác minh.

## Hai tình huống

1. Paid plan, còn credits nhưng một khoản không đủ điều kiện bù: không mặc định khoản phải thanh toán bằng 0.
2. Free plan hết hạn trước buổi học dù còn credits: không mặc định tiếp tục truy cập. Chuẩn bị bản sao trước hạn; quyết định Paid cần xét trách nhiệm thanh toán, có thể tiếp tục local.

Nguồn điều kiện plan: [AWS Billing — Choosing a plan](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier-plans.html), đối chiếu 30/11/2026. Giá thật: đọc link EC2/RDS/ALB trong bài 02-3.
