---
name: bookmood-sqlite
description: Modify BookMood Lite EF Core models or SQLite persistence without losing existing local data.
---

# Working with SQLite and EF Core

1. Read `Data/BookMoodDbContext.cs`, models and the existing database configuration.
2. Prefer an EF Core migration for persistent schema changes. Do not rely on `EnsureCreatedAsync()` to migrate an existing SQLite database.
3. Preserve existing `Books.Id`, `BookNotes.Id` and cascade deletion semantics.
4. Keep UTC timestamps and validation constraints explicit.
5. Include seed, downgrade and data-preservation decisions in the feature specification.
6. Do not commit test changes to `bookmood-lite.db`.
7. Validate data remains readable after an update and that foreign-key relationships remain intact.

