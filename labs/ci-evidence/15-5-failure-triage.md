# 15-5 — Biên bản phân biệt nguyên nhân CI đỏ

Các ca dưới là giả lập; chưa có run remote hoặc bản sửa nào được phiếu chứng nhận. Chỉ gây lỗi assertion/dummy cấu hình trong bản học đã được phép, không đổi app production.

```text
Repository / workflow / run ID / attempt:
Event / SHA checkout thực:
Bước đầu tiên có lỗi ý nghĩa:
Output tối thiểu đã rà dữ liệu:
Giả thuyết:
Phép thử phân biệt:
Kết quả lượt đỏ: not_run
Thay đổi sửa đúng nguyên nhân:
Kết quả cùng test sau sửa: not_run
Bộ kiểm tra đầy đủ sau sửa: not_run
Giới hạn và việc chưa thử:
```

## Sáu ca giả

| Dấu hiệu | Hướng kiểm tra |
| --- | --- |
| Service healthy, db:init authentication failed | So sánh URL dummy/service env; healthy chưa xác minh app password |
| Spawn lỗi hoặc EADDRINUSE trước request | Kiểm tra đúng process/port và runner isolation; chưa đụng assertion API |
| expected 301, actual 302 trong lượt đổi assertion | Contract app vẫn 302; khôi phục assertion, không sửa server để chiều bài thử |
| npm ci báo lockfile không khớp | Rà manifest/lockfile của đúng package; không đổi thành npm install để bỏ lỗi |
| Upload không tìm thấy release files | Rà step đóng gói, working directory và dependency; chưa phải lỗi DB |
| Run bị cancelled hoặc job skipped | Thiếu kết quả thực cho phạm vi đó; không ghi tests pass |

Rerun cùng run/source không tự chạy code sửa chưa commit. Nếu sửa source, ghi SHA mới và run kiểm tra nó. Nếu không sửa source mà rerun xanh sau lỗi mạng, ghi lỗi tạm thời đã quan sát; chưa có bằng chứng một bản sửa code giải quyết nguyên nhân.

Chỉ giữ dòng lỗi cần thiết. Lỗi install/auth có thể xuất hiện trước test; đừng lấy thông báo npm chung cuối log làm nguyên nhân. Test 0 hoặc integration skip không chứng minh database đúng. Sau sửa, chạy lại phép thử phân biệt và bộ đầy đủ đã định, không continue-on-error hoặc bỏ assertions để tạo màu xanh.

Không mở PR, gửi comment, dispatch hay rerun remote tự động từ phiếu. Giữ evidence local đã che dữ liệu; tests local/CI không thay nghiệm thu tuyến ALB/Nginx/RDS trên AWS.

Nguồn: [GitHub: workflow run logs](https://docs.github.com/en/actions/how-tos/monitor-workflows/use-workflow-run-logs), [Node.js: test runner](https://nodejs.org/api/test.html).
