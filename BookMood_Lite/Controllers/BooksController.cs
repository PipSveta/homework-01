using BookMood.Data;
using BookMood.Models;
using BookMood.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BookMood.Controllers;

public class BooksController(
    BookMoodDbContext database,
    AiRecommendationService aiService,
    ILogger<BooksController> logger) : Controller
{
    public async Task<IActionResult> Index(string? search, BookStatus? status)
    {
        var query = database.Books.AsQueryable();
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            query = query.Where(book => book.Title.Contains(term) || book.Author.Contains(term));
        }

        if (status.HasValue)
            query = query.Where(book => book.Status == status.Value);

        ViewBag.Search = search;
        ViewBag.Status = status;
        return View(await query.OrderByDescending(book => book.CreatedAt).ToListAsync());
    }

    public IActionResult Create() => View("Create", new Book());

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Create(Book book)
    {
        if (!ModelState.IsValid)
            return View(book);

        database.Books.Add(book);
        await database.SaveChangesAsync();
        return RedirectToAction(nameof(Details), new { id = book.Id });
    }

    public async Task<IActionResult> Edit(int id)
    {
        var book = await database.Books.FindAsync(id);
        return book is null ? NotFound() : View(book);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Edit(int id, Book book)
    {
        if (id != book.Id)
            return BadRequest();
        if (!ModelState.IsValid)
            return View(book);

        var existing = await database.Books.FindAsync(id);
        if (existing is null)
            return NotFound();

        existing.Title = book.Title;
        existing.Author = book.Author;
        existing.Genre = book.Genre;
        existing.MoodTags = book.MoodTags;
        existing.Status = book.Status;
        existing.Rating = book.Rating;
        await database.SaveChangesAsync();
        return RedirectToAction(nameof(Details), new { id = book.Id });
    }

    public async Task<IActionResult> Details(int id)
    {
        var book = await database.Books.Include(item => item.Notes)
            .FirstOrDefaultAsync(item => item.Id == id);
        return book is null ? NotFound() : View(book);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> AddNote(int id, string content)
    {
        var book = await database.Books.FindAsync(id);
        if (book is null)
            return NotFound();
        if (string.IsNullOrWhiteSpace(content) || content.Length > 4000)
        {
            TempData["Error"] = "Enter a note of up to 4,000 characters.";
            return RedirectToAction(nameof(Details), new { id });
        }

        database.BookNotes.Add(new BookNote { BookId = id, Content = content.Trim() });
        await database.SaveChangesAsync();
        return RedirectToAction(nameof(Details), new { id });
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Delete(int id)
    {
        var book = await database.Books.FindAsync(id);
        if (book is null)
            return NotFound();

        database.Books.Remove(book);
        await database.SaveChangesAsync();
        return RedirectToAction(nameof(Index));
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Recommend(string mood)
    {
        if (string.IsNullOrWhiteSpace(mood) || mood.Length > 500)
        {
            TempData["Error"] = "Describe your mood in up to 500 characters.";
            return RedirectToAction(nameof(Index));
        }

        var books = await database.Books
            .Where(book => book.Status == BookStatus.WantToRead)
            .ToListAsync();
        if (books.Count == 0)
        {
            TempData["Error"] = "Add a book with the Want to Read status before asking for a recommendation.";
            return RedirectToAction(nameof(Index));
        }

        try
        {
            TempData["Recommendation"] = await aiService.RecommendAsync(mood.Trim(), books, HttpContext.RequestAborted);
        }
        catch (Exception exception) when (exception is InvalidOperationException or HttpRequestException or System.Text.Json.JsonException)
        {
            logger.LogWarning(exception, "Could not generate a book recommendation.");
            TempData["Error"] = exception.Message;
        }

        return RedirectToAction(nameof(Index));
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Summarize(int id)
    {
        var book = await database.Books.Include(item => item.Notes)
            .FirstOrDefaultAsync(item => item.Id == id);
        if (book is null)
            return NotFound();
        if (book.Notes.Count == 0)
        {
            TempData["Error"] = "Add at least one note before creating a summary.";
            return RedirectToAction(nameof(Details), new { id });
        }

        try
        {
            TempData["Summary"] = await aiService.SummarizeNotesAsync(book, HttpContext.RequestAborted);
        }
        catch (Exception exception) when (exception is InvalidOperationException or HttpRequestException or System.Text.Json.JsonException)
        {
            logger.LogWarning(exception, "Could not summarize notes for book {BookId}.", id);
            TempData["Error"] = exception.Message;
        }

        return RedirectToAction(nameof(Details), new { id });
    }
}
