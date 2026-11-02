# Redesign and conversation rebuild

## Confirmed causes of the guest-chat failure

- `ragEngine.ts` treated any occurrence of `farmer`, including `is_farmer: false`, as a positive farming request.
- Location detection matched substrings such as `mp` inside unrelated words and returned before processing the actual request.
- The chat API received no conversation history.
- `ChatInterface` automatically inserted farmer questions, defaulted to those questions when uncertain, and sent internal fact keys as chat prose.
- Both hero and full chat promoted fixed farmer prompts. Answers contained hardcoded benefit amounts, unsupported source-check dates and unrendered markdown.
- Existing rules tests duplicated implementation logic instead of testing the actual assistant. Passing those nine tests did not establish conversation correctness.

## Implemented

- Both assistant routes use one deterministic, catalogue-backed conversation pipeline. No LLM independently decides eligibility.
- User turns establish transient facts and exclusions; assistant prose and the default demo profile cannot establish personal facts.
- English/Hindi farming negatives, the exact `is_farmer: false` screenshot payload, topic rejection, bare “No”, explicit later farming occupation changes, scheme follow-ups, deduplication and unrelated-query handling are tested against the shipped module.
- Conversation history is retained in tab session storage, scoped by profile, survives language changes and reload, and clears on new chat/sign-out. It is not a server-side authenticated citizen account.
- Removed quick-question strips and auto-generated farmer forms from all chat entry points. Added readable safe text rendering, source links, copy/listen, retry, clear, loading and keyboard handling.
- Rebuilt the homepage and compact navigation. Counts come from the catalogue; claims of 100 connected sites, invented popularity metrics, and fabricated update activity are absent.
- Staff authorization uses signed expiring HttpOnly cookies. The former `x-sahayak-role: admin` header no longer authorizes requests. Admin pages redirect unauthenticated visitors to staff sign-in.
- New source workspace: registered sources, actual connection status, health, refresh, enable/disable, revision comparison, approval/rejection. Source captures are separate from legacy scheme rule proposals.
- Source captures use HTTPS allowlisting, conservative robots checks, timeouts, per-host throttling, content validation, hash-based change detection, retained revisions and atomic JSON persistence with a previous-file backup.
- Public updates come only from approved captured revisions. Removed simulated “source scans” from the live API.

## Data and migration boundaries

The supplied ZIP remains at `sahayak-latest-review/ISTE-Version-Beta--09--main`. Existing `data/sahayak_store.json`, seed files and useful records are preserved. Existing records include generated rules, demonstration citizens and prefilled verification dates; they have **not** all been independently verified against current government publications. The assistant describes them as catalogue information, does not claim eligibility approval and does not publish their seeded check dates as live verification.

The new source store is `data/knowledge_sources.json` (schema version 1), created upon the first source mutation. Writes retain `knowledge_sources.json.bak`; restore that file with the server stopped to roll back the most recent mutation. All source revisions retain previous revision IDs. No destructive scheme migration is performed. Back up `data/` before deploying or editing scheme rules.

## Configuration and actual integration status

- `SESSION_SECRET`: unique random secret, at least 32 characters.
- `ADMIN_ACCESS_KEY`: server-issued staff access key; no default credentials.
- `CSC_ACCESS_KEY`: optional separately issued operator key.
- `FIRECRAWL_API_KEY`: needed for live capture. `FIRECRAWL_ENABLED=false` disables capture.
- `SOURCE_REFRESH_SECRET`: optional token for an external scheduler to POST `/api/internal/refresh-sources` with `Authorization: Bearer <token>`. Each request handles up to three due sources. A failed source is retried on a subsequent scheduled cycle, not an uncontrolled loop.

Seven existing recommended sources are initially registered as **never checked**. An allowlisted government hostname is not proof of a live connection or a valid scheme. Source review approves captured text, not automatically extracted eligibility rules. Structured rule changes still require explicit review in the existing rule workspace. The user must provision a scheduler and valid credentials; neither is faked.

## Remaining production work (not claimed complete)

- Independently review the legacy catalogue, its benefit amounts, field guides and generated rules; populate verified structured records with evidence and reviewer identity.
- Citizen authentication and server-side ownership checks were subsequently implemented. See `CITIZEN_ACCOUNTS.md`. Email verification/recovery and multi-instance storage remain pending.
- Per-user staff identities, role administration, session revocation and distributed rate limiting. Current staff access keys and limiter are intended for a controlled single-server deployment.
- Approximately 100 individually checked source registrations, provider credentials, source-specific API/RSS adapters, manual structured extraction and approved-rule publication.
- Embeddings, semantic retrieval, an optional grounded LLM provider and token streaming. Current responses are deterministic catalogue retrieval with loading feedback, not simulated token streaming.
- Multi-instance database migration, durable job queue, production telemetry and conversation-quality analytics.

## Verification

- `npm test`: shipped conversation and robots modules, plus existing legacy tests.
- `npx tsc --noEmit` and `npm run build`.
- `scripts/verify-browser.cjs`: starts an isolated production server on port 3111; checks 1440, 1280, 1024, 768, 390 and 360px; verifies the exact guest regression, student results, follow-up documents/links, reload memory, clear chat and denial of forged staff headers. Chrome and Playwright are needed; `PLAYWRIGHT_MODULE` may point to an external Playwright installation.

Live Firecrawl service success and government-site correctness require external credentials and source review and are not established by local tests.
