---
name: bookmood-testing
description: Build and verify BookMood Lite features with focused ASP.NET and SQLite checks.
---

# Testing BookMood Lite

## Protect local data

- Never delete or rewrite a real `bookmood-lite.db` for tests.
- Use a temporary copy or a separate test connection string.
- Do not include real API keys or personal notes in logs or test fixtures.

## Focused checks

1. Run `dotnet build` for C# and Razor compilation.
2. Run `dotnet run` and verify only the changed route and interactions.
3. For a catalog change, verify search, status filtering, create/edit/delete and empty state.
4. For notes, verify add-note limits, ordering and cascade deletion.
5. For AI changes, test missing configuration and HTTP/JSON failure paths without sending real notes.
6. For database changes, verify migration, restart persistence and preserved existing rows.
7. For UI changes, check Russian labels and desktop/mobile layout.

Report changed files and checks run. State explicitly when no automated tests exist.

