# 16-3 — Bằng chứng cấu hình runtime không chứa giá trị

Phiếu chưa đọc secrets, đổi quyền file hoặc restart app. Không ghi plaintext, encrypted value, password, token hoặc toàn bộ environment vào đây.

```text
Parameter ARN / Region / Type:
Version metadata quan sát / thời điểm UTC:
Version thực helper dùng: unknown (mẫu chưa ghi lại cùng lần đọc Value)
Người được sửa parameter / chính sách rotation:
Instance role và effective read permissions reviewed: not_run
KMS key/policy scope reviewed nếu dùng customer-managed key: not_run
Runtime file path / owner / group / mode:
Preflight file path (khác runtime):
Document name / pinned version / agent ENV_VAR support:
Restart time / smoke evidence: not_run
```

## Các ca phân biệt

| Quan sát giả | Kết luận có thể ghi | Chưa thể kết luận |
| --- | --- | --- |
| Query metadata thấy version 8 | Version 8 tồn tại tại lần đọc đó | Helper đã lấy 8, không phải 7 hoặc 9 |
| File preflight root:labapp 640 | Quyền của file thử đúng | Wrapper đã dùng file đó |
| File app.env đổi nhưng process chưa restart | Cấu hình trên disk đã đổi | Process hiện tại dùng giá trị mới |
| bash -n thành công | Cú pháp Bash hợp lệ | Nội dung chỉ có phép gán hoặc DB login đúng |
| Role thiếu GetParameter trong một policy | Policy đó không cho action ấy | Mọi effective policy/API đọc đều bị chặn |
| SSM document version đã pin | Nội dung version đó được chọn | Helper root-owned hoặc parameter không đổi |

Giữ riêng version code, document và cấu hình: ba thứ có thể thay độc lập. Quy trình mẫu lấy latest config khi deploy/rollback; không ghi “rollback cấu hình” chỉ vì SHA code cũ đã chạy lại. Không cố rollback password đã rotate nếu chưa có kế hoạch riêng.

File được source bằng Bash là nội dung có thể thực thi. Chỉ người tin cậy được sửa parameter; bash -n không thực thi nhưng không loại bỏ command substitution hợp cú pháp. Khi kiểm syntax phải ẩn stderr để nội dung dòng lỗi không vào log. Không chạy source với giá trị giả không rõ nguồn để “thử an toàn”.

Rà quyền đọc qua GetParameter, GetParameters, GetParametersByPath và GetParameterHistory cùng các policy liên quan. Deploy role không có các quyền đó vẫn phát hành code chạy dưới app user đọc app.env; review người được sửa code/workflow/artifact cùng ranh giới secret. Xóa riêng file preflight sau kiểm tra theo bài, không xóa runtime file app đang cần.

Nguồn: [AWS: GetParameter và các API đọc khác](https://docs.aws.amazon.com/cli/latest/reference/ssm/get-parameter.html), [AWS: SecureString/KMS](https://docs.aws.amazon.com/systems-manager/latest/userguide/secure-string-parameter-kms-encryption.html).
