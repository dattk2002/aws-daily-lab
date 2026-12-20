# 16-1 — Ranh giới danh tính của một lần deploy

Phiếu thiết kế chưa assume role hoặc gọi AWS. Các ca dưới dùng claims giả, không lấy hoặc lưu JWT, access key hay credentials.

```text
Repository / owner ID / repository ID:
Subject format áp dụng cho repo / nguồn xác nhận:
Branch được phép:
Expected audience / full subject:
OIDC provider ARN / deploy role ARN / account / Region:
Workflow path / run ID / attempt / checkout SHA:
Trust evaluation: not_run
STS identity observation: not_run
API authorization observation: not_run
```

## Ma trận so khớp trên giấy

Giữ provider và mọi điều kiện không nêu là đúng. Policy mẫu dùng StringEquals, chỉ một subject branch main. Nếu dùng immutable subject, thay cả tên và IDs theo cấu hình thực trước khi làm bảng.

| Claims giả | Kết quả dự kiến với trust mẫu | Lớp cần kiểm |
| --- | --- | --- |
| aud đúng, sub đúng repo và main | Khớp điều kiện đã nêu; chưa chứng minh API được phép | Trust, rồi STS và quyền API |
| aud khác, sub đúng | Không khớp | Audience |
| aud đúng, branch feature/demo | Không khớp | Subject branch |
| aud đúng, repo khác | Không khớp | Subject repository |
| aud đúng, sub dạng pull_request | Không khớp | Subject event/context |
| aud đúng, sub dạng environment:lab | Không khớp policy branch hiện tại | Thiết kế environment và protection rules |
| Repo dùng immutable subject nhưng policy thiếu IDs | Không khớp | Định dạng thực áp dụng cho repo |

Đây là suy luận về policy mẫu, chưa là kết quả AWS chạy thật. Không đổi sang wildcard để làm ca âm “pass”.

## Ba danh tính và trách nhiệm

| Identity | Việc dự kiến | Điều không suy ra từ đó |
| --- | --- | --- |
| Operator | Tạo/review role, document, helper, parameter và target | Workflow được quyền quản trị hạ tầng |
| GitHub deploy role | PutObject prefix release, gửi document tới instance cụ thể, đọc invocation | Được đọc parameter trực tiếp hoặc deploy đã thành công |
| Instance role + app user | Máy tải code, lấy config; app user đọc file runtime | Code mới được triển khai không thể tiếp cận secret |

Ghi bằng chứng identity riêng với bằng chứng quyền API. Giới hạn role không thay thế review source: người có thể phát hành code dưới app user có ảnh hưởng tới dữ liệu và cấu hình mà app đọc được. Không thử ca âm bằng gửi script lạ lên EC2.

Nguồn: [GitHub: OIDC với AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws).
