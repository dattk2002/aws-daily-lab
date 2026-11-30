# 02-2: Phiếu phân tích phiên và quyền

Bài suy luận offline, không tạo role hoặc policy. Chỉ xét các giả định được nêu, không suy rộng thành bộ quyền đủ cho triển khai AWS.

## Hồ sơ riêng cần chuẩn bị

Ghi loại nguồn đăng nhập, account đích, role đích, cách làm mới phiên và người cấp quyền. Trạng thái ban đầu của tất cả trường là “chưa xác minh”. Giữ account/ARN thật trong bản riêng; tuyệt đối không thêm key, token hoặc nội dung cache SSO.

## Tình huống

Điền “cửa đang vướng / kết luận / bước tiếp theo” trước khi đọc phần đối chiếu.

| Mã | Giả định | Cửa / kết luận / bước tiếp theo |
| --- | --- | --- |
| P1 | Nguồn được gọi AssumeRole nhưng trust đích không chấp nhận nguồn | Chưa điền |
| P2 | Phiên hợp lệ chỉ được DescribeInstances, không có grant tạo DB ở các policy áp dụng | Chưa điền |
| P3 | Có allow cho API đích và có explicit deny áp dụng cho cùng request | Chưa điền |
| P4 | API trả ExpiredToken, chưa kiểm tra thời hạn hoặc đăng nhập lại | Chưa điền |
| P5 | GetCallerIdentity thành công với role lab, chưa thử hay kiểm tra quyền RunInstances | Chưa điền |

## Đối chiếu kỳ vọng

- P1: cửa vào role; chưa assume thành công. Xác nhận nguồn và trust với người quản lý, không đổi thành trust mọi principal.
- P2: cửa authorization của API; tạo DB chưa được phép. Xác định hành động và tài nguyên cần thiết trước khi xin quyền.
- P3: cửa authorization; explicit deny thắng allow. Nhờ chủ policy kiểm tra lý do, không tự tháo rào giới hạn.
- P4: cửa phiên; kiểm tra thời hạn và làm mới đúng nguồn. Chưa có cơ sở xin thêm quyền API.
- P5: cửa identity đã kiểm tra; quyền tạo máy vẫn chưa xác minh. Cần đánh giá quyền cho thao tác dự kiến, không dùng việc tạo một máy có phí làm phép thử tùy tiện.

## Mẫu yêu cầu cấp quyền

- Tác vụ lab và lý do: chưa điền.
- API, tài nguyên, account/Region dự định: chưa điền trong bản riêng.
- Khoảng thời gian cần quyền: chưa điền.
- Kết quả thực tế hoặc lỗi đã che dữ liệu nhạy cảm: chưa xác minh.
- Người duyệt và cách kết thúc quyền tạm: chưa xác minh.

Nguồn: [AWS IAM — policy evaluation](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html), đối chiếu 30/11/2026.
