# 14-2 — Điều kiện tạo và nghiệm thu DB restore

Phiếu chưa chạy AWS. Chỉ một nhánh restore được chọn cho một target; snapshot restore và PITR là hai cách khác nhau, không phải hai bước bắt buộc nối tiếp.

## Trước mutation

```text
Account / Region / principal đã kiểm tra:
DB nguồn và trạng thái:
Snapshot ID + thời điểm, hoặc PITR UTC trong window thực:
Target ID riêng, khác nguồn:
Kết quả kiểm tra tên target chưa dùng:
Class / storage / subnet group / SG / parameter group:
Encryption/KMS và quyền cần thiết:
Chi phí định tính / người chịu trách nhiệm / ngày dọn:
Quyết định: not_run
```

Không coi AccessDenied hoặc timeout của describe là xác nhận target chưa tồn tại. Timestamp trong tên giúp phân biệt, không tự loại trừ va chạm. Nếu create/restore trả kết quả không rõ, describe đúng ID trước khi retry; ghi cả kết quả chưa rõ và trạng thái quan sát sau đó.

## Sau restore

| Bằng chứng | Kết quả thực |
| --- | --- |
| Target ID và endpoint khác nguồn | not_run |
| Available / PubliclyAccessible=false | not_run |
| Subnet group và toàn bộ SG đúng dự kiến | not_run |
| Parameter group/retention/encryption đã rà | not_run |
| TLS verify-full đến đúng endpoint từ đường được phép | not_run |
| Count và code/URL baseline ở mốc backup | not_run |
| App nguồn còn nguyên endpoint | not_run |

Một DB Available chưa xác nhận dữ liệu. Giữ bản đối chiếu ID/endpoint đầy đủ ở nơi riêng để không dùng nhầm nguồn khi kết nối hoặc dọn. Không in password hay connection string trong hồ sơ chia sẻ.

## Bốn ca đối chiếu

1. Snapshot có từ trước nhưng chưa chắc thuộc đúng lần thử: kiểm tra source và thời điểm; không dùng tên quen thuộc làm bằng chứng.
2. PITR time sau latest: chọn lại theo window thực và mốc tốt, không bỏ hậu tố UTC để làm lệnh chạy.
3. DB restore private nhưng SG khác dự kiến: chưa đạt cấu hình; rà và sửa có chủ ý trước thử API.
4. Target count đúng nhưng app vẫn kết nối nguồn: chưa có bằng chứng phục hồi dịch vụ từ target; giữ hai kết luận riêng.

Chỉ xóa đúng target/snapshot đã ghi khi hết cần, sau quyết định backup phù hợp. Không dùng target ID suy ra lại từ thời gian hiện tại. Xóa database logic trong một instance không xóa instance RDS hay chi phí của nó.

Nguồn: [AWS: snapshot restore tạo instance mới](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_RestoreFromSnapshot.html), [AWS: PITR và cấu hình target](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PIT.html).
