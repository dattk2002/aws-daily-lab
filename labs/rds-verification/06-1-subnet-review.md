# 06-1 — Rà soát subnet trước khi tạo RDS

Đây là dữ kiện giả để luyện thiết kế DB instance PostgreSQL thông thường trong Region; không áp dụng ngoại lệ Local Zone. Không có tài nguyên AWS được tạo. Mọi ID là nhãn minh họa, không phải đầu vào cho AWS CLI.

## Bài tập

EC2 app ở VPC `vpc-lab`, CIDR `10.42.0.0/16`. Xét từng kế hoạch độc lập. Với mỗi kế hoạch ghi: đủ hai AZ cùng VPC chưa, có đạt yêu cầu private của lab chưa, cần thêm bằng chứng gì trước provisioning?

| Ca | Dữ kiện subnet/group | Route hiệu lực được cung cấp |
| --- | --- | --- |
| A | `db-a` ở AZ-a, `db-b` ở AZ-a; cùng VPC lab | Cả hai chỉ có local |
| B | AZ-a và AZ-b; `db-b` thuộc `vpc-other` | Cả hai chỉ có local |
| C | AZ-a và AZ-b trong VPC lab; auto public IPv4 tắt | Cả hai kế thừa main; main có `0.0.0.0/0 → igw-lab` active |
| D | AZ-a và AZ-b trong VPC lab; tên route table là private | Chưa đọc association hoặc route thực tế |
| E | AZ-a và AZ-b trong VPC lab | Association rõ, chỉ local; số IP còn trống chưa biết |
| F | Như E, có số IP trống và kế hoạch dung lượng đã rà soát | DB được chọn Single-AZ |

## Đối chiếu

- A cần subnet ở AZ khác; đổi tên không sửa failure domain.
- B cần chọn lại subnet cùng VPC với app và DB; kết hợp hai VPC không tạo ra group đúng kiến trúc.
- C không đạt yêu cầu subnet private của lab. Tắt cấp IP tự động không xóa route tới IGW. Điều này không tự chứng minh một DB cụ thể có public IP.
- D chưa đủ bằng chứng: tên bảng không xác định route được dùng. Tìm association trực tiếp hoặc main fallback.
- E đạt kiểm tra topology được cung cấp, nhưng chưa xác minh dư địa IP; không kết luận chắc chắn tạo/khôi phục được.
- F vẫn chỉ có DB Single-AZ theo lựa chọn. Hai AZ trong group là điều kiện vị trí, không phải bằng chứng có standby hay failover tự động.

## Phiếu thực tế để giữ riêng

Ghi thời điểm, Region, VPC app, subnet ID/CIDR/AZ, route table ID, nguồn association, route active và IP trống cho từng subnet. Tách `đã quan sát`, `chưa biết` và `cần sửa`. Không bịa số IP trống từ CIDR; các tài nguyên khác có thể đang sử dụng địa chỉ.

Không cần NAT gateway để EC2 cùng VPC truy vấn DB private qua local route. Bài tập giấy không tạo phí; nếu thực hành cloud, giữ subnet/group cho 06-2 hoặc dọn đúng tài nguyên lab khi không còn DB sử dụng.

Nguồn đối chiếu ngày 2026-12-04: [AWS — RDS trong VPC và subnet groups](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_VPC.WorkingWithRDSInstanceinaVPC.html).
