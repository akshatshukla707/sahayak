# Implementation Status

## Stabilized in this pass

- Public scheme APIs no longer default to the demo citizen profile.
- Eligibility assessment requires a profile and rejects guest requests.
- Public scheme records are deduplicated by stable scheme key.
- Legacy scheme links continue to resolve.
- Rules can derive the documented `is_farmer` fact from an explicit occupation.
- Readiness scoring and checklist labels use `pass`/`fail` results.
- Guest pages no longer use the demo profile as a private-data fallback.
- Admin API routes require a signed staff session; role headers are not authorization.
- Citizen registration and sign-in work at `/login` with salted scrypt password hashes and revocable, expiring HttpOnly sessions.
- New citizens start with an empty profile. No sample farmer facts or synthetic OCR values are inserted.
- Private profile, household, document, application, eligibility, notification, export and deletion APIs verify the session and profile owner on the server.
- Sign-out invalidates the server session; account deletion removes the account's household profiles, documents, applications and credentials.
- Registration consent is persisted. Basic profile details can be added after registration.
- Firecrawl staging proposals are persisted in the JSON store.
- Landing-page claims and bilingual explanatory copy were corrected.

## Requires external infrastructure before production

- Email verification and password recovery delivery (email provider not configured).
- Multi-instance account storage, distributed rate limits and per-person staff identity management.
- PostgreSQL/pgvector and migrations.
- Private object storage and malware scanning.
- Real OCR/background workers.
- Authorized DigiLocker integration.
- Production LLM, embedding, translation, and speech providers.

## Live data dependencies

- The current local environment has no Firecrawl API key, source-refresh scheduler token, or staff access/signing secrets configured.
- Seven candidate sources are registered; no claim is made that 100 sources are connected.
- Current scheme records still need independent source-by-source review. Source ingestion never automatically promotes extracted content to eligibility rules.

## Verification performed

- 32 existing unit/regression tests pass and the production build passes.
- `scripts/verify-citizen-auth.cjs` exercises the production APIs against a separate temporary JSON store: registration, invalid credentials, hashed passwords/tokens, restart persistence, cookie revocation, CSRF rejection, cross-account isolation and account deletion.
- The same script drives Chrome through registration, profile editing, reload, sign-out and sign-in, and checks login/registration layouts at six viewport widths.
- No test citizen accounts are added to the real data store.
