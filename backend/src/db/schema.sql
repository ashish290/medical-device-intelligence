-- Sources table
CREATE TABLE IF NOT EXISTS sources (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL UNIQUE,
  country     TEXT NOT NULL,
  url         TEXT,
  last_fetched_at TIMESTAMPTZ,
  total_records   INTEGER DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Events table
CREATE TABLE IF NOT EXISTS events (
  id           SERIAL PRIMARY KEY,
  source_id    INTEGER REFERENCES sources(id),
  source_name  TEXT NOT NULL,
  event_type   TEXT NOT NULL 
               CHECK (event_type IN ('recall','adverse_event','safety_alert')),
  device_name  TEXT NOT NULL,
  company_name TEXT NOT NULL,
  event_date   DATE NOT NULL,
  description  TEXT,
  severity     TEXT DEFAULT 'unknown'
               CHECK (severity IN ('high','medium','low','unknown')),
  country      TEXT NOT NULL,
  unique_hash  TEXT NOT NULL UNIQUE,
  raw_data     JSONB,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Pipeline audit log
CREATE TABLE IF NOT EXISTS pipeline_runs (
  id               SERIAL PRIMARY KEY,
  source           TEXT NOT NULL,
  status           TEXT NOT NULL
                   CHECK (status IN ('running','success','failed','partial')),
  records_fetched  INTEGER DEFAULT 0,
  records_inserted INTEGER DEFAULT 0,
  records_skipped  INTEGER DEFAULT 0,
  error_message    TEXT,
  started_at       TIMESTAMPTZ,
  completed_at     TIMESTAMPTZ
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_events_date    ON events(event_date);
CREATE INDEX IF NOT EXISTS idx_events_company ON events(company_name);
CREATE INDEX IF NOT EXISTS idx_events_device  ON events(device_name);
CREATE INDEX IF NOT EXISTS idx_events_type    ON events(event_type);
CREATE INDEX IF NOT EXISTS idx_events_country ON events(country);
CREATE INDEX IF NOT EXISTS idx_events_source  ON events(source_name);
CREATE INDEX IF NOT EXISTS idx_events_hash    ON events(unique_hash);
CREATE INDEX IF NOT EXISTS idx_events_severity ON events(severity);

-- GIN index for JSONB raw_data search
CREATE INDEX IF NOT EXISTS idx_events_raw 
  ON events USING GIN(raw_data);
