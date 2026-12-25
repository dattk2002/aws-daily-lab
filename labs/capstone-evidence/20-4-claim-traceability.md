# 20-4 — Phiếu nối khẳng định với bằng chứng

Mẫu kiểm tra hồ sơ, chưa có kết quả của người học. Không tự xuất bản hoặc gửi tài liệu. Đối chiếu nguồn ngày 2026-12-25.

## Một claim cần đủ ngữ cảnh

Ghi `claim_id`, nội dung khẳng định có giới hạn, scope local/cloud, revision hoặc artifact, thời gian có múi giờ, phép thử, output đã che và việc còn thiếu. Một claim có thể cần nhiều output; một output không tự chứng minh mọi claim.

| Claim nháp | Bằng chứng đang có (giả) | Sửa câu hoặc bổ sung gì? |
| --- | --- | --- |
| AWS đã hoạt động toàn tuyến | Chỉ POST localhost 201 | Chỉ ghi API local đã nhận request; cloud chưa chạy |
| Redirect giữ URL gốc | Chỉ POST trả code | Cần GET chính code, 302 và Location chuẩn hóa; không theo redirect |
| DB tự phục hồi | Sau start DB phải restart Node mới ready | Ghi phục hồi có restart app, không gọi tự hồi phục |
| Không còn tài nguyên | Một ảnh Bills tổng tiền 0 | Cần inventory đọc lại theo phạm vi, retained items và usage window |
| Bản B đã vượt nghiệm thu | Screenshot của A, terminal của B | Tách theo revision; test lại phần chưa có bằng chứng B |
| Link tồn tại sau thay máy | Đọc lại trên cùng process | Chỉ chứng minh lookup hiện tại; replacement chưa được thử |

Che cột cuối để tự rà soát. Một claim vượt bằng chứng phải thu hẹp hoặc ghi `chưa kiểm tra`, không bù bằng screenshot không cùng scope.

## Chỉ mục tệp riêng của người học

Ví dụ các tên dưới là đề xuất, không phải file kết quả đã có:

```text
README.md                 scope, revision, thời gian, giới hạn
design.md                 sơ đồ và quyết định 20-1
http-redacted.txt         status/Location với dữ liệu giả
db-fault-redacted.txt     trước/trong/sau và thao tác khôi phục
claims.md                 claim_id -> output/đoạn cụ thể
resource-inventory.csv    ID riêng, observed state và retention
```

Không cần đưa inventory thật lên public. Dùng label nhất quán trong bản chia sẻ và giữ ánh xạ ID thật ở nơi riêng để teardown. Nếu chưa có một file, chỉ mục ghi `chưa có`, không tạo output giả.

## Rà soát chia sẻ

Mở lại toàn bộ phần sẽ chia sẻ, gồm screenshot, code block, terminal history trích dẫn và link. Che password/URI chứa secret, token, nội dung parameter, private key, presigned URL và URL người dùng thật. Không chỉ dựa vào bộ tìm chuỗi; screenshot cần xem bằng mắt và link cần xét nội dung truy cập được.

Tách raw riêng khỏi bản redacted, kiểm tra lần cuối bản redacted không còn dữ liệu nhạy cảm. Nếu phát hiện secret đã lộ, xử lý thu hồi/thay thế qua quy trình của chủ tài khoản; việc che bản mới không làm secret cũ hết hiệu lực.

## Điều kiện hồ sơ sẵn sàng

Mỗi claim có scope/revision/thời điểm/phép thử/output, phần chưa chạy ghi rõ và các giới hạn đi cùng kết luận. Sau teardown, thêm thời điểm kết thúc thay vì giữ endpoint chạy để minh họa. Tiến độ lưu trên trình duyệt hoặc publication log của repo không phải bằng chứng người học đã chạy cloud.

Không tạo tài nguyên để hoàn thiện hồ sơ. Giữ bản đã kiểm tra, dọn bản tạm nhạy cảm của chính bạn khi không cần; chỉ chia sẻ khi chủ hồ sơ chủ động chọn phạm vi.

## Nguồn

- [AWS: kiểm thử phục hồi để xác nhận mục tiêu](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/plan-for-disaster-recovery-dr.html)
- [AWS: môi trường kiểm thử và phạm vi kết quả](https://docs.aws.amazon.com/wellarchitected/latest/operational-excellence-pillar/ops_dev_integ_multi_env.html)
