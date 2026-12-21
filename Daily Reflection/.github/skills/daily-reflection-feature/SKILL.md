---
name: daily-reflection-feature
description: Add or change Daily Reflection application behavior across the browser UI and local Python/SQLite API. Use when implementing a user-facing feature.
---

# Implementing a Daily Reflection feature

## Project boundaries

- The browser app is vanilla HTML, CSS, and JavaScript in `index.html`.
- The local HTTP server and SQLite persistence are in `server.py`.
- The app is intentionally dependency-free: use Python's standard library and browser APIs unless the user explicitly requests otherwise.
- Keep all interface text, prompts, and user-facing errors in Russian.

## Workflow

1. Read the relevant existing UI handlers, state shape, and server routes before editing.
2. If a matching proposal exists in `specs/`, read it and use its acceptance criteria as the implementation checklist.
3. Keep the existing UI patterns, light theme, and current navigation.
4. If behavior changes state, update the browser state and its SQLite serialization together. Keep the `daily_reflection_state_v1` format compatible; migrate legacy `questions` into a primary question set and assign old entries to it.
5. Preserve autosave feedback and make persistence failures visible.
6. Avoid adding features outside the user's requested scope.
7. Validate the changed behavior in the smallest useful way, then report files changed and checks run.

## Safety and correctness

- Do not silently discard existing entries or reset the database.
- Do not add a remote service, CDN, framework, or dependency without explicit approval.
- Treat journal text as user-controlled content; render it as text rather than executable HTML.
- Keep the server bound to localhost unless the user explicitly asks for a different deployment model.
