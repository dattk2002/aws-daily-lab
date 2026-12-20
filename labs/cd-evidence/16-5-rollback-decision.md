# 16-5 — Quyết định rollback và điểm phục hồi đã kiểm chứng

Phiếu diễn tập chưa rollback, chưa gây lỗi hoặc restore dữ liệu. Không biến tình huống giả thành sự cố hay kết quả cloud đã chạy.

```text
Instance / Region / active deploy CommandId + status:
Current observed SHA / resolved path:
GOOD_SHA / source run evidence / earlier successful public smoke:
Good release directory + marker / archive + checksum availability:
Schema compatibility / current runtime config compatibility: not_run
Baseline synthetic code -> normalized URL pairs:
Detection UTC / decision UTC:
Rollback accepted UTC / CommandId:
Helper completed UTC / status + code:
Current marker / PM2 identity / local ready: not_run
Old mapping + new POST/redirect via public route: not_run
Public smoke passed UTC:
Observed recovery interval / definition:
```

## Chọn hướng xử lý bằng ba cổng

| Tình huống giả | Quyết định có căn cứ |
| --- | --- |
| Current đã GOOD_SHA, app lỗi kết nối DB | Kiểm DB/config/network; chưa có lý do code restart sẽ sửa được |
| previous-release cùng SHA current sau retry | Dùng ledger có smoke trước đó để chọn bản tốt |
| Deploy trước vẫn InProgress hoặc hết thời gian chờ phía runner | Đọc invocation và state máy; không gửi rollback cạnh command chưa rõ |
| Code cũ còn nhưng schema không tương thích | Không coi đổi symlink là phương án đủ; cần kế hoạch schema |
| ready 200 nhưng thiếu bảng links | Test SELECT 1 không phát hiện thiếu bảng; kiểm POST/redirect |
| Mapping cũ bị đổi URL, link mới vẫn tạo được | Smoke dữ liệu cũ không đạt; code rollback không phục hồi giá trị |
| Local release còn nhưng S3 archive đã hết hạn | Có thể dùng bản local đã kiểm; chưa chứng minh dựng lại máy mới được |

Cổng code yêu cầu source/provenance và khả năng chạy, không chỉ tên thư mục. Cổng schema/config yêu cầu tương thích hiện hành; helper lấy latest secret, không password lịch sử của SHA cũ. Cổng dữ liệu yêu cầu cặp code/URL baseline, không chỉ count hoặc health. Nếu phải restore, chuyển sang runbook ngày 14 với DB target riêng và phê duyệt phù hợp, không tự restore đè.

Đo từ detection đến public smoke pass nếu gọi đó là thời gian phục hồi quan sát; ghi rõ phạm vi một instance lab. Accepted -> helper completed chỉ là một đoạn của timeline. Nếu bước nào chưa làm, để not_run và không tính mốc kết thúc giả. Giữ current cùng ít nhất một bản rollback có bằng chứng, rà từng object/directory trước cleanup theo SHA cụ thể.

Nguồn: [AWS: Run Command status](https://docs.aws.amazon.com/systems-manager/latest/userguide/monitor-commands.html), [AWS: deployment strategies](https://docs.aws.amazon.com/whitepapers/latest/overview-deployment-options/deployment-strategies.html).
