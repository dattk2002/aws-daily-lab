# 10-2 — Lọc certificate trước khi gắn ALB

Dữ liệu giả lập: ALB ở `ap-southeast-1`, hostname client là `links.example.com`, cùng tài khoản lab. Không tạo certificate từ các ca này. Dùng bài 10-2 để đọc ARN/SAN/trạng thái của tài nguyên thật nếu đã có domain.

| Ca | Certificate giả lập | Đánh giá điều kiện cần |
| --- | --- | --- |
| A | Singapore, ISSUED, SAN `links.example.com`, còn hạn | Có thể tiếp tục kiểm tra khả năng gắn và listener |
| B | Virginia, ISSUED, SAN `links.example.com`, còn hạn | Sai Region cho ALB này |
| C | Singapore, ISSUED, SAN `*.example.com`, còn hạn | Bao phủ hostname một tầng này; không bao phủ apex hoặc `a.links.example.com` |
| D | Singapore, ISSUED, SAN chỉ có `example.com`, còn hạn | Sai tên cho client `links.example.com` |
| E | Singapore, PENDING_VALIDATION, SAN `links.example.com` | Chờ validation; chưa sẵn sàng cho bước HTTPS |

Nếu đổi hostname thành `a.links.example.com`, phải đánh giá lại cả A và C; không tái dùng kết luận của hostname trước. Một certificate hết hạn cũng không đạt dù tên/Region đúng. Các ca trên không bao phủ mọi điều kiện như key algorithm, quyền IAM hay chain của certificate nhập vào.

## Phiếu đối chiếu tài nguyên thật

Ghi ARN certificate và ALB vào sổ riêng; đối chiếu account/Region, SAN, Type, Status, NotAfter, InUseBy và lựa chọn Export. `InUseBy` trống chỉ cho biết chưa có association được API báo; không chứng minh đã phục vụ TLS. Không suy ra loại certificate từ tên tag. Nhánh mô phỏng ghi “chưa có ARN thật”, không dùng ARN giả để chạy mutation.

Lab request public certificate không export private key bằng `--options Export=DISABLED`. Nếu request trả timeout, kiểm tra list/describe theo domain, Region, tag và thời điểm trước khi quyết định tạo thêm. Token idempotency hết hiệu lực sau một giờ; không xem nó là khóa chống trùng vĩnh viễn.

Không có cloud mutation trong phiếu. Giữ request đúng cho bài validation; nếu hủy, kiểm tra association và xóa đúng certificate lab theo bài 10-2, không xóa certificate dùng chung. Hạ tầng tồn tại vẫn có thể tính phí.

Nguồn: [AWS: SAN, wildcard và ALB](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/https-listener-certificates.html), [AWS CLI: options và idempotency](https://docs.aws.amazon.com/cli/latest/reference/acm/request-certificate.html).
