# BookMood Lite

BookMood Lite is a small ASP.NET Core MVC reading journal backed by a local SQLite database. Entity Framework Core creates `bookmood-lite.db` in the project directory the first time the app runs.

## Run locally

From this directory:

```powershell
dotnet run
```

Open the local URL printed by ASP.NET Core. No separate database server is required; books and notes are stored in `bookmood-lite.db`.

## Gemini AI features

Mood recommendations and note summaries use Gemini only when the user explicitly submits the matching form. Configure an API key in the process environment before starting the app:

```powershell
$env:GEMINI_API_KEY = "your-key"
dotnet run
```

Without a key, the catalog and notes continue to work; AI actions show a configuration message. Notes are sent to Gemini only when the summary action is submitted. The app reads `GEMINI_API_KEY` or the `Gemini:ApiKey` configuration value; do not commit keys to source control.

## Copilot Skills

Инструкции для Copilot размещены в `.github/skills/`:

- `bookmood-feature` — разработка функций MVC-приложения.
- `bookmood-ui` — Razor-представления и адаптивный интерфейс.
- `bookmood-ai` — безопасная интеграция с Gemini.
- `bookmood-sqlite` — EF Core и SQLite-схема.
- `bookmood-testing` — сборка и проверка локальной базы и приложения.

Спецификации будущих функций находятся в `specs/`. Общие правила работы над проектом описаны в `AGENTS.md`.
