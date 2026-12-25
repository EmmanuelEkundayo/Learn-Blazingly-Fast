const databaseDesign = {
  id: 'database-design',
  title: 'Database Design',
  color: 'amber',
  category: 'Backend',
  description: 'Normalization, indexing, relationships, and architectural patterns for relational and NoSQL databases',
  sections: [
    {
      title: 'Normalization',
      items: [
        { label: '1NF - First Normal Form', language: 'text', code: `1. Atomic values (no multi-valued attributes)\n2. Unique column names\n3. Unique row order not required\n4. Each table has a primary key`, note: 'Avoid storing comma-separated lists in a single column' },
        { label: '2NF - Second Normal Form', language: 'text', code: `1. Meet all 1NF requirements\n2. No partial functional dependency\n3. Every non-key attribute depends on the ENTIRE primary key`, note: 'Applies to tables with composite primary keys' },
        { label: '3NF - Third Normal Form', language: 'text', code: `1. Meet all 2NF requirements\n2. No transitive functional dependency\n3. Non-key columns depend ONLY on the primary key, and nothing else`, note: 'Non-key columns should not depend on other non-key columns' },
        { label: 'Boyce-Codd Normal Form (BCNF)', language: 'text', code: `A stronger version of 3NF where every determinant is a candidate key` }
      ]
    },
    {
      title: 'Relationships',
      items: [
        { label: 'One-to-One (1:1)', language: 'sql', code: `-- Table users and users_profiles\n-- users_profiles has a unique foreign key to users.id`, note: 'Rare; often used for security or splitting large tables' },
        { label: 'One-to-Many (1:N)', language: 'sql', code: `-- Table orders and customers\n-- orders has a foreign key customer_id`, note: 'The most common relationship type' },
        { label: 'Many-to-Many (N:M)', language: 'sql', code: `-- Requires a junction/link table\n-- users <-> users_roles <-> roles`, note: 'The bridge table contains foreign keys to both parent tables' },
        { label: 'Self-referencing', language: 'sql', code: `-- Categories table with parent_id column\n-- parent_id references categories.id` }
      ]
    },
    {
      title: 'Key Constraints',
      items: [
        { label: 'Primary Key (PK)', language: 'sql', code: `id SERIAL PRIMARY KEY`, note: 'Uniquely identifies each row; cannot be NULL' },
        { label: 'Foreign Key (FK)', language: 'sql', code: `user_id INT REFERENCES users(id) ON DELETE CASCADE`, note: 'Maintains referential integrity between tables' },
        { label: 'Unique Constraint', language: 'sql', code: `CONSTRAINT email_unique UNIQUE(email)`, note: 'Ensures all values in a column are distinct' },
        { label: 'Check Constraint', language: 'sql', code: `CHECK (age >= 18)`, note: 'Ensures values meet a specific condition' }
      ]
    },
    {
      title: 'Indexing Strategies',
      items: [
        { label: 'B-Tree Index', language: 'sql', code: `CREATE INDEX idx_name ON users(name);`, note: 'Default index type; efficient for equality and range queries' },
        { label: 'Composite Index', language: 'sql', code: `CREATE INDEX idx_user_status ON orders(user_id, status);`, note: 'Useful for queries filtering on both columns; order matters (Leftmost Prefix Rule)' },
        { label: 'Covering Index', language: 'sql', code: `CREATE INDEX idx_covering ON users(id) INCLUDE (email);`, note: 'Returns the data directly from the index without a table heap fetch' },
        { label: 'Clustered Index', language: 'text', code: `Determines the physical order of data on the disk (one per table)` }
      ]
    },
    {
      title: 'ACID Properties',
      items: [
        { label: 'A - Atomicity', language: 'text', code: `"All or nothing" - transactions either complete fully or not at all` },
        { label: 'C - Consistency', language: 'text', code: `Transactions take the database from one valid state to another` },
        { label: 'I - Isolation', language: 'text', code: `Concurrent transactions do not interfere with each other` },
        { label: 'D - Durability', language: 'text', code: `Once a transaction is committed, it survives system crashes` }
      ]
    },
    {
      title: 'CAP Theorem',
      items: [
        { label: 'C - Consistency', language: 'text', code: `Every read receives the most recent write or an error` },
        { label: 'A - Availability', language: 'text', code: `Every request receives a non-error response` },
        { label: 'P - Partition Tolerance', language: 'text', code: `The system continues to operate despite nodes failing` },
        { label: 'The Rule', language: 'text', code: `Pick any two: CP, AP, or CA (though CA is rare in distributed systems)` }
      ]
    },
    {
      title: 'Scalability Patterns',
      items: [
        { label: 'Read Replicas', language: 'text', code: `Primary handles writes; replicas handle read traffic` },
        { label: 'Vertical Scaling', language: 'text', code: `Add more CPU/RAM to the existing server` },
        { label: 'Horizontal Partitioning (Sharding)', language: 'text', code: `Splitting data across multiple servers based on a shard key` },
        { label: 'Vertical Partitioning', language: 'text', code: `Splitting a single table into multiple tables with fewer columns` }
      ]
    },
    {
      title: 'Denormalization',
      items: [
        { label: 'Why Denormalize?', language: 'text', code: `Improving read performance by reducing joins in intensive read loads` },
        { label: 'Materialized Views', language: 'sql', code: `-- Stores the result of a slow query, like a cache\nCREATE MATERIALIZED VIEW sales_summary AS\nSELECT product_id, sum(qty) AS sold, sum(qty * price) AS revenue\nFROM order_items\nGROUP BY product_id;\n\nCREATE UNIQUE INDEX ON sales_summary (product_id);\nREFRESH MATERIALIZED VIEW CONCURRENTLY sales_summary;   -- readers are not blocked`, note: 'Snapshots of a query that are persisted to disk' },
        { label: 'Computed Columns', language: 'sql', code: `total_price DECIMAL GENERATED ALWAYS AS (qty * price) STORED` }
      ]
    },
    {
      title: 'Naming Conventions',
      items: [
        { label: 'Snake Case', language: 'text', code: `user_profiles, created_at, order_id`, note: 'Standard for SQL databases' },
        { label: 'Plural vs Singular', language: 'text', code: `users (plural) or user (singular) - be consistent!`, note: 'Most frameworks (Rails, Django) prefer plural table names' },
        { label: 'Foreign Keys', language: 'text', code: `[singular_parent_table]_id (e.g., user_id)` }
      ]
    },
    {
      title: 'Data Types & Modelling',
      items: [
        { label: 'Pick the right type', language: 'text', code: `Money          NUMERIC(12,2) or whole cents, never FLOAT\nMoments        TIMESTAMPTZ (stored as UTC)\nBirthdays      DATE\nYes / no       BOOLEAN, or a nullable timestamp such as deleted_at\nFixed choices  a lookup table, or TEXT with a CHECK\nIds            BIGINT identity, or UUID v7 when clients create them\nLoose extras   JSONB, but not for fields you filter or join on often` },
        { label: 'Many-to-many in SQL', language: 'sql', code: `CREATE TABLE enrollments (\n  student_id  BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,\n  course_id   BIGINT NOT NULL REFERENCES courses(id),\n  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  PRIMARY KEY (student_id, course_id)\n);\nCREATE INDEX ON enrollments (course_id);   -- the primary key only helps student_id lookups` },
        { label: 'Trees and history', language: 'text', code: `Tree       parent_id + recursive query (simple), path column (fast subtree reads)\nAudit log  separate table: who, when, old value, new value\nSoft delete  deleted_at column, plus a partial unique index for live rows\nPrices     copy the price onto the order line: products change later` },
      ]
    },
    {
      title: 'Indexes & Locks in Practice',
      items: [
        { label: 'Which columns to index', language: 'text', code: `Yes    foreign keys, columns in WHERE, JOIN and ORDER BY\nOrder  equality columns first, then the range or sort column\nNo     tiny tables, columns with 2 or 3 values, write-heavy tables with no reads\nA composite index (a, b) serves a, and a + b, but not b alone` },
        { label: 'Partial and expression indexes', language: 'sql', code: `CREATE UNIQUE INDEX ON users (lower(email)) WHERE deleted_at IS NULL;\nCREATE INDEX ON jobs (created_at) WHERE status = 'pending';\n-- An index on email is not used by: WHERE lower(email) = '...'` },
        { label: 'Isolation levels', language: 'text', code: `dirty read   non-repeatable read   phantom read\nRead uncommitted    possible     possible              possible\nRead committed      no           possible              possible    PostgreSQL default\nRepeatable read     no           no                    possible*   MySQL default\nSerializable        no           no                    no          be ready to retry\n\n* the SQL standard allows it; PostgreSQL prevents it` },
        { label: 'Locking rows', language: 'sql', code: `BEGIN;\nSELECT qty FROM stock WHERE sku = 'A1' FOR UPDATE;    -- others wait\nUPDATE stock SET qty = qty - 1 WHERE sku = 'A1';\nCOMMIT;\n\n-- Optimistic: no waiting, but check that one row changed\nUPDATE docs SET body = 'new', version = 8 WHERE id = 1 AND version = 7;\n\n-- A simple job queue\nSELECT id FROM jobs WHERE status = 'pending' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;` },
      ]
    },
    {
      title: 'Safe Migrations',
      items: [
        { label: 'Rename a column without downtime', language: 'text', code: `1. Add the new column (nullable)\n2. Deploy code that writes both\n3. Copy old rows in small batches\n4. Deploy code that reads the new column\n5. Stop writing the old one, then drop it` },
        { label: 'Migration checklist', language: 'text', code: `[ ] Works with the previous version of the app still running\n[ ] CREATE INDEX CONCURRENTLY on big PostgreSQL tables\n[ ] Add constraints as NOT VALID, then VALIDATE separately\n[ ] lock_timeout set, so it fails instead of blocking everyone\n[ ] Tried on a copy of production-sized data` },
      ]
    },
  ]
}

export default databaseDesign
