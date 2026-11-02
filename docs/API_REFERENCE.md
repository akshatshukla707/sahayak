# SAHAYAK API Reference

## Public endpoints

- `GET /api/schemes?publicOnly=true` — public scheme catalogue without personalized assessments.
- `GET /api/schemes/:id` — scheme details; add `profileId` only for a personalized assessment in the current demo session.
- `GET /api/states` — state and Union Territory registry.
- `GET /api/notifications/announcements` — public announcements.
- `POST /api/assistant/chat` — bilingual assistant response.

## Citizen endpoints

- `POST /api/eligibility/assess` — deterministic assessment; requires `profileId` and rejects guests.
- `GET/PUT /api/citizen/profile` — demo profile access and fact updates.
- `GET/POST/DELETE /api/documents` — profile-scoped document metadata and simulated OCR.
- `POST /api/documents/confirm-ocr` — citizen confirmation gate.
- `GET/POST /api/applications` — profile-scoped application records.
- `POST /api/applications/:id/timeline` — profile-owned timeline event.
- `GET /api/privacy/export` — profile export.
- `DELETE /api/privacy/delete` — profile data deletion.

## Admin endpoints

Admin endpoints require the current development authorization header:

```text
x-sahayak-role: admin
```

This header is an authorization seam for the demo and must be replaced by signed server sessions before production deployment.
