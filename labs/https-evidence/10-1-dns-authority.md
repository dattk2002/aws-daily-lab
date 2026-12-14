# 10-1 — Phiếu xác định DNS authoritative

Phiếu suy luận; không cần domain thật để làm ba ca dưới. `example.com` là tên minh họa, không phải domain được cấp cho người học. Chỉ chạy truy vấn với tên thật mình được phép kiểm tra. Phiếu không tạo tài nguyên AWS.

## Ba ca độc lập

| Quan sát giả lập | Kết luận mong đợi | Bước tiếp theo |
| --- | --- | --- |
| Registrar là A; delegation public trỏ NS của B; vừa thêm record ở hosted zone C | C chưa phải nơi phục vụ tên chỉ vì zone tồn tại | Xác định zone ở B; không chuyển NS toàn domain |
| `team.example.com` có NS delegation riêng; app là `links.team.example.com` | Zone con có thể là nơi quản lý record app | Theo delegation tới nameserver của zone con |
| Authoritative trả CNAME đúng; resolver laptop còn NXDOMAIN | Có thể còn negative cache, chưa đủ kết luận record bị mất | Ghi SOA/TTL và thời gian, đối chiếu lại sau thời gian cache |

## Truy vấn chỉ đọc

Cần Bash và dig. Điền LAB_DNS_ZONE là zone chứa record sau khi theo delegation, không mặc định đó luôn là domain đăng ký. Điền LAB_AUTH_NS bằng nameserver thực của zone đó.

```bash
: "${LAB_DOMAIN:?điền hostname app thật}"
: "${LAB_DNS_ZONE:?điền zone authoritative chứa record}"
: "${LAB_AUTH_NS:?điền nameserver authoritative đã xác định}"
date -u +%FT%TZ
dig +trace "$LAB_DOMAIN" A
dig NS "$LAB_DNS_ZONE" +noall +comments +answer +authority
dig @"$LAB_AUTH_NS" "$LAB_DOMAIN" A +norecurse +noall +comments +answer +authority
dig "$LAB_DOMAIN" A +noall +comments +answer +authority
```

Kiểm tra cờ `aa` trong response trực tiếp; nếu không có, xác minh lại server/zone trước khi gọi đây là bằng chứng authoritative. Trace có thể bị mạng chặn; ghi giới hạn thay vì tự đổi DNS. Với alias A tới ALB, không đòi response phải có CNAME. Với CNAME thông thường, truy vấn thêm loại CNAME để đối chiếu đích hostname, không so sánh một tập IP ALB cố định.

## Ghi nhận và hoàn nguyên

Lưu UTC, tên zone, NS, loại record, đích cũ/mới, TTL và status quan sát. Chỉ đánh dấu “đã kiểm tra” sau khi đọc response. Nếu sửa một traffic record thật, hoàn nguyên đúng giá trị cũ khi hủy lab; không xóa hosted zone dùng chung. Giữ token ACM riêng cho bài 10-3. Không có chi phí AWS mới từ phiếu; hosted zone/domain và hạ tầng đã có vẫn có thể tính phí.

Nguồn: [AWS: alias tới ELB tại apex hoặc subdomain](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-to-elb-load-balancer.html), [AWS: delegation cho zone con](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/CreatingNewSubdomain.html), [AWS: negative caching qua SOA](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/SOA-NSrecords.html).
