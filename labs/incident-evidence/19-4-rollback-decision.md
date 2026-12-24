# 19-4 — Phiếu quyết định rollback có điều kiện

Timeline giả cho URL shortener, không phải deploy thực. Không sửa app hoặc pipeline khi đọc phiếu. Đối chiếu tài liệu ngày 2026-12-24.

## Tập bằng chứng

| Thời điểm giả | Quan sát |
| --- | --- |
| 14:00 +07:00 | Artifact A có revision đã lưu; HTTP và HTTPS URL đều tạo link 201, redirect 302 |
| 14:10 +07:00 | Triển khai B xong trên target 1; target 2 còn A; cả hai health/ready 200 |
| 14:12 +07:00 | Request HTTPS URL hợp lệ nhận lúc 201, lúc 400; log nội bộ gắn revision B với 400 |
| 14:14 +07:00 | Diff B bỏ `https:` khỏi validation; không có schema migration |

Trước khi xem đáp án, chọn `rollback A`, `sửa tiếp có kiểm soát` hoặc `chưa đủ điều kiện`, rồi ghi lý do. Phải trả lời: artifact A còn lấy được đúng revision không; schema hiện tại tương thích không; ai có quyền triển khai; target nào còn chạy B?

## Ba biến thể độc lập

1. **Code-only, A còn giữ:** dữ kiện như bảng, A tương thích DB. Đề xuất ngăn rollout B tiếp diễn bằng quy trình đã duyệt rồi redeploy A qua đường triển khai ngày 16. Dùng revision bất biến, không dùng nhãn `latest`.
2. **B đã xóa cột A cần:** không còn bảo đảm rollback binary an toàn. Cần đánh giá migration, kế hoạch sửa tương thích hoặc phục hồi dữ liệu đã được chủ lab duyệt; không tự restore DB hoặc chạy A thử trên schema đó.
3. **A thất lạc:** health xanh không tạo ra artifact tốt. Tìm lại nguồn/revision, dựng và kiểm thử theo pipeline trước khi triển khai. Không tuyên bố đã rollback chỉ vì PM2 restart thành công.

## Vì sao vài request xanh chưa đủ?

Fleet có A/B lẫn nhau nên một response 201 có thể từ A trong khi B vẫn lỗi. Đối chiếu revision đang chạy trên từng target còn phục vụ và kết quả smoke tương ứng bằng metadata/log nội bộ, không thêm header công khai chứa thông tin máy. Một chuỗi request qua ALB không bảo đảm đã chạm mọi target, nhất là khi có stickiness.

CodeDeploy triển khai revision cũ bằng một deployment mới có ID mới. Rollback ứng dụng không phục hồi snapshot toàn máy và không tự đảo ngược ghi DB hoặc tác dụng phụ của hook. Ghi cả deployment ID mới lẫn revision A để tránh nhầm trạng thái của lần deploy B.

## Bảng bằng chứng đóng incident

| Điều kiện | Bằng chứng cần giữ riêng | Trạng thái mặc định |
| --- | --- | --- |
| Đúng artifact | Revision A bất biến và nguồn artifact xác minh được | Chưa chạy |
| Đúng fleet | Revision từng target đang phục vụ; B không còn nhận traffic | Chưa chạy |
| Tạo link | HTTP và HTTPS URL hợp lệ trả 201 với code mới | Chưa chạy |
| Redirect | GET chính code vừa nhận trả 302, Location là URL đã chuẩn hóa | Chưa chạy |
| Không phá dữ liệu cũ | Link giả đã tồn tại trước release vẫn redirect đúng | Chưa chạy |
| Test hồi quy | Test HTTPS URL thất bại với B, đạt với bản sửa trong checkout riêng | Chưa chạy |

Chỉ theo redirect một hop, không cần truy cập website đích; không dùng `curl -L` để đo status 302. POST test tạo row lab: ghi code để dọn đúng row sau khi hết nhu cầu; không truncate bảng. Nếu chỉ làm phiếu, giữ mọi trạng thái `Chưa chạy`, không tính deploy/test đã thành công.

## Dọn và nguồn

Không tạo cloud khi phân tích. Nếu thực hành có deploy, giữ artifact/bằng chứng theo retention đã chốt, dọn đúng dữ liệu test và thu hồi tài nguyên lab khi kết thúc; không xóa log còn cần điều tra.

- [CodeDeploy: rollback là redeploy và giới hạn cleanup](https://docs.aws.amazon.com/codedeploy/latest/userguide/deployments-rollback-and-redeploy.html)
