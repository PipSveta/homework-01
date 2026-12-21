using System.Net.Http.Json;
using System.Text.Json;
using BookMood.Models;

namespace BookMood.Services;

public class AiRecommendationService(HttpClient httpClient, IConfiguration configuration)
{
    private const string Model = "gemini-2.5-flash";

    public Task<string> RecommendAsync(string mood, IReadOnlyCollection<Book> books, CancellationToken cancellationToken) =>
        GenerateAsync(
            $"You are a thoughtful reading companion. The reader feels: {mood}\n" +
            "Choose up to 3 suitable books from this list. Explain briefly why each fits the mood. " +
            "Use only the supplied books and do not invent titles.\n" +
            string.Join("\n", books.Select(book =>
                $"- {book.Title} by {book.Author}; genre: {book.Genre ?? "unspecified"}; mood tags: {book.MoodTags ?? "none"}")),
            cancellationToken);

    public Task<string> SummarizeNotesAsync(Book book, CancellationToken cancellationToken) =>
        GenerateAsync(
            $"Summarize the reader's notes for \"{book.Title}\" by {book.Author} into a concise set of key ideas. " +
            "Do not add facts that are not in the notes.\n\n" +
            string.Join("\n\n", book.Notes.OrderBy(note => note.CreatedAt).Select(note => note.Content)),
            cancellationToken);

    private async Task<string> GenerateAsync(string prompt, CancellationToken cancellationToken)
    {
        var apiKey = configuration["Gemini:ApiKey"] ?? configuration["GEMINI_API_KEY"];
        if (string.IsNullOrWhiteSpace(apiKey))
        {
            throw new InvalidOperationException(
                "Gemini is not configured. Set the GEMINI_API_KEY environment variable and restart BookMood Lite.");
        }

        var endpoint = $"https://generativelanguage.googleapis.com/v1beta/models/{Model}:generateContent";
        using var request = new HttpRequestMessage(HttpMethod.Post, endpoint)
        {
            Content = JsonContent.Create(new
            {
                contents = new[] { new { parts = new[] { new { text = prompt } } } },
                generationConfig = new { maxOutputTokens = 512 }
            })
        };
        request.Headers.Add("x-goog-api-key", apiKey);
        using var response = await httpClient.SendAsync(request, cancellationToken);

        if (!response.IsSuccessStatusCode)
        {
            var details = await response.Content.ReadAsStringAsync(cancellationToken);
            var safeDetails = details.Length > 500 ? details[..500] : details;
            throw new HttpRequestException($"Gemini request failed ({(int)response.StatusCode}): {safeDetails}");
        }

        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync(cancellationToken));
        var root = document.RootElement;
        if (!root.TryGetProperty("candidates", out var candidates) ||
            candidates.ValueKind != JsonValueKind.Array ||
            candidates.GetArrayLength() == 0 ||
            !candidates[0].TryGetProperty("content", out var content) ||
            !content.TryGetProperty("parts", out var parts) ||
            parts.ValueKind != JsonValueKind.Array ||
            parts.GetArrayLength() == 0 ||
            !parts[0].TryGetProperty("text", out var textElement))
        {
            throw new InvalidOperationException("Gemini returned no generated text.");
        }

        var text = textElement.GetString();

        return string.IsNullOrWhiteSpace(text)
            ? throw new InvalidOperationException("Gemini returned an empty response.")
            : text;
    }
}
