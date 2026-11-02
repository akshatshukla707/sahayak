# SAHAYAK System Architecture

SAHAYAK is structured as a modular GovTech monolith combining a responsive multilingual Next.js App Router frontend, a deterministic rule evaluator, and grounded AI assistance.

```
┌─────────────────────────────────────────────────────────────┐
│                   Next.js 16 Frontend UI                   │
│  - Bilingual Localization (Hindi / English)                 │
│  - Light / Dark / System Themes                             │
│  - Web Speech API (Voice STT / TTS)                         │
│  - Role Switcher (Citizen / CSC Operator / Admin)           │
│  - Shared Device / Kiosk Safe Mode                          │
└──────────────┬───────────────────────────────┬──────────────┘
               │                               │
               ▼                               ▼
┌───────────────────────────────┐ ┌───────────────────────────┐
│     Deterministic Rules       │ │    Grounded Multilingual  │
│           Engine              │ │       RAG Assistant       │
│ - Strict Non-LLM Assessment   │ │ - Official Source Registry│
│ - Provenance Verification     │ │ - Google Gemini API / RAG │
│ - Range & Unknown Logic       │ │ - Citations & Checked Date│
│ - 4 Explicit Outcomes         │ │ - Human Escalation Route  │
└──────────────┬────────────────┘ └─────────────┬─────────────┘
               │                                │
               ▼                                ▼
┌─────────────────────────────────────────────────────────────┐
│                 Next.js REST API Layer                      │
│  - /api/citizen/profile & /api/citizen/household            │
│  - /api/schemes & /api/eligibility/assess                   │
│  - /api/documents & /api/documents/confirm-ocr              │
│  - /api/assistant/chat & /api/assistant/voice/*             │
│  - /api/applications & /api/applications/[id]/timeline      │
│  - /api/admin/update-proposals & /api/admin/audit-logs      │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│             Persistent Data Store (Development JSON)         │
│  - Immutable Rule Versions (v1, v2, v3...)                  │
│  - Fact Provenance Snapshot Store                           │
│  - Document Vault Metadata                                  │
│  - Application Journey Timelines                            │
│  - Audit Logs & Consent Records                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Domain Modules
1. **rules_engine/**: Pure TypeScript rule evaluator testing numeric, age, range, domicile, category, and document conditions.
2. **questionnaire/**: Adaptive prioritization algorithm selecting the next highest impact questions.
3. **assistant/**: Grounded RAG querying verified scheme guidelines and official gazettes.
4. **portal_adapters/**: Formal mapping interface converting citizen facts into government portal fields.
5. **documents/**: Storage vault, mock/client OCR parsing, and citizen review gates.
6. **tracking/**: Application lifecycle status with provenance attribution.
7. **admin/**: Source monitoring, rule diff comparison, and approval workflow.
