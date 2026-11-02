# SAHAYAK — Implementation Architecture

**Version:** 3.0 · **Updated:** November 2026  
**Runtime:** Next.js 16 App Router, React 18, TypeScript, Node.js  
**Deployment shape:** one modular Next.js application with a development JSON store

This document describes the architecture that is implemented in this repository. SAHAYAK combines a bilingual citizen-facing web application, deterministic scheme and eligibility logic, a source-grounded assistant, private citizen workflows, and a protected staff workspace.

## 1. System context

```mermaid
flowchart TD
    Citizen[Citizen / guest user]
    Staff[Staff or administrator]
    Browser[Browser: desktop, mobile, shared device]
    App[Next.js App Router application]
    Sources[Approved official government sources]
    Firecrawl[Optional Firecrawl provider]
    Gemini[Optional Gemini wording layer]
    Store[(JSON development store)]

    Citizen --> Browser
    Staff --> Browser
    Browser -->|HTTPS requests| App
    App -->|read and write| Store
    App -->|validated official links| Sources
    App -->|server-side optional capture| Firecrawl
    App -->|server-side optional wording| Gemini
```

### Architectural principles

1. **Eligibility is deterministic.** `src/lib/rules_engine/engine.ts` evaluates structured facts and versioned conditions. Gemini never decides eligibility.
2. **The catalogue is the assistant authority.** The assistant can explain, translate, and guide, but scheme names, benefits, eligibility, exclusions, documents, and links come from deterministic catalogue output.
3. **New source content is staged.** Firecrawl captures are validated and placed in a review queue. They do not automatically change active rules.
4. **Private data is owner-scoped.** Profile, household, documents, applications, notifications, export, deletion, and assistant-profile requests require authenticated ownership checks.
5. **Guest access is useful but limited.** Guests can browse schemes and ask general questions, but do not receive personalised eligibility outcomes.
6. **The application never stores government credentials.** Portal passwords, OTPs, banking PINs, and biometric secrets are not requested or retained.

## 2. Runtime layers

```mermaid
flowchart TB
    subgraph UI[Presentation layer]
      Landing[src/app/page.tsx]
      Discovery[src/app/schemes/page.tsx]
      Detail[src/app/schemes/[id]/page.tsx]
      AssistantUI[src/app/assistant/page.tsx + ChatInterface.tsx]
      PrivateUI[profile, dashboard, household, documents, applications]
      StaffUI[src/app/staff + src/app/admin]
    end

    subgraph Shared[Shared client services]
      I18n[lib/i18n]
      Theme[lib/theme/ThemeContext.tsx]
      Auth[lib/auth/authContext.tsx]
      Layout[Navbar, Footer, notices, shared-device banner]
    end

    subgraph API[Next.js route handlers]
      PublicAPI[schemes, states, knowledge updates, assistant]
      CitizenAPI[auth, profile, household, documents, eligibility, applications, privacy]
      AdminAPI[admin sources, ingestion, proposals, audit logs, coverage]
    end

    subgraph Domain[Domain services]
      Rules[Deterministic rules engine]
      Conversation[Conversation memory and topic exclusion]
      RAG[Catalogue retrieval and source grounding]
      GeminiAdapter[Optional Gemini adapter]
      Ingestion[Firecrawl, robots, validation, staging]
      Portal[Portal adapters and application preparation]
      Store[JSON store and model types]
    end

    UI --> Shared
    UI --> API
    API --> Domain
    Rules --> Store
    Conversation --> RAG
    RAG --> GeminiAdapter
    Ingestion --> Store
    Portal --> Rules
```

## 3. Main user flows

### 3.1 Landing page to scheme details and registration

```mermaid
flowchart LR
    Home[Landing page]
    Need[Choose a need or ask SAHAYAK]
    Catalogue[/schemes?category=.../]
    Details[/schemes/:id]
    Register[/login?mode=register]
    Profile[/profile]

    Home --> Need
    Need -->|category card| Catalogue
    Need -->|featured scheme| Details
    Details -->|guest: Create account| Register
    Register -->|successful registration| Profile
    Details -->|guest: browse general conditions| Details
```

The compatibility route `/register` redirects to `/login?mode=register`. The legacy `/auth/login` route redirects to `/login`, preventing old links from producing a 404.

### 3.2 Scheme discovery and deterministic eligibility

```mermaid
sequenceDiagram
    participant B as Browser
    participant S as /api/schemes
    participant E as RulesEngine
    participant D as Store

    B->>S: GET catalogue or profile-scoped catalogue
    S->>D: Load active schemes, sources, rule versions
    alt Guest request
        S-->>B: Public scheme records without personalised assessment
    else Authenticated owner
        S->>E: Evaluate profile facts against active rules
        E-->>S: outcome, condition results, missing facts, provenance
        S-->>B: Scheme records plus owner-scoped assessments
    end
    B->>S: POST /api/eligibility/assess when more facts are needed
    S->>E: Evaluate only authenticated owner profile
    E-->>B: likely_eligible, likely_ineligible, needs_more_information, or rules_need_verification
```

### 3.3 Assistant request and optional Gemini wording

```mermaid
flowchart TD
    Q[Citizen question] --> ChatAPI[/api/assistant/chat]
    ChatAPI --> AuthCheck{Authenticated profile?}
    AuthCheck -->|No| Guest[Temporary empty guest profile]
    AuthCheck -->|Yes| Owner[requireProfile ownership check]
    Guest --> Deterministic[AssistantRAGEngine.answerQuestion]
    Owner --> Deterministic
    Deterministic --> Facts[Extract facts, topics, exclusions, context]
    Facts --> Retrieve[Filter and rank catalogue schemes]
    Retrieve --> Answer[Deterministic answer with official sources]
    Answer --> GeminiConfigured{GEMINI_API_KEY configured?}
    GeminiConfigured -->|No or provider error| Safe[Return deterministic answer]
    GeminiConfigured -->|Yes| Gemini[Gemini server request]
    Gemini --> Guard[Validate generated text and allowed URLs]
    Guard -->|Unsafe or unsupported| Safe
    Guard -->|Safe| Enhanced[Return grounded conversational wording]
```

Gemini is optional and cloud-based, not a local model. Its adapter is `src/lib/assistant/gemini.ts`; it cannot introduce new scheme claims, URLs, amounts, deadlines, or eligibility decisions.

### 3.4 Application preparation and tracking

```mermaid
flowchart LR
    Scheme[Scheme detail]
    Prepare[/applications/prepare/:schemeId/]
    Readiness[/applications/readiness/:schemeId/]
    Mapping[Portal adapter maps reviewed facts]
    Review[Citizen reviews fields and missing data]
    Demo[/mock-portal/:schemeId/]
    Record[POST /api/applications]
    Timeline[/applications and timeline/]
    Official[Official government portal]

    Scheme --> Prepare
    Prepare --> Mapping
    Mapping --> Review
    Review --> Readiness
    Review --> Demo
    Demo --> Record
    Record --> Timeline
    Review --> Official
```

The mock portal is clearly labelled as a demonstration. It does not impersonate a live government submission and never receives government credentials.

### 3.5 Source refresh and administrator review

```mermaid
flowchart TD
    Scheduler[Optional external scheduler]
    Refresh[/api/internal/refresh-sources]
    Admin[Staff/admin session]
    Workspace[Knowledge & verification workspace]
    Robots[robots.txt and HTTPS allowlist checks]
    Crawl[Firecrawl capture]
    Validate[Content and source validation]
    Pending[(Pending revision)]
    Approve[Admin approves]
    Reject[Admin rejects]
    Active[(Source registry / active approved content)]

    Scheduler --> Refresh
    Admin --> Workspace
    Workspace --> Refresh
    Refresh --> Robots
    Robots --> Crawl
    Crawl --> Validate
    Validate --> Pending
    Pending --> Workspace
    Workspace --> Approve
    Workspace --> Reject
    Approve --> Active
    Reject --> Pending
```

No captured page automatically activates eligibility rules. Approval and rule publication remain separate administrative decisions.

## 4. File and module map

### 4.1 App Router pages

| Path | Responsibility | Main dependencies |
|---|---|---|
| `src/app/layout.tsx` | Global providers, navigation, footer, notices, page shell | `I18nProvider`, `ThemeProvider`, `AuthProvider` |
| `src/app/page.tsx` | Landing page, category discovery, featured schemes, FAQs, official resources | `HeroAssistant`, `MockDigiLockerModal`, schemes and update APIs |
| `src/app/schemes/page.tsx` | Catalogue search, category/jurisdiction filters, adaptive questions | `SchemeCard`, profile and eligibility APIs |
| `src/app/schemes/[id]/page.tsx` | Scheme detail, general conditions, owner assessment, source links | rules API, `ConditionResultView`, portal modal |
| `src/app/schemes/[id]/assistant/page.tsx` | Scheme-specific assistant and application handoff | assistant API, official application URL |
| `src/app/assistant/page.tsx` | General assistant page shell | `ChatInterface` |
| `src/app/login/page.tsx` | Citizen sign-in and registration UI | `/api/auth/login`, `/api/auth/register` |
| `src/app/register/page.tsx` | Registration compatibility route | Redirects to `/login?mode=register` |
| `src/app/auth/login/page.tsx` | Legacy login compatibility route | Redirects to `/login` |
| `src/app/profile/page.tsx` | Profile facts, privacy, export, deletion, session controls | profile and privacy APIs |
| `src/app/dashboard/page.tsx` | Personal scheme and application overview | profile, schemes, applications, documents APIs |
| `src/app/household/page.tsx` | Household member management and isolated evaluation | household API |
| `src/app/documents/page.tsx` | Metadata-only document vault and review UI | document API, mock DigiLocker, camera modal |
| `src/app/applications/page.tsx` | Application list and timeline entry point | applications APIs |
| `src/app/applications/prepare/[schemeId]/page.tsx` | Application preparation workflow | `ApplicationPrepWorkflow` |
| `src/app/applications/readiness/[schemeId]/page.tsx` | Readiness checklist and missing-field review | rules and application APIs |
| `src/app/mock-portal/[schemeId]/page.tsx` | Clearly labelled application demonstration | portal adapter output, application API |
| `src/app/staff/page.tsx` | Protected staff/admin access-key sign-in | staff session API |
| `src/app/admin/page.tsx` | Source, revision, coverage, proposal, and audit workspace | protected admin APIs |
| `src/app/not-found.tsx` | Localized 404 recovery links | home and catalogue routes |

### 4.2 API route groups

| Group | Files | Purpose |
|---|---|---|
| Authentication | `api/auth/login`, `register`, `session` | Citizen cookies and staff sessions |
| Citizen data | `api/citizen/profile`, `household` | Owner-scoped profile and household facts |
| Discovery | `api/schemes`, `api/schemes/[id]`, `api/states` | Public catalogue and authenticated assessments |
| Eligibility | `api/eligibility/assess` | Deterministic profile assessment with guest guard |
| Assistant | `api/assistant`, `api/assistant/chat`, `api/assistant/voice/*` | Grounded text and optional voice services |
| Documents | `api/documents`, `api/documents/confirm-ocr` | Metadata and citizen-confirmed document facts |
| Applications | `api/applications`, `api/applications/[id]/timeline` | Preparation records and status provenance |
| Privacy | `api/privacy/clear-session`, `export`, `delete` | Shared-device cleanup and data rights |
| Notifications | `api/notifications`, `[id]/read`, `announcements` | Owner notifications and public notices |
| Knowledge | `api/knowledge/updates` | Reviewed public source updates |
| Administration | `api/admin/*` | Protected ingestion, sources, proposals, coverage, logs |
| Scheduled refresh | `api/internal/refresh-sources` | Authenticated external source refresh trigger |

### 4.3 Reusable components

| Directory | Files and role |
|---|---|
| `components/layout` | `Navbar`, `Footer`, `NotificationBar`, `SharedDeviceBanner`; global navigation, notices, privacy cues |
| `components/assistant` | `ChatInterface`, `HeroAssistant`, `AnswerText`, `VoiceController`, `InlineQuestionWidget`; chat, safe rendering, voice and entry points |
| `components/scheme` | `SchemeCard`, `EligibilityBadge`, `ConditionResultView`, `ChecklistExporter`, `OfficialPortalModal`; catalogue and explainability UI |
| `components/application` | `ApplicationPrepWorkflow`, `FieldReviewTable`, `TimelineView`; reviewed mappings and status history |
| `components/documents` | `DocumentUploader`, `OcrReviewModal`, `CameraCaptureModal`, `MockDigiLockerModal`; metadata-only vault and demos |
| `components/profile` | `ProfileBasics`; citizen-entered profile facts |
| `components/admin` | `SourceWorkspace`; source health and review queue |
| `components/common` | `LanguageToggle`, `ThemeToggle`, `NotificationBell`; cross-cutting controls |
| `components/cultural` | `IndianArtMotifs`; optional visual motifs |

### 4.4 Domain libraries

| Directory/file | Responsibility |
|---|---|
| `lib/db/models.ts` | Shared TypeScript domain contracts |
| `lib/db/store.ts` | JSON persistence, records, sessions, ownership, backups |
| `lib/db/schemesData.ts` | Seeded scheme catalogue, sources, and rule bundles |
| `lib/db/seedData.ts` | Initial development data setup |
| `lib/db/geoRegistry.ts` | State/UT and jurisdiction metadata |
| `lib/db/announcements.ts` | Public notification seed/content |
| `lib/rules_engine/engine.ts` | Pure deterministic condition evaluation |
| `lib/questionnaire/adaptiveSelector.ts` | Selects useful missing facts/questions |
| `lib/assistant/conversation.cjs` | Topic detection, memory, exclusions, ranking, response logic |
| `lib/assistant/ragEngine.ts` | Catalogue retrieval and assistant message construction |
| `lib/assistant/gemini.ts` | Optional server-side Gemini wording adapter and output guard |
| `lib/auth/citizenSession.ts` | Password hashing, signed opaque citizen sessions, ownership checks |
| `lib/auth/staffSession.ts` | Staff/admin access-key session handling |
| `lib/auth/serverAuthorization.ts` | Server-side authorization helpers |
| `lib/auth/profileValidation.ts` | Profile input validation and fact normalization |
| `lib/auth/requestLimit.ts` | Request throttling |
| `lib/ingestion/firecrawl.ts` | Domain allowlist, robots, rate limit, capture validation |
| `lib/ingestion/knowledgeStore.ts` | Source registry, revisions, staging and review state |
| `lib/ingestion/robots.cjs` | Robots policy parser used by ingestion |
| `lib/portal_adapters/*` | Scheme-specific mapping from reviewed facts to portal fields |
| `lib/i18n/*` | English/Hindi translation dictionaries and provider |
| `lib/theme/ThemeContext.tsx` | Light/dark/system theme state |

## 5. Persistence and security boundaries

```mermaid
flowchart TD
    Request[Incoming request]
    Limit[Rate limit and input validation]
    Origin[CSRF/origin checks for mutations]
    Session[Opaque HttpOnly session cookie]
    Owner[Profile ownership authorization]
    Service[Domain service]
    Data[(JSON store)]
    Response[Safe JSON response]

    Request --> Limit --> Origin --> Session
    Session -->|public route| Service
    Session -->|private route| Owner --> Service
    Service --> Data
    Data --> Service --> Response
```

The development store is intentionally replaceable. A production deployment should move credentials/session records to a database, document metadata to durable storage, and uploaded objects to private object storage with retention controls.

## 6. Verification map

| Check | Command | Covers |
|---|---|---|
| Unit/domain tests | `npm test` | Conversation, rules, portal adapters, robots, security invariants |
| Type safety | `npx tsc --noEmit` | All TypeScript source and route contracts |
| Production build | `npm run build` | App compilation and route generation |
| Combined check | `npm run verify` | Tests, TypeScript, and build |
| Browser journey | `node scripts/verify-browser.cjs` | Landing page, catalogue, assistant, login route, admin and responsive layouts |
| Citizen auth journey | `node scripts/verify-citizen-auth.cjs` | Registration, sessions, ownership, deletion, profile editing and viewports |

## 7. Known boundaries

- Gemini is optional and cloud-based; no local model or local parameter count is part of this repository.
- The JSON store is suitable for a prototype, not concurrent production traffic.
- Document handling stores metadata and citizen-confirmed facts; it does not claim authoritative OCR without a configured provider.
- Firecrawl captures require individually approved HTTPS government sources and administrator review.
- Email verification and password recovery require an external email provider.
