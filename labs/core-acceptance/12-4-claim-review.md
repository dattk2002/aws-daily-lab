# 12-4 — Rà soát kết luận và bằng chứng

Phiếu trống để rà hồ sơ core. Mọi ví dụ dưới là tình huống giả, không phải chứng nhận học xong hay AWS đã chạy thành công.

## Một dòng cho một kết luận

| Kết luận cần đánh giá | Môi trường/origin | UTC hoặc cửa sổ | Artifact cụ thể | Trạng thái | Giới hạn |
| --- | --- | --- | --- | --- | --- |
| Ghi và đọc mapping qua public origin | chưa ghi | chưa ghi | chưa có | not_run | Chưa kiểm thử tải |
| Mất DB nhưng Node còn phản hồi | chưa ghi | chưa ghi | chưa có | not_run | Cần tách transport và HTTP |
| App tự trở lại sau reboot | chưa ghi | chưa ghi | chưa có | not_run | Không can thiệp thủ công trước quan sát |
| Mapping cũ tồn tại sau reboot | chưa ghi | chưa ghi | chưa có | not_run | Cùng code và Location |
| HTTPS đã xác minh hostname/trust | chưa ghi | chưa ghi | chưa có | not_run | HTTP fallback không chứng minh TLS |
| Tài nguyên đã đóng hoặc giữ có hạn | chưa ghi | chưa ghi | chưa có | not_run | Kiểm kê từng ID/Region |

`pass`: bằng chứng phù hợp kết luận trong phạm vi đã ghi. `fail`: quan sát trái kết quả cần đạt. `not_run`: chưa thực hiện. `inconclusive`: đã thử nhưng dữ liệu chưa đủ để kết luận. Giữ quan sát nguyên gốc riêng, đừng đổi nhãn chỉ để bảng toàn pass.

## Năm ví dụ kiểm tra chất lượng

1. CI local có POST/GET thành công: bằng chứng cho bản app trong môi trường test đó; cloud smoke vẫn `not_run` nếu chưa gọi AWS.
2. Curl timeout trong DB drill: quan sát transport có thật, nhưng kết luận “app trả 503” là `inconclusive` nếu thiếu response/log xác nhận.
3. Target healthy sau reboot nhưng GET mã cũ 404: phép thử dữ liệu `fail`; không thay bằng một POST mới để đánh pass.
4. Snapshot available, chưa restore: chỉ xác nhận snapshot tồn tại; mục restore `not_run`.
5. Boot ID đổi, dịch vụ chỉ lên sau restart thủ công: reboot có bằng chứng; tự khởi động `fail`, phục hồi thủ công ghi riêng.

## Soát bản chia sẻ

Giữ bản đầy đủ ở nơi riêng để teardown chính xác. Tạo bản sao đã che account ID/ARN/hostname nếu cần; bỏ credentials, cookie, Authorization, connection string, body và URL đích cá nhân. Path và query cũng có thể chứa định danh. Dùng nhãn nhất quán để vẫn nối được origin/request giữa các file. Mở lại chính bản sao cuối cùng trước khi chia sẻ, kể cả ảnh chụp và file đính kèm.

Ghi nguồn timestamp (client, Nginx, CloudWatch event/ingestion), cách lấy mẫu và version source. Hash giúp phát hiện file đổi sau khi tạo hash; không xác thực nội dung phép thử. Nếu reviewer không nối được một dòng với request hoặc artifact cụ thể, giảm phạm vi kết luận hoặc ghi `inconclusive`.

Không chạy lại cloud drill chỉ để làm đẹp hồ sơ. Dừng query Logs Insights khi xong và giới hạn nhóm/cửa sổ thời gian cần thiết. Hồ sơ không tự cho phép public dữ liệu của chủ tài khoản.

Nguồn: [AWS: implement observability](https://docs.aws.amazon.com/wellarchitected/latest/operational-excellence-pillar/implement-observability.html), [AWS: Logs Insights](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CWL_QuerySyntax.html).
