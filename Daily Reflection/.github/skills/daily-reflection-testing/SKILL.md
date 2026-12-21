---
name: daily-reflection-testing
description: Verify Daily Reflection features manually and with focused syntax, HTTP, and SQLite checks without polluting the user's journal.
---

# Testing Daily Reflection

## Protect real data

- Do not use the project database for destructive tests.
- Use a temporary database file or a clearly identified test copy for SQLite/API checks.
- Entry deletion is irreversible. For manual checks, use a test-only date and synthetic text; deleting an entry does not delete its shared tags.
- The UI still has no tag-deletion action.
- Never include real journal text in test output or logs.

## Focused checks

- JavaScript: extract the `<script>` body from `index.html` and run `node --check`.
- Python: compile-check `server.py`.
- SQLite: initialize a temporary database, test empty-state loading, write/read a representative state, and reject malformed input without damaging saved data.
- HTTP: start the local server and verify `/`, `GET /api/state`, and a test `PUT /api/state`.
- HTTP deletion: on a temporary database, verify successful `DELETE /api/entries/{id}`, 404 for a missing ID, cascading removal of answers and entry-tag links, and preservation of tags and other entries.
- Browser: for UI changes, verify the interaction, save indicator, page reload persistence, and related view. For deletion, check confirmation and cancellation, failure visibility, and that no stale autosave restores the removed entry.

## Feature coverage

When relevant, cover editor answers and notes, skip behavior, per-date question-set selection, legacy question migration, dates, tags, calendar, text and tag search, weekly navigation, profile, Pro controls, question-set editing, exports, and restart persistence.

Run the smallest set of checks that directly covers the change. State any checks that were not run.
