# Known Limitations

- The JSON store is suitable for a local prototype, not concurrent production traffic.
- The current role header is a development authorization seam, not a replacement for signed authentication sessions.
- OCR and DigiLocker remain synthetic demonstrations.
- The assistant uses deterministic templates and keyword routing when no external AI provider is configured.
- Government-source records still require human review and should not be treated as legal decisions.
- Official portal submission remains a citizen-controlled handoff; the demo portal only records a demonstration application.
- Node.js/npm were not available in the supplied worker, so build and test commands must be run in a Node-enabled environment.
