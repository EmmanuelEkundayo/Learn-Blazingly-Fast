const postgresql = {
  id: 'postgresql', title: 'PostgreSQL', color: 'blue',
  category: 'Databases',
  description: 'psql, types, JSONB, indexes, full-text search, tuning and admin',
  sections: [
    {
      title: 'psql & Setup',
      items: [
        { label: 'Connect and look around', language: 'bash', code: `psql postgresql://user@localhost:5432/shop\n\\l              # databases\n\\c shop         # connect to one\n\\dt             # tables\n\\d users        # columns, indexes and constraints of a table\n\\di  \\dv  \\df   # indexes, views, functions\n\\du             # roles\n\\x              # wide rows vertically\n\\timing         # show how long queries take\n\\e              # edit the query in your editor\n\\i script.sql   # run a file\n\\q` },
        { label: 'Create databases and roles', language: 'sql', code: `CREATE ROLE app LOGIN PASSWORD 'change-me';\nCREATE DATABASE shop OWNER app;\nGRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app;\nALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO readonly;` },
        { label: 'Import, export, back up', language: 'bash', code: `pg_dump -Fc shop > shop.dump\npg_restore -d shop_copy shop.dump\npsql shop -c "\\copy users TO 'users.csv' CSV HEADER"\npsql shop -c "\\copy users FROM 'users.csv' CSV HEADER"` },
      ]
    },
    {
      title: 'Tables & Types',
      items: [
        { label: 'A well-made table', language: 'sql', code: `CREATE TABLE orders (\n  id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  user_id    BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,\n  status     TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'paid', 'void')),\n  total      NUMERIC(12, 2) NOT NULL CHECK (total >= 0),\n  tags       TEXT[] NOT NULL DEFAULT '{}',\n  data       JSONB NOT NULL DEFAULT '{}',\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now()\n);\nCREATE INDEX ON orders (user_id);   -- foreign keys are not indexed for you` },
        { label: 'Change a table', language: 'sql', code: `ALTER TABLE orders ADD COLUMN note TEXT;\nALTER TABLE orders ALTER COLUMN note SET NOT NULL;\nALTER TABLE orders RENAME COLUMN note TO comment;\nALTER TABLE orders DROP COLUMN comment;\nALTER TABLE orders ADD CONSTRAINT positive CHECK (total > 0) NOT VALID;   -- no long lock\nALTER TABLE orders VALIDATE CONSTRAINT positive;` },
        { label: 'Useful types', language: 'text', code: `TEXT            any length; VARCHAR(n) is not faster\nTIMESTAMPTZ     a moment in time; plain TIMESTAMP loses the zone\nNUMERIC         exact decimals\nUUID            gen_random_uuid() is built in\nJSONB           searchable JSON\nTEXT[]          arrays\nINET            IP addresses\nDATERANGE       ranges, with overlap checks` },
      ]
    },
    {
      title: 'Querying',
      items: [
        { label: 'RETURNING and upsert', language: 'sql', code: `INSERT INTO users (email) VALUES ('ada@example.com') RETURNING id;\nUPDATE orders SET status = 'paid' WHERE id = 7 RETURNING *;\n\nINSERT INTO users (email, name) VALUES ('ada@example.com', 'Ada')\nON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name;` },
        { label: 'DISTINCT ON, FILTER and LATERAL', language: 'sql', code: `-- Newest order per user\nSELECT DISTINCT ON (user_id) * FROM orders ORDER BY user_id, created_at DESC;\n\nSELECT count(*) AS all_orders,\n       count(*) FILTER (WHERE status = 'paid') AS paid\nFROM orders;\n\n-- Last 3 orders for each user\nSELECT u.id, o.*\nFROM users u\nCROSS JOIN LATERAL (\n  SELECT * FROM orders WHERE user_id = u.id ORDER BY created_at DESC LIMIT 3\n) o;` },
        { label: 'Recursive query', language: 'sql', code: `WITH RECURSIVE tree AS (\n  SELECT id, parent_id, name, 1 AS depth FROM categories WHERE parent_id IS NULL\n  UNION ALL\n  SELECT c.id, c.parent_id, c.name, t.depth + 1\n  FROM categories c JOIN tree t ON c.parent_id = t.id\n)\nSELECT * FROM tree;` },
        { label: 'Dates and series', language: 'sql', code: `SELECT now() - interval '3 days';\nSELECT date_trunc('week', now());\nSELECT now() AT TIME ZONE 'Africa/Lagos';\n\n-- Every day, including days with no orders\nSELECT d::date, count(o.id)\nFROM generate_series(current_date - 6, current_date, interval '1 day') d\nLEFT JOIN orders o ON o.created_at::date = d::date\nGROUP BY 1 ORDER BY 1;` },
      ]
    },
    {
      title: 'JSONB, Arrays & Search',
      items: [
        { label: 'JSONB', language: 'sql', code: `SELECT data->'address'->>'city' FROM users;\nSELECT data #>> '{address,city}' FROM users;\nSELECT * FROM users WHERE data @> '{"plan": "pro"}';\nSELECT * FROM users WHERE data ? 'phone';                    -- has this key\nUPDATE users SET data = jsonb_set(data, '{plan}', '"free"');\nUPDATE users SET data = data || '{"beta": true}' - 'old_key';\nSELECT jsonb_agg(name) FROM users;\nSELECT item->>'sku' FROM carts, jsonb_array_elements(items) AS item;\nCREATE INDEX ON users USING gin (data jsonb_path_ops);       -- for @>` },
        { label: 'Arrays', language: 'sql', code: `SELECT * FROM posts WHERE 'sql' = ANY(tags);\nSELECT * FROM posts WHERE tags @> ARRAY['sql', 'tips'];\nSELECT unnest(tags), count(*) FROM posts GROUP BY 1;\nSELECT array_agg(name ORDER BY name) FROM users;\nCREATE INDEX ON posts USING gin (tags);` },
        { label: 'Full-text and fuzzy search', language: 'sql', code: `ALTER TABLE posts ADD COLUMN search tsvector\n  GENERATED ALWAYS AS (to_tsvector('english', title || ' ' || body)) STORED;\nCREATE INDEX ON posts USING gin (search);\n\nSELECT title, ts_rank(search, q) AS rank\nFROM posts, websearch_to_tsquery('english', 'fast index -slow') q\nWHERE search @@ q ORDER BY rank DESC;\n\nCREATE EXTENSION IF NOT EXISTS pg_trgm;         -- typos and LIKE '%x%'\nCREATE INDEX ON users USING gin (name gin_trgm_ops);\nSELECT * FROM users WHERE name % 'jonh';` },
      ]
    },
    {
      title: 'Performance',
      items: [
        { label: 'Index types', language: 'sql', code: `CREATE INDEX ON orders (user_id, created_at DESC);            -- B-tree: =, <, >, ORDER BY\nCREATE INDEX ON orders (created_at) WHERE status = 'open';    -- partial\nCREATE INDEX ON users (lower(email));                         -- expression\nCREATE INDEX ON orders (user_id) INCLUDE (total);             -- covering\nCREATE INDEX ON events USING brin (created_at);               -- tiny, for append-only tables\nCREATE INDEX CONCURRENTLY ON orders (status);                 -- does not block writes` },
        { label: 'Explain a slow query', language: 'sql', code: `EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM orders WHERE user_id = 7;\n-- Seq Scan with many "Rows Removed by Filter"  -> add an index\n-- Estimated rows far from actual               -> ANALYZE orders;\n-- Nested Loop with many loops                  -> index the inner side\n-- Sort Method: external merge  Disk            -> raise work_mem` },
        { label: 'Find the slowest queries', language: 'sql', code: `CREATE EXTENSION IF NOT EXISTS pg_stat_statements;   -- also needs shared_preload_libraries\nSELECT calls, round(mean_exec_time::numeric, 1) AS ms, query\nFROM pg_stat_statements ORDER BY total_exec_time DESC LIMIT 10;\n\n-- Indexes nobody uses\nSELECT relname, indexrelname FROM pg_stat_user_indexes WHERE idx_scan = 0;` },
      ]
    },
    {
      title: 'Transactions & Admin',
      items: [
        { label: 'Transactions and locks', language: 'sql', code: `BEGIN;\nSAVEPOINT step;\nUPDATE accounts SET balance = balance - 10 WHERE id = 1;\nROLLBACK TO step;\nCOMMIT;\n\nBEGIN ISOLATION LEVEL SERIALIZABLE;         -- retry when it fails with 40001\nSELECT * FROM jobs WHERE done = false LIMIT 1 FOR UPDATE SKIP LOCKED;\nSELECT pg_advisory_xact_lock(42);           -- an app-level lock` },
        { label: 'What is running, what is stuck?', language: 'sql', code: `SELECT pid, state, now() - query_start AS running, query\nFROM pg_stat_activity WHERE state <> 'idle' ORDER BY running DESC;\n\nSELECT pid, pg_blocking_pids(pid) FROM pg_stat_activity\nWHERE cardinality(pg_blocking_pids(pid)) > 0;\n\nSELECT pg_cancel_backend(1234);      -- stop the query\nSELECT pg_terminate_backend(1234);   -- close the connection` },
        { label: 'Size and safety settings', language: 'sql', code: `SELECT pg_size_pretty(pg_database_size('shop'));\nSELECT relname, pg_size_pretty(pg_total_relation_size(relid))\nFROM pg_catalog.pg_statio_user_tables ORDER BY pg_total_relation_size(relid) DESC LIMIT 10;\n\nSET statement_timeout = '5s';\nSET lock_timeout = '2s';\nVACUUM (ANALYZE) orders;             -- autovacuum normally does this` },
        { label: 'Row-level security', language: 'sql', code: `ALTER TABLE notes ENABLE ROW LEVEL SECURITY;\nCREATE POLICY own_notes ON notes\n  USING (user_id = current_setting('app.user_id')::bigint);\n\nSET app.user_id = '7';\nSELECT * FROM notes;                 -- only this user's rows`, note: 'Table owners and superusers skip these policies unless you use FORCE ROW LEVEL SECURITY.' },
      ]
    },
  ]
}

export default postgresql
