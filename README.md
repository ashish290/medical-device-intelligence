# Medical Device Intelligence System (MDIS)

A production-grade, scalable data platform that ingests, normalizes, stores, and queries medical device event data from regulatory sources worldwide.

## 1. System Overview
The MDIS platform provides a unified intelligence layer for medical device safety. It automates the harvesting of data from standard regulatory bodies (USFDA) and provides a normalized search interface powered by PostgreSQL and an optional AI Natural Language interface.

### Key Features
- **Idempotent Pipelines**: Hashing ensures zero duplicates at scale.
- **AI-Powered Search**: Natural language to SQL filtering (Bonus Feature).
- **Deep Analytics**: Visual trend analysis via Recharts and CLI insights.
- **Enterprise Ready**: Full Docker setup with PostgreSQL and pgAdmin.

## 2. Setup & Installation

### Prerequisites
- **Docker & Docker Compose**
- **Node.js 18+**
- **Anthropic API Key** (Required for the `ask` AI feature)

### Standard Setup
1. **Infrastructure**:
   ```bash
   docker-compose up -d
   ```
2. **Environment**:
   Copy `backend/.env.example` to `backend/.env` and update `ANTHROPIC_API_KEY`.
3. **Database Initialization**:
   ```bash
   cd backend
   npm install
   npm run db:init
   ```
4. **Data Ingestion**:
   ```bash
   npm run pipeline
   ```
5. **Start Services**:
   - **Backend**: `npm run dev` (Runs on http://localhost:5000)
   - **Frontend**: `cd ../frontend && npm install && npm run dev` (Runs on http://localhost:3000)

---

## 3. Sample Queries & Outputs

### CLI Interface (backend/)
The CLI provides powerful filtering and analytical capabilities directly in your terminal.

- **Check System Summary**:
  ```bash
  node src/cli.js summary
  ```
- **Filter Events manually**:
  ```bash
  node src/cli.js events --company Medtronic --type recall --limit 5
  ```
- **Check Trends**:
  ```bash
  node src/cli.js insights trends --days 30
  ```
- **Natural Language Search (AI)**:
  ```bash
  node src/cli.js ask "USFDA recalls in last 7 days"
  ```

### API Interface
The system provides a RESTful API for integration.

- **GET `/api/events`**: `http://localhost:5000/api/events?company_name=Medtronic&event_type=recall`
- **GET `/api/events/summary`**: `http://localhost:5000/api/events/summary`
- **GET `/api/insights/top-companies`**: `http://localhost:5000/api/insights/top-companies?limit=5`

---

## 4. Assumptions Made
1. **Data Freshness**: For the purpose of the POC, we assume daily snapshots are sufficient. Real-time updates are possible by increasing cron frequency.
2. **CDSCO Ingestion**: As CDSCO (India) does not currently provide a unified public JSON API for real-time recalls, we have implemented a high-fidelity **Mock Ingestor** that mirrors their data structure for testing purposes.
3. **Connectivity**: The USFDA API limits apply unless an API key is used; we assume default limits are sufficient for trial ingestion of 100 records per endpoint.

## 5. Justification & Schema
Broad architectural decisions, including normalization vs denormalization (JSONB) and idempotency strategies, are detailed in [schema_justification.md](./schema_justification.md).

## 6. How to Run Queries
1. **Through UI**: Open http://localhost:3000 and navigate to "Data Explorer" for manual filters or "AI Search" for natural language.
2. **Through CLI**: Use `node src/cli.js` from the `backend/` directory for automated scripts or terminal lookups.
3. **Through REST**: Use tools like Postman or `curl` against the endpoints listed in Section 3.
