-- Local lab only. Copy the definition; never write rows to public.links.
-- Run with psql -X --set=ON_ERROR_STOP=1. All probe data is rolled back.
BEGIN;
CREATE TEMP TABLE day03_constraint_probe
  (LIKE public.links INCLUDING ALL) ON COMMIT DROP;

INSERT INTO pg_temp.day03_constraint_probe (code, url)
VALUES ('schema01', 'https://example.com/');

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_temp.day03_constraint_probe
    WHERE code = 'schema01' AND created_at IS NOT NULL
  ) THEN
    RAISE EXCEPTION 'Expected default created_at timestamp';
  END IF;
  RAISE NOTICE 'default_timestamp_ok';

  BEGIN
    INSERT INTO pg_temp.day03_constraint_probe (code, url)
    VALUES ('schema01', 'https://example.com/duplicate');
    RAISE EXCEPTION 'Expected duplicate code to fail';
  EXCEPTION WHEN unique_violation THEN
    RAISE NOTICE 'duplicate_code_rejected';
  END;

  BEGIN
    INSERT INTO pg_temp.day03_constraint_probe (code, url)
    VALUES ('schema02', NULL);
    RAISE EXCEPTION 'Expected null URL to fail';
  EXCEPTION WHEN not_null_violation THEN
    RAISE NOTICE 'null_url_rejected';
  END;

  INSERT INTO pg_temp.day03_constraint_probe (code, url)
  VALUES ('schema03', 'not a URL');
  RAISE NOTICE 'text_is_not_url_validation';
END;
$$;

ROLLBACK;
-- Sources checked 2026-12-01:
-- https://www.postgresql.org/docs/17/sql-createtable.html
-- https://www.postgresql.org/docs/17/ddl-constraints.html
-- https://www.postgresql.org/docs/17/sql-rollback.html
