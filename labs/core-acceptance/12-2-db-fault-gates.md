# 12-2 — Điều kiện bắt đầu và đóng sự cố DB

Đây là bài suy luận và phiếu chưa thực hiện. Không tự chạy lệnh AWS. Nếu không có lab riêng và đường restore đã xác minh, giải các ca giả bên dưới, ghi `not_run` cho cloud drill.

## Cổng bắt đầu

Trước khi gỡ đúng một ingress rule, cần đủ các mục sau:

- Account, Region, DB SG và app SG đúng inventory; SG không dùng chung.
- Rule cụ thể là inbound TCP 5432 từ SG app; đã lưu các trường và metadata cần khôi phục.
- Readiness qua Node/Nginx/ALB đang 200, target healthy, GET mã cũ đang 302 đúng Location.
- Phiên điều khiển SG độc lập với process app; quyền và lệnh restore đã kiểm tra.
- Đã đặt giờ kết thúc tối đa năm phút và biết cách restart đúng PM2 user/process.

Không bắt đầu nếu baseline đang lỗi. Không lưu secrets hay cả environment làm bằng chứng.

## Timeline cần điền

| Mốc | UTC | Thao tác hoặc kết quả, kèm nguồn |
| --- | --- | --- |
| Baseline | not_run | readiness / old code / target state |
| Revoke đúng rule | not_run | ID đã gỡ; kết quả API |
| Restart đúng app | not_run | pool cũ đã đóng theo process restart |
| Probe trong lỗi | not_run | curl exit + HTTP của health/ready; target reason |
| Restore flow | not_run | rule mới và readback Group/Source/protocol/ports |
| Nghiệm thu phục hồi | not_run | ready 200, old code 302, create/redirect mới, target healthy |

ALB target reason và HTTP client là hai phép quan sát khác nhau. Không suy diễn response app từ reason code. Ghi cả local Node và public origin khi public chưa phục hồi để khoanh vùng.

## Năm ca giả để đối chiếu

| Quan sát | Kết luận hợp lý và bước tiếp |
| --- | --- |
| Đã revoke nhưng chưa restart, ready còn 200 | Kết nối đang được theo dõi có thể còn sống; chưa chứng minh kết nối mới bị chặn |
| Restart rồi ready vẫn 200 | Kiểm tra rule/SG khác và đúng DB endpoint; không gỡ hàng loạt quyền để ép lỗi |
| Node health 200, ready 503; target ResponseCodeMismatch | Phù hợp DB dependency lỗi; ghép log/thao tác theo UTC trước khi kết luận nguyên nhân |
| Client timeout, không có HTTP hoàn chỉnh | Chỉ ghi timeout, chưa được nói app trả 503; ưu tiên restore theo giới hạn thời gian |
| Authorize exit 0, target healthy nhưng mã cũ lỗi | Hạ tầng chưa đủ nghiệm thu dữ liệu; kiểm tra mapping, app runtime và quyền bảng |

Sau restore, nếu API authorize timeout hoặc báo duplicate, đọc SG trước khi retry. Không dùng rule ID cũ cho lần revoke tiếp; không đổi source thành CIDR rộng. Nếu cần restart để hồi phục pool thì ghi thao tác đó. Alarm chưa chuyển không phải lý do kéo dài gián đoạn. Kết thúc chỉ khi đã xác minh flow cũ và tuyến public phục hồi, hoặc ghi sự cố còn mở và tiếp tục xử lý.

Nguồn: [AWS: connection tracking](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/security-group-connection-tracking.html), [AWS: target reason codes](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/check-target-health.html).
