---
name: bookmood-ai
description: Develop or troubleshoot Gemini recommendation and note-summary behavior in BookMood Lite safely.
---

# Working with the Gemini integration

- The integration lives in `Services/AiRecommendationService.cs`.
- Read configuration only through `GEMINI_API_KEY` or `Gemini:ApiKey`.
- Never log, commit or return API keys.
- Recommendation input must be limited to 500 characters and use only books from the supplied catalog.
- Recommendation generation must target only books with `WantToRead` status.
- Note summaries must be based only on the supplied notes for the supplied book.
- Preserve cancellation, HTTP status reporting, JSON parsing failures and clear user-facing configuration errors.
- Do not add automatic AI calls, background calls or calls containing note text unless the user submits the matching action.
- Keep `generationConfig.maxOutputTokens` bounded and document behavior changes.

