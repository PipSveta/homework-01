using System.ComponentModel.DataAnnotations;

namespace BookMood.Models;

public class Book
{
    public int Id { get; set; }

    [Required, StringLength(200)]
    public string Title { get; set; } = "";

    [Required, StringLength(160)]
    public string Author { get; set; } = "";

    [StringLength(100)]
    public string? Genre { get; set; }

    [StringLength(250)]
    [Display(Name = "Mood Tags")]
    public string? MoodTags { get; set; }

    public BookStatus Status { get; set; } = BookStatus.WantToRead;

    [Range(1, 5)]
    public int? Rating { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<BookNote> Notes { get; set; } = [];
}
