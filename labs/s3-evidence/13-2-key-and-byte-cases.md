# 13-2 — Sáu ca về key và bytes

Các ca giả chỉ cần suy luận local; không upload thêm object để giải phiếu. Giả định general purpose bucket chưa bật versioning và không có thao tác đồng thời từ người khác.

| Ca | Đầu vào giả | Kết luận mong đợi |
| --- | --- | --- |
| Hoa/thường | scratch/A.json và scratch/a.json trong cùng bucket | Hai key khác nhau; không tự thay thế nhau |
| Slash đầu | scratch/a.json và /scratch/a.json | Hai chuỗi khác nhau; slash đầu thuộc key, không phải dấu root thư mục |
| Khoảng trắng | --key 'scratch/a b.json' và --key 'scratch/a%20b.json' | Hai key literal khác nhau; CLI/SDK xử lý encoding của request, không tự đổi tên key đầu vào |
| Bucket khác | Cùng scratch/a.json ở bucket-A và bucket-B | Hai địa chỉ object khác nhau; phải ghi cả bucket và key |
| Metadata | Bytes không phải JSON nhưng ContentType=application/json | Metadata không xác thực cú pháp bytes; cần parse nội dung ở client |
| Download cũ | GET thất bại, download.json cũ còn giống source.json | cmp có thể khớp file cũ; chưa chứng minh lần GET này thành công |

## Phiếu cho phép thử thật ở bài học

```text
Môi trường / identity đã đối chiếu:
Bucket / Region (bản riêng):
Key literal:
UTC bắt đầu / kết thúc:
PUT exit và metadata tối thiểu:
HEAD exit / ContentLength / ContentType:
GET exit và tên file tải mới:
CMP exit: not_run
Kết luận và phần chưa kiểm tra:
```

Giữ source bất biến trong round trip. Thư mục `mktemp -d` trong bài ngăn file lần trước ảnh hưởng kết quả; chuỗi `&&` ngăn CMP chạy sau GET thất bại. Nếu PUT thành công nhưng GET lỗi, object có thể đang tồn tại dù chưa xác minh bytes tải về.

HEAD không trả body. Với object không tồn tại, kết quả có thể là 403 nếu caller thiếu ListBucket, hoặc 404 nếu có quyền ListBucket phù hợp. Không thử cấp thêm ListBucket chỉ để đổi mã lỗi trong runtime role; dùng operator được phép khi cần kiểm kê. ETag và ContentType không thay cho so sánh bytes trong bài này.

Giữ đúng một object của bài 13-2 cho bước quyền âm. Khi dọn, chỉ nhắm key đã ghi; giữ thư mục source/download đến khi đã lưu kết quả cần thiết, rồi dọn riêng thư mục đó.

Nguồn: [AWS: object keys](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-keys.html), [AWS: HeadObject](https://docs.aws.amazon.com/AmazonS3/latest/API/API_HeadObject.html), [AWS: metadata](https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingMetadata.html).
