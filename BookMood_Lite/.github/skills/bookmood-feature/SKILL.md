---
name: bookmood-feature
description: Implement a BookMood Lite feature across Razor MVC controllers, EF Core models, views, and services. Use for user-facing feature work and future specifications.
---

# Implementing a BookMood Lite feature

## Workflow

1. Read `AGENTS.md`, the relevant `specs/*.md` proposal, and the existing controller, model, view, and service.
2. Keep the requested scope narrow and implement the complete vertical slice.
3. Preserve POST antiforgery protection and server-side validation.
4. Keep names and persistence consistent across C#, EF Core, Razor and database records.
5. Do not expose API keys or send user text to Gemini unless the user explicitly triggers an AI action.
6. Update `README.md` or a feature specification when user-visible behavior or configuration changes.
7. Validate with `dotnet build` and the smallest relevant manual or automated check.

## Project boundaries

- Controllers: `Controllers/`
- Models and enums: `Models/`
- EF Core context: `Data/`
- External integration: `Services/`
- Razor UI: `Views/`
- Static UI: `wwwroot/css/` and `wwwroot/js/`
- SQLite file: `bookmood-lite.db`

Use existing patterns rather than introducing APIs or frameworks outside the requested change.

