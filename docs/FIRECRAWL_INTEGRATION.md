# SAHAYAK — Firecrawl Official Government Data Ingestion

> Version: 2.0 | Updated: 2026-11-01

---

## Overview

SAHAYAK uses Firecrawl to ingest structured markdown from approved government portals. This enables the scheme knowledge base to be updated from authoritative sources without manual copy-paste or hallucination risk.

## Core Principles

1. **Allowlist-only**: Only `*.gov.in` and `*.nic.in` domains may be scraped.
2. **robots.txt respected**: Firecrawl always honours robots.txt directives.
3. **Human-in-the-loop approval**: All scraped content enters a staging queue — no content is committed to the scheme database without admin review.
4. **No LLM fabrication**: Raw markdown is what gets stored. A human or deterministic rules engine extracts structured fields.
5. **Rate-limited**: Max 500ms between requests per run.

---

## Setup

### 1. Get a Firecrawl API Key

Sign up at [firecrawl.dev](https://firecrawl.dev) and obtain an API key.

### 2. Add to environment

```bash
# .env.local
FIRECRAWL_API_KEY=fc-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
FIRECRAWL_ENABLED=true
FIRECRAWL_API_URL=https://api.firecrawl.dev/v1/scrape
```

### 3. Install SDK

```bash
npm install @mendable/firecrawl-js
```

---

## API Endpoints

### `GET /api/admin/ingestion/firecrawl`

Returns the current domain allowlist, recommended targets, and API key status.

**Response:**
```json
{
  "allowlist": ["myscheme.gov.in", "pmkisan.gov.in", "..."],
  "recommendedTargets": [...],
  "status": "API_KEY_CONFIGURED"
}
```

### `POST /api/admin/ingestion/firecrawl`

Triggers a batch ingestion run.

**Request body (optional):**
```json
{
  "targets": [
    {
      "url": "https://pmkisan.gov.in",
      "domain": "pmkisan.gov.in",
      "schemeHint": "PM-KISAN",
      "jurisdictionCode": "CENTRAL"
    }
  ]
}
```

If no `targets` are provided, runs the default `RECOMMENDED_INGESTION_TARGETS`.

**Response:**
```json
{
  "success": true,
  "totalAttempted": 7,
  "totalSucceeded": 6,
  "stagingProposalCount": 6,
  "message": "All successful results are in staging queue pending admin approval...",
  "stagingProposals": [...]
}
```

---

## Approved Domain Allowlist

| Domain | Schemes Covered |
|---|---|
| `myscheme.gov.in` | Central scheme discovery portal |
| `pmkisan.gov.in` | PM-KISAN |
| `pmjay.gov.in` | Ayushman Bharat PM-JAY |
| `cmladlibehna.mp.gov.in` | Ladli Behna Yojana (MP) |
| `ladlilaxmi.mp.gov.in` | Ladli Laxmi Yojana (MP) |
| `scholarships.gov.in` | National Scholarship Portal |
| `pmaymis.gov.in` | PM Awas Yojana |
| `pmfby.gov.in` | Pradhan Mantri Fasal Bima Yojana |
| `nrega.nic.in` | MGNREGS |
| `epfo.gov.in` | EPFO / Labour schemes |

_See `src/lib/ingestion/firecrawl.ts` for the complete list._

---

## Human Approval Workflow

```
Admin triggers run
  ↓
Firecrawl scrapes approved URL
  ↓
Raw markdown returned
  ↓
StagingProposal created (status: PENDING_REVIEW)
  ↓
Admin reviews in dashboard at /admin
  ↓
Approve → structured data written to scheme store
Reject → proposal archived with rejection reason
```

---

## Error Handling

| Condition | Behaviour |
|---|---|
| Domain not in allowlist | Returns 403 with blocked URLs listed |
| API key missing | Returns 503 with setup instructions |
| SDK not installed | Returns error with install command |
| Scrape fails | Result marked `success: false`, proposal not created |
