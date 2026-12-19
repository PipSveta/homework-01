---
name: daily-reflection-sqlite
description: Maintain Daily Reflection's SQLite schema, Python HTTP API, and state persistence without losing existing journal data.
---

# SQLite and local server

## Architecture

- `server.py` uses only Python's standard library and stores data in `daily_reflection.sqlite3`.
- The server exposes `/api/state` and serves the browser app from the project directory.
- Current tables are `app_state`, `question_sets`, `questions`, `tags`, `entries`, `answers`, and `entry_tags`; their descriptions are in `DB.txt`.
- The browser state includes `user`, `subscription`, `questionSets`, `tags`, and `entries`; each entry stores its `questionSetId`.

## Changing persistence

1. Read the schema, `validate_state`, `read_state`, and `write_state` before changing storage.
2. Use parameterized SQL for values and transactions for related writes.
3. Validate request shape and types; return an explicit HTTP error instead of silently accepting invalid state.
4. Keep old data readable. Use a deliberate, non-destructive migration when a schema change is necessary; never recreate or clear the user's database as a shortcut.
5. Update `DB.txt` whenever tables or columns change.
6. Keep foreign-key behavior and duplicate constraints consistent with application behavior.

## Verification

- Test schema and round-trip persistence against a temporary database path, not the user's database.
- Test invalid input and confirm it does not replace valid saved state.
- If changing the HTTP API, verify its GET and PUT behavior through the local server.
- Keep the default server bind address at `127.0.0.1`; do not expose journal data on a network without an explicit request.
