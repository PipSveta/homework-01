---
name: daily-reflection-data-safety
description: Preserve privacy and prevent accidental loss of Daily Reflection's personal journal data when changing storage, backups, logs, or server behavior.
---

# Local journal data safety

- Treat entries, answers, profile details, and exports as private personal data.
- Keep the default app local: serve on `127.0.0.1` and do not add telemetry, external APIs, CDNs, or remote storage without explicit user approval.
- Never log journal contents, credentials, or full state payloads.
- Do not overwrite, delete, or migrate the user's database destructively. Prefer tested, additive migrations and explicit backup instructions.
- For storage tests, use a temporary database and synthetic sample content.
- Explain the location and handling of generated exports and database backups when a change affects them.
- Do not claim encryption, authentication, or protection from other local users unless those controls are actually implemented.
