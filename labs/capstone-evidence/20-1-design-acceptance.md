# 20-1 — Phiếu quyết định thiết kế và tiêu chí nghiệm thu

Mẫu thiết kế, chưa triển khai AWS. Đối chiếu nguồn ngày 2026-12-25. Chọn một phạm vi: local, tuyến cloud cơ bản hoặc cloud có ASG. Không cần tạo thêm tài nguyên để điền phiếu.

## Từ yêu cầu tới phép thử

| Yêu cầu | Quyết định cần ghi | Bằng chứng cần có khi thực hành | Chưa được suy ra |
| --- | --- | --- | --- |
| Link còn sau thay app | Dữ liệu links ở DB, không trên đĩa app | Cùng code redirect sau restart/replacement | Có backup hoặc DB failover thành công |
| DB private | App → SG DB 5432, CA và hostname xác minh | Cấu hình mạng cùng kết nối TLS từ app | IAM role thay thế SG hoặc DB login |
| Phụ thuộc lỗi được phát hiện | Tách health khỏi ready và API nghiệp vụ | Ba pha trước/trong/sau mất DB local | Lỗi local chứng minh failover AWS |
| Hạn chế chi phí | Scope, capacity tối đa và hạn teardown | Inventory, trạng thái thực và hạn giữ dữ liệu | Budget là trần chi tiêu |
| Chia sẻ kết quả | Hồ sơ đã che thông tin nhạy cảm | Claim gắn output, revision, thời điểm | Phải giữ endpoint cloud chạy mãi |

Điền thêm người chịu trách nhiệm, thời hạn và phần chưa chạy. Nếu chỉ thiết kế, giữ mọi trạng thái thực thi là `chưa chạy`. Local dùng PostgreSQL container thay RDS và không có ALB; không vẽ nó như một cloud deployment đã nghiệm thu.

## Ba phương án cần phản biện

1. **Hai app ở hai AZ, DB Single-AZ:** giảm phụ thuộc vào một app nhưng DB vẫn là miền lỗi riêng. Ghi cách phục hồi DB và chi phí tăng; không tuyên bố hệ thống không thể gián đoạn.
2. **App private, không có tuyến tới package/secret APIs:** sơ đồ còn thiếu đường khởi động và quản trị. Chọn endpoint/egress phù hợp cùng chi phí, hoặc giữ thiết kế public app của lab với inbound bị giới hạn. Không thêm NAT chỉ để lấp ô mà chưa phân tích.
3. **Giữ snapshot nhưng xóa key mã hóa riêng:** kế hoạch giữ dữ liệu chưa hoàn chỉnh. Xác định phụ thuộc key và quyền khôi phục trước quyết định teardown.

## Hai mục tiêu phục hồi giả để tự xét

Giả sử người dùng lab chấp nhận mất tối đa 24 giờ dữ liệu và cần hoạt động lại trong 2 giờ. Đây là mục tiêu giả, không phải kết quả đã đo. Snapshot tạo mỗi ngày chưa chứng minh khôi phục đạt 2 giờ; cần tính cả thời gian dựng DB, nạp config, đổi endpoint và kiểm thử API.

Ghi RPO/RTO đã chọn, chiến lược dự kiến và phép thử còn thiếu. Không mua hoặc bật dịch vụ mới chỉ vì ví dụ này. Nếu không có yêu cầu uptime, có thể chọn hoàn toàn local và ghi giới hạn đó rõ ràng.

## Đầu ra và dọn

Nộp cho bản thân một sơ đồ có port/nguồn/đích, bảng trên đã điền quyết định và ba rủi ro chưa kiểm thử. Không có cloud được tạo từ phiếu; nếu giữ tài nguyên cũ, ghi ID riêng, owner và hạn dọn thay vì tạo lại.

## Nguồn

- [AWS: đặt mục tiêu và kiểm thử phục hồi](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/plan-for-disaster-recovery-dr.html)
- [AWS: SG cho app tới RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Overview.RDSSecurityGroups.html)
