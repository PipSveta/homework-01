---
name: daily-reflection-ui
description: Build or refine Daily Reflection's HTML, CSS, accessibility, and browser interactions while preserving its visual and localization conventions.
---

# Daily Reflection UI work

## Existing conventions

- Edit the single-page interface in `index.html`; use the existing vanilla JavaScript and CSS patterns.
- Keep the white background, high-contrast text, soft borders, and blue accent.
- Keep interface labels, errors, placeholders, and help text in Russian.
- Reuse existing view switching, editor rendering, and save-status behavior rather than creating parallel UI flows.

## Implementation guidance

- Use semantic buttons, labels, headings, and form controls; keep controls keyboard-operable.
- Preserve visible focus styles and responsive layouts.
- Use `textContent` and DOM node creation for user-provided text. Do not concatenate user text into `innerHTML`.
- When rendering dynamic lists, ensure repeated rendering does not lose current selections or create duplicate handlers.
- Do not remove or hide the draft save status.

## Verification

- Test the changed interaction in the browser, including a page reload if it changes persistent state.
- Check the relevant navigation view and a narrow/mobile viewport when layout changes.
- Keep changes limited to the requested UI behavior.
