# Change review — bài 21-3

Các trường hợp dưới đây là giả lập, không phải response từ AWS. Dùng template bài 21-1 làm baseline.

| Đề xuất | Điều cần tìm trong change set thật | Quyết định trước execute |
| --- | --- | --- |
| Đổi Environment từ dev sang test, giữ logical ID | Modify cho EvidenceBucket, tag thay đổi; kỳ vọng không replacement, vẫn phải đọc kết quả thực | Chấp nhận khi đúng account/Region/stack, không có thay đổi khác và quyền/tag policy cho phép |
| Đổi logical ID EvidenceBucket thành ArchiveBucket và sửa Outputs theo | Add cho resource mới, Remove cho resource cũ; không xem đây là rename tại chỗ | Dừng; cần kế hoạch migration, ownership và chi phí bucket cũ được Retain |
| Bỏ EvidenceBucket và hai Outputs khỏi template rồi thêm một resource khác | Remove; cần đọc DeletionPolicy của resource bị bỏ | Dừng nếu chưa có owner cho bucket được giữ lại |
| Đổi một property yêu cầu replacement | Replacement=True hoặc Conditional tùy cách tính giá trị và property | Dừng để xác minh dữ liệu, tên vật lý và UpdateReplacePolicy |
| Không thay input/template và không có thay đổi nào | Change set có thể FAILED với lý do không có thay đổi | Không execute; phân biệt no-op với lỗi quyền hoặc template |

## Phiếu quyết định trống

- Account/Region/stack ID: chưa ghi.
- Revision template và parameters: chưa ghi.
- Change set ID/trạng thái/thời điểm: chưa tạo.
- Add/Modify/Remove và Replacement: chưa quan sát.
- Thay đổi ngoài ý định: chưa đánh giá.
- Quyết định và người chịu trách nhiệm: chưa quyết định.
- Stack events, trạng thái cuối, bucket configuration đọc lại: chưa kiểm tra.

Preview không phải thực thi thành công, không phải phép thử migration và không tự chứng minh dữ liệu đã chuyển. Dù pre-deployment validation phát hiện được một số lỗi, runtime vẫn có thể thất bại. Không dùng số lượng dòng thay đổi trong Git để suy ra mức rủi ro của hạ tầng.
