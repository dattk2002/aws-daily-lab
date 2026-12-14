# 10-3 — Phiếu chẩn đoán DNS validation

Token minh họa trong bài không dùng để xin certificate thật. Với lab có domain, chép nguyên Name/Value từ DomainValidationOptions của ARN đã chọn. Đối chiếu đủ các SAN và ghi từng trạng thái, không chỉ đọc phần tử đầu tiên.

| Quan sát giả lập | Giải thích cần kiểm tra | Hành động có phạm vi |
| --- | --- | --- |
| Authoritative trả NXDOMAIN ở tên token dự kiến | Sai zone, chưa có record hoặc UI thêm suffix hai lần | So tên cuối trên DNS provider với Name từ ACM |
| Authoritative đúng, resolver public còn NXDOMAIN | Có thể cache âm; cũng cần xác nhận delegation đúng | Lưu thời gian/status/SOA, đợi cache rồi đọc lại |
| Chỉ resolver trên VPN thấy CNAME | Có thể record chỉ nằm trong DNS private | Kiểm tra public authoritative; public ACM cần thấy record public |
| Mọi token thấy public nhưng request còn pending | Chưa đủ thời gian hoặc cấp bị chính sách CAA cản | Đọc ACM status/FailureReason và CAA; không xóa CAA dùng chung |
| Certificate đã issued, chưa tạo listener | Validation đạt, chưa có bằng chứng HTTPS | Giữ token, chuyển sang cấu hình listener ở 10-4 |

## Thu bằng chứng chỉ đọc

Khôi phục AWS_PROFILE, AWS_REGION, LAB_CERT_ARN theo bài học. Cần dig và quyền ACM describe; LAB_AUTH_NS lấy từ phiếu 10-1.

```bash
: "${LAB_VALIDATION_NAME:?lấy Name thật từ ACM}"
: "${LAB_AUTH_NS:?điền nameserver authoritative đúng zone}"
date -u +%FT%TZ
dig @"$LAB_AUTH_NS" "$LAB_VALIDATION_NAME" CNAME +norecurse +noall +comments +answer +authority
dig @1.1.1.1 "$LAB_VALIDATION_NAME" CNAME +noall +comments +answer +authority
aws acm describe-certificate --region "$AWS_REGION" \
  --certificate-arn "$LAB_CERT_ARN" \
  --query 'Certificate.{Status:Status,Failure:FailureReason,Domains:DomainValidationOptions}'
```

Status NOERROR không có CNAME khác NXDOMAIN; timeout không có response DNS để kết luận record tồn tại hay không. Ghi Value quan sát, có thể bỏ dấu chấm cuối khi so FQDN và không phân biệt hoa/thường; không tự sửa token. Khi provider có quy tắc trường Name riêng, xác minh tên record cuối cùng thay vì xóa dấu gạch dưới của Name.

Giữ token khi certificate còn dùng để hỗ trợ renewal. Trước khi xóa token lúc dừng lab, kiểm tra các certificate cùng tên ở những Region/tài khoản mình quản lý có đang phụ thuộc không; chưa rõ thì giữ record. Phiếu không gửi request mới hay thay DNS; tài nguyên đang chạy vẫn có thể tính phí.

Nguồn: [AWS: DNS validation và tái sử dụng token](https://docs.aws.amazon.com/acm/latest/userguide/dns-validation.html), [AWS: chẩn đoán DNS/CAA](https://docs.aws.amazon.com/acm/latest/userguide/troubleshooting-DNS-validation.html).
