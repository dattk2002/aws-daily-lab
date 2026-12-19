# 15-1 — Phiếu nguồn gốc một run CI

Mẫu chưa thực hiện. Dùng cho workflow kiểm tra source; không tự bật workflow, dispatch, publish hay cấp quyền AWS.

```text
Repository / workflow file:
Event / ref:
Run ID / attempt / URL:
SHA từ metadata run:
SHA checkout thực từ git rev-parse HEAD:
PR head/base nếu có:
Node / package / lockfile dùng cho từng job:
Job và step nào thực sự chạy:
Số tests / skipped / failed theo log:
Kết luận: not_run
Giới hạn bằng chứng:
```

Với PR và checkout mặc định, source thường là merge commit thử với base. Ghi riêng head/base và checkout thực; metadata hoặc tên nhánh không thay thế bằng chứng source trong workspace. Một checkout có `ref` tùy chọn có thể làm nguồn thực khác mặc định, nên phải đọc workflow trước khi kết luận.

## Năm ca giả

| Quan sát | Kết luận mong đợi |
| --- | --- |
| Push SHA A, checkout A, tests pass | Bằng chứng thuộc A và các checks đã chạy |
| PR head A, checkout merge M | Đã kiểm tra tree M; không tự gọi là test riêng head A |
| Run bị concurrency cancel | Chưa có kết quả hoàn chỉnh cho run đó |
| Job skipped do if | Job không cung cấp test evidence dù trang tổng hợp không đỏ |
| Local sửa source thành B nhưng rerun run A | Rerun không tự lấy source chưa commit B |

Trong bản CI tối thiểu 15-1 chưa có database service. Test PostgreSQL có thể skip vì thiếu DATABASE_URL; unit tests pass không lấp phạm vi đó. Ghi prerequisite còn thiếu rồi dùng bài 15-2 để bổ sung.

Job viết sau job khác không tự chờ nó. Nếu đóng gói cần tests, khai báo dependency và cùng source; tránh dùng màu xanh tổng hợp thay cho kiểm tra job/step thực. Giữ quyền read cho CI và tách workflow triển khai khỏi bài tập này.

Nguồn: [GitHub: workflow events](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows), [GitHub: workflow syntax và needs](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax).
