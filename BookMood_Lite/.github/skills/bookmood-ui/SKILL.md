---
name: bookmood-ui
description: Change BookMood Lite Razor views and light responsive CSS while preserving Russian labels and accessibility.
---

# Changing BookMood Lite UI

## Existing conventions

- Keep a warm white/light background, soft borders, minimal shadows and the existing calm green accent.
- Localize all visible labels, headings, placeholders, tooltips, validation text and error notices to Russian.
- Reuse Razor partials and existing controller actions rather than duplicating form flows.
- Preserve keyboard operation, visible focus, labels, alt text and semantic headings.
- Keep layouts responsive at desktop and narrow/mobile widths.

## Implementation guidance

- Render user-controlled text by Razor escaping; never treat it as trusted HTML.
- Keep Add/Edit form fields and their server validation in sync.
- Preserve destructive-action confirmation or add an equivalent explicit confirmation.
- Avoid hiding current status, validation, and AI result feedback.
- Do not add external fonts or CDN assets without explicit approval.

