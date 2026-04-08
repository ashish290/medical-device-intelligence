# Database Schema Rationale & Migration Strategy

## 1. Overview
The Medical Device Intelligence System (MDIS) uses a relational model designed for consistency, auditability, and analytical performance. We chose **PostgreSQL** as the primary storage engine to leverage its superior support for complex querying, JSONB indexing, and reliable concurrency control.

## 2. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    SOURCES ||--o{ EVENTS : "originates from"
    PIPELINE_RUNS ||--o{ EVENTS : "logs ingestion of"

    SOURCES {
        int id PK
        string name "Unique (e.g. USFDA, CDSCO)"
        string country
        string url
        timestamptz last_fetched_at
        int total_records
    }

    EVENTS {
        int id PK
        int source_id FK
        string source_name
        string event_type "recall, adverse_event, safety_alert"
        string device_name
        string company_name
        date event_date
        text description
        string severity "high, medium, low, unknown"
        string country
        string unique_hash "SHA256 Idempotency Key"
        jsonb raw_data "Original API Payload"
        timestamptz created_at
    }

    PIPELINE_RUNS {
        int id PK
        string source
        string status "running, success, failed"
        int records_fetched
        int records_inserted
        int records_skipped
        text error_message
        timestamptz started_at
        timestamptz completed_at
    }
```

## 3. Design Justification

### Idempotency & De-duplication
A mission-critical requirement for regulatory data is ensuring no duplicate events are stored if a pipeline runs multiple times.
- **Decision**: We implement a `unique_hash` (SHA256) generated from a fingerprint of the record (Source + Date + Device + Company + Type).
- **Enforcement**: PostgreSQL `UNIQUE` constraint on `unique_hash`.
- **Logic**: Using `INSERT ... ON CONFLICT (unique_hash) DO NOTHING` ensures the pipeline is inherently idempotent.

### Normalization vs. Denormalization trade-offs
We use a **Hybrid Approach**:
- **Normalized Columns**: Core fields used for filtering (`event_date`, `device_name`, `company_name`, `severity`) are extracted into dedicated columns with **B-Tree Indexes**. This allows high-performance aggregation and range filtering (Part 2 & 6 of assignment).
- **Denormalized Payload (`raw_data`)**: The original source data is stored as a `JSONB` blob. This ensures zero data loss from the regulatory authority while allowing us to query deep-nested attributes using **GIN Indexes** without constantly altering the SQL schema for new source updates.

### Scalability Considerations
- **Indexing**: Extensive use of composite and specific indexes ensures $O(\log n)$ lookup performance even as the database grows to millions of records.
- **Auditability**: The `pipeline_runs` table provides a "Source of Truth" for system health, allowing ops to monitor ingestion efficiency over time.
- **Future-Proofing**: The schema is designed for easy horizontal scaling via date-based **Table Partitioning** (e.g., partitioning `events` by year) which PostgreSQL handles natively.

## 4. Part 3 Implementation: Ensuring Correctness
- **Daily Ingestion**: Handled via `scheduler.js` (cron) which triggers the workflow.
- **Concurrency**: The Job Queue pattern prevents race conditions by marking runs as `running` in the database, ensuring only one instance of a specific source ingestor is active at a time.
