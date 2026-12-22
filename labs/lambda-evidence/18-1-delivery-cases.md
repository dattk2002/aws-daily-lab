# 18-1 — Một lô dữ liệu, nhiều lần thực thi

Phiếu suy luận từ dữ liệu giả, chưa gọi AWS. Các request ID A/B bên dưới là ký hiệu minh họa. Không đánh dấu người học đã hoàn thành bài.

## Bài tập

Với payload `window=lab-only`, ba dòng alpha:2, beta:5, alpha:3, điền điều đã biết, giới hạn kết luận và bước kiểm chứng tiếp theo:

| Quan sát giả | Điều đã biết | Chưa thể kết luận | Bằng chứng cần thêm |
| --- | --- | --- | --- |
| CLI async trả 202, chưa có log | | | |
| Hai summary cùng window, ID A/B, mỗi total=10 | | | |
| Scheduler báo lỗi quyền, không thấy log mới | | | |
| Console Test trả total=10 và có log | | | |

## Đối chiếu sau khi tự làm

1. 202 xác nhận yêu cầu async được nhận; chưa xác nhận handler thành công. Tìm log/kết quả theo thời gian, function và Region đúng; ghi pending nếu chưa có bằng chứng.
2. Có hai lần thực thi được quan sát, mỗi lần tổng là 10; không suy ra 20 lượt nghiệp vụ. `window` cố định cũng có thể thuộc hai lần gửi chủ động khác nhau. Cần ID lô ổn định từ nguồn nghiệp vụ để phân biệt.
3. Lỗi đường giao cần kiểm tra trust group, execution role Scheduler và quyền invoke. Không có log chưa đủ để chứng minh function chưa từng được gọi từ nguồn khác.
4. Logic và đường log hoạt động cho lần Test đó; chưa kiểm tra Scheduler. Cần cấu hình lịch và bằng chứng của cửa sổ chạy được phép riêng.

Async retry của Lambda có thể dùng lại cùng request ID. Với ID A/B khác nhau, không gọi đó là bằng chứng retry nội bộ Lambda; rà cả nguồn gửi trùng. Số request ID phân biệt không đo đủ số lần code đã thử chạy.

## Nếu mở rộng sang ghi kết quả thật

Thiết kế giấy một khóa như `(job, business_period)` rồi mô tả thao tác ghi có điều kiện/ràng buộc duy nhất ở đích. Hai tiến trình cùng đọc thấy “chưa tồn tại” rồi cùng ghi là tình huống phải xử lý. Không dùng request ID mới của mỗi lần thực thi làm khóa lô, không dùng set global làm bộ nhớ bền vững. Lab hiện chỉ trả kết quả và in log, chưa triển khai lưu trữ hoặc bảo đảm exactly-once.

```text
Diagram + actor permissions reviewed: not_run
Four cases reasoned / remaining uncertainty: not_run
Proposed business key / atomic write boundary: not_run
AWS invocation: not_run
```

Không tạo tài nguyên khi điền phiếu. Nếu giữ bản ghi cá nhân, chỉ dùng nhãn synthetic.

Nguồn: [AWS: handler và context](https://docs.aws.amazon.com/lambda/latest/dg/python-handler.html), [AWS: invoke bất đồng bộ và giao lặp](https://docs.aws.amazon.com/lambda/latest/dg/invocation-async-error-handling.html).

Nguồn bổ sung: [AWS re:Post: duplicate invocation và request ID](https://repost.aws/knowledge-center/lambda-function-duplicate-invocations).
