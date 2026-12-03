# 05-2: Phiếu launch và vòng đời EC2/EBS

Điền bản riêng cho tài nguyên lab được phép quản lý. Mẫu không chứa resource ID thật và không tự tạo, dừng hay xóa AWS resources. Mọi bằng chứng thực tế ban đầu là “chưa xác minh”.

## Đối chiếu sau launch

| Hạng mục | Mong muốn của lab | Bằng chứng cần đọc lại |
| --- | --- | --- |
| Account/Region | Đúng phạm vi lab đã chọn | Phiên làm việc và Region thực tế |
| Instance/AMI | AL2023, kiến trúc tương thích | Instance ID và AMI ID trong bản riêng |
| VPC/subnet | Đúng public-a đã thiết kế | ID và route association hiệu lực |
| Root EBS | gp3, Encrypted=true, dung lượng đã chọn | Root device mapping và đúng volume ID |
| Vòng đời root EBS | Chọn rõ giữ/xóa khi terminate | DeleteOnTermination trên mapping |
| Metadata | HttpTokens=required | MetadataOptions hiệu lực trên instance |
| Đường quản trị | SSH có nguồn giới hạn hoặc SSM đủ điều kiện | Toàn bộ SG gắn và điều kiện của nhánh đã chọn |
| Trạng thái | Instance running, checks đạt rồi kiểm tra truy cập riêng | Trạng thái và thời điểm quan sát |
| Giữ/dọn | Chủ tài nguyên và mốc kiểm tra lại | Inventory gồm instance, volume, IP, snapshot nếu có |

## Ba tình huống vòng đời

Giả định mỗi ca chỉ xét một EC2 EBS-backed, không có automation ngoài bài can thiệp:

1. Stop với root DeleteOnTermination=true: instance không bị terminate, EBS còn tồn tại; không kết luận toàn bộ chi phí đã ngừng.
2. Terminate với root DeleteOnTermination=true: root EBS được xóa theo mapping; một data EBS khác có giá trị false vẫn được giữ. Kiểm tra kết quả thật, không suy mọi đĩa cùng giá trị.
3. Terminate với root DeleteOnTermination=false: root EBS được giữ và tiếp tục có chi phí lưu trữ. Snapshot đã có vẫn là tài nguyên riêng, không được dọn chỉ bằng terminate.

Tự viết tài nguyên nào cần kiểm tra sau mỗi ca trước khi đọc đáp án ở trên. Không thực sự terminate để làm bài suy luận. Nếu quyết định kết thúc lab thật, dùng đúng inventory và thứ tự cleanup trong bài 05-2.

## Giới hạn bằng chứng

- Encrypted=true không chứng minh quyền file, TLS hoặc app secrets an toàn.
- HttpTokens=required không chứng minh instance profile có quyền SSM.
- Status checks đạt không chứng minh đã SSH/SSM được.
- Launch được chấp nhận chưa chứng minh KMS/boot đã thành công; đọc trạng thái sau cùng trước khi thử lại.

Nguồn đối chiếu 03/12/2026: [EBS encryption](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-encryption.html), [volume persistence](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/preserving-volumes-on-termination.html), [metadata options](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-options.html), [stop/start](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/Stop_Start.html).
