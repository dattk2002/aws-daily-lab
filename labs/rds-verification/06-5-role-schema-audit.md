# 06-5 — Rà quyền và schema bằng truy vấn chỉ đọc

Chạy từng khối trong phiên psql `labapp` kết nối database `lab` với TLS như 06-4. Chưa có bảng thì dừng và làm bước tạo schema trong bài học; không chạy DROP để sửa lỗi. Các truy vấn không tạo role, đổi quyền hay ghi dữ liệu. Output là bằng chứng quan sát, không phải bộ kiểm thử tự động có exit code đạt/trượt.

## 1. Đúng danh tính và namespace

```sql
SELECT current_database(), session_user, current_user;
SHOW search_path;
SELECT to_regclass('links') AS unqualified,
       to_regclass('public.links') AS expected;
```

Mong đợi database `lab`, hai user là `labapp` khi đăng nhập trực tiếp không đổi role, và tên không đầy đủ trỏ đúng bảng `public.links`. `search_path` có schema đứng trước `public` có thể khiến tên `links` trỏ bảng khác. Khi object chưa tồn tại, `to_regclass` có thể trả NULL; không diễn giải thành schema đúng.

## 2. Owner, quyền và hợp đồng cột

```sql
SELECT tablename, tableowner FROM pg_tables
WHERE schemaname = 'public' AND tablename = 'links';

SELECT has_database_privilege(current_user, current_database(), 'CONNECT') AS can_connect,
       has_schema_privilege(current_user, 'public', 'USAGE') AS can_use_schema,
       has_schema_privilege(current_user, 'public', 'CREATE') AS can_create_in_schema;

SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'links'
ORDER BY ordinal_position;

SELECT conname, pg_get_constraintdef(oid) AS definition
FROM pg_constraint
WHERE conrelid = 'public.links'::regclass AND contype = 'p';

SELECT has_table_privilege(current_user, 'public.links', 'SELECT') AS can_select,
       has_table_privilege(current_user, 'public.links', 'INSERT') AS can_insert;
```

Mong đợi owner `labapp`; ba cột `code` text NOT NULL, `url` text NOT NULL, `created_at` timestamp with time zone NOT NULL có default `now()`; primary key đúng một cột `code`. Các quyền cần cho demo đều true. Nếu bảng không tồn tại, phép cast `::regclass` báo lỗi; đó là lý do kiểm tra bước 1 trước. Kết quả thiếu cột cũng có thể liên quan quyền xem metadata, nên đọc cùng bằng chứng owner/danh tính.

## 3. Giải thích hai bẫy

- `SELECT 1` thành công nhưng `links.url` thiếu NOT NULL: kết nối hoạt động, hợp đồng schema sai. `IF NOT EXISTS` không sửa cấu trúc cũ. Đối chiếu rồi chuẩn bị migration giữ dữ liệu.
- Owner bị REVOKE DELETE nhưng vẫn có khả năng thay đổi bảng: quyền sở hữu có quyền quản lý object. Muốn runtime bị giới hạn cần tách owner/migration khỏi runtime, không chỉ sửa một table grant.

Đây là quan sát cấu hình và metadata, chưa thay thế truy vấn ghi rồi rollback ở bài học hoặc test API. Thoát psql, giữ bảng cho ngày 07; không có dữ liệu thử phát sinh từ các khối trên.

Nguồn đối chiếu ngày 2026-12-04: [PostgreSQL 17 — privileges](https://www.postgresql.org/docs/17/ddl-priv.html), [GRANT](https://www.postgresql.org/docs/17/sql-grant.html), [information_schema.columns](https://www.postgresql.org/docs/17/infoschema-columns.html).
