# SAHAYAK Implementation Plan

## Current implementation sequence

1. Stabilize public versus personalized data boundaries.
2. Canonicalize scheme IDs and remove duplicate catalogue records from public responses.
3. Correct deterministic result consumers and application-readiness calculations.
4. Improve the bilingual landing experience and remove claims that the current prototype cannot substantiate.
5. Add staff-route authorization seams and persist ingestion staging records.
6. Continue toward real authentication, private document storage, OCR workers, and a production database only when the required providers and credentials are available.

## Test gates

- Static TypeScript check and production build.
- Rules-engine and portal-adapter tests.
- Guest requests cannot receive personalized assessments or private records.
- Every scheme card resolves to its own detail record.
- Readiness results use the same `pass`/`fail` contract as the rules engine.
- English/Hindi landing sections remain language-consistent.
