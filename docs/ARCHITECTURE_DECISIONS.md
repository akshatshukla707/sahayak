# Architecture Decisions

## Preserve the modular Next.js monolith

The current repository is a self-contained Next.js application. The first stabilization pass keeps the existing App Router, TypeScript domain models, API routes, and JSON store so the demo remains locally runnable without introducing an unconfigured service stack.

## Canonical scheme identity

`stableSchemeKey` is the logical identity. Public catalogue responses deduplicate legacy and generated records by that key, while old IDs remain resolvable for backwards-compatible links.

## Eligibility boundary

Eligibility remains deterministic. The assistant can explain a result, but it cannot create or override one. Guest requests receive public scheme information only.

## Explicit prototype boundaries

Mock OCR, Mock DigiLocker, browser speech, and the demo portal are labelled as demonstrations. They are kept separate from official-source and citizen-personalized workflows.
