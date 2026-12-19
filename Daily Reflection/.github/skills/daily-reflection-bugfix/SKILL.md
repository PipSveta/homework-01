---
name: daily-reflection-bugfix
description: Diagnose and fix a reproducible defect in Daily Reflection while preserving unrelated behavior and user data.
---

# Fixing a Daily Reflection bug

1. Reproduce the reported symptom or identify the exact failing path before editing.
2. Trace the behavior through the existing UI, state, and API code as needed; avoid speculative rewrites.
3. Find the root cause and make the smallest change that fixes it.
4. Add or perform a focused regression check for the reported behavior, including persistence or reload when relevant.
5. Check nearby behavior that depends on the changed code.
6. Report the cause, fix, and verification clearly.

## Do not

- Reset or delete the SQLite database to make a symptom disappear.
- Hide errors behind broad catches, silent fallbacks, or success-shaped messages.
- Refactor unrelated UI, schema, or documentation as part of a narrow bug fix.
- Add dependencies unless the requested fix requires them and the user approves.

## Project-specific checks

- Extract the inline script from `index.html` and run `node --check` when JavaScript syntax changes.
- Compile-check `server.py` when Python changes.
- For persistence defects, verify both the API response and saved state in a temporary SQLite database.
