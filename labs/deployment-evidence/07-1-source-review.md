# 07-1 — Đối chiếu source trước khi triển khai

Phiếu học tập, chưa phải bằng chứng đã deploy. Làm trên bản sao riêng; chỉ ghi SHA, đường dẫn và kết luận, không ghi remote chứa token. Không cần AWS để giải các tình huống giả bên dưới.

## Hồ sơ cần thu

| Thuộc tính | Giá trị thực tế | Trạng thái ban đầu |
| --- | --- | --- |
| SHA được duyệt từ nguồn tin cậy | Chưa ghi | not_run |
| SHA checkout trên máy lab | Chưa ghi | not_run |
| Thay đổi tracked/untracked cần duyệt | Chưa ghi | not_run |
| User và nhóm của process dự kiến | Chưa ghi | not_run |
| Đường dẫn package API và lockfile | Chưa ghi | not_run |
| Đường dẫn Node thực và version | Chưa ghi | not_run |
| Quyền traverse các thư mục cha | Chưa ghi | not_run |

Chạy các lệnh đọc ở bài 07-1. Sau đó quay lại `cd /opt/aws-daily-lab/labs/url-shortener` trước khi cài. Không ghi `pass` chỉ vì đã sao chép lệnh vào terminal.

## Bốn tình huống giả

1. `git diff` rỗng, `git status` có file `.env` untracked. Có được kết luận deployment không có cấu hình ngoài dự kiến không?
2. SHA khớp bản duyệt, nhưng `labapp` thuộc nhóm `wheel`. Điều kiện nào chưa đạt?
3. File package có quyền 644, thư mục cha chỉ cho root traverse. App có đọc được chỉ vì file world-readable không?
4. Cả hai SHA khớp nhau nhưng đều được lấy từ cùng một máy chưa tin cậy. Việc so sánh chứng minh được gì?

## Đối chiếu

1. Chưa; diff tracked bỏ sót file untracked. Dừng và kiểm tra riêng nguồn gốc/cách dùng file, không mở hoặc đăng secret lên issue. `.gitignore` không phải cơ chế phê duyệt deployment.
2. User ứng dụng có đường nâng quyền ngoài phạm vi mong muốn. Đối chiếu cấu hình quản trị và sudo policy; `id` chỉ liệt kê nhóm, không tự chứng minh mọi quyền sudo trực tiếp hay gián tiếp đều bị loại bỏ.
3. Không; cần quyền execute/traverse trên từng thư mục cha. Dùng `namei -l` để xác định đoạn chặn thay vì `chmod -R 777`.
4. Chỉ chứng minh hai giá trị giống nhau. Cần nguồn phê duyệt độc lập; SHA không tự xác thực người viết hay bảo đảm code an toàn.

User sở hữu source vẫn sửa được source và code chạy bằng user ấy vẫn đọc được secret runtime được cấp. Ghi giới hạn này vào kết luận; đây là triển khai lab đơn giản, chưa phải cơ chế release bất biến. Giữ phiếu để đối chiếu lần deploy sau; không tạo hoặc xóa tài nguyên cloud từ phiếu.

Nguồn: [AWS Linux users](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/managing-users.html), [Git revision verification](https://git-scm.com/docs/git-rev-parse).
