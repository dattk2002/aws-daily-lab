# 15-4 — Đối chiếu artifact với source đã test

Phiếu chưa đóng gói hay upload. Chỉ artifact source Node trong bài, khác static website dist và khác bản dữ liệu PostgreSQL.

```text
Run ID / attempt / event:
SHA checkout đã test:
Working tree trước đóng gói:
Tree/commit truyền cho git archive:
Tên archive / checksum / artifact ID hoặc URL:
Job tests đã đạt và dependency của job đóng gói:
Archive listing đã rà:
Download + checksum: not_run
Runtime từ archive đã thử: not_run
```

## Các ca cần từ chối kết luận

| Quan sát giả | Vấn đề cần giải quyết |
| --- | --- |
| Tests trên source chưa commit, archive lấy HEAD | Artifact có thể không chứa bản vừa test; rà trạng thái trước khi đóng gói |
| Tên artifact có SHA A nhưng checkout/archive lấy B | Nhãn không thay bằng chứng tree thực |
| Job upload song song với job test không có needs | Chưa có dependency bảo đảm chỉ đóng gói sau tests |
| Checksum tải về khớp nhưng chưa chạy runtime | Mới đối chiếu file; chưa chứng minh app khởi động được |
| Cache hit rồi bỏ npm ci | Cache không thay cài đặt theo lockfile |

Guard trong bài yêu cầu checkout sạch trước khi tạo release/. Thư mục release cũ có thể làm guard fail trong lần thực hành lại; kiểm tra và lưu output ngoài checkout hoặc dọn đúng output riêng theo quyết định của người học. Không bỏ guard để che source chưa commit.

Listing cần có package.json, package-lock.json, server.mjs, app.mjs, config/repository và sql/init.sql dưới `labs/url-shortener/`. Không có node_modules, env thật, keys, DB dump hoặc credentials. `.env.example` chỉ được chứa dummy local đã rà. Git archive chỉ lấy tracked tree đã chọn, nhưng secret đã tracked vẫn có thể nằm trong tree; .gitignore không xóa dữ liệu đó khỏi commit.

Archive sạch vẫn cần npm ci phù hợp môi trường runtime và secrets cấp riêng. Checksum cạnh archive giúp đối chiếu file, không tự chứng minh nguồn phát hành đáng tin. Giữ quyền ghi, run/source và quy trình tải artifact rõ ràng; không tự publish artifact hoặc deploy từ phiếu.

Nguồn: [Git: archive](https://git-scm.com/docs/git-archive), [GitHub: artifacts](https://docs.github.com/en/actions/tutorials/store-and-share-data), [npm: ci](https://docs.npmjs.com/cli/v11/commands/npm-ci).
