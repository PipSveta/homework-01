using System.ComponentModel.DataAnnotations;

namespace BookMood.Models;

public class BookNote
{
    public int Id { get; set; }

    public int BookId { get; set; }

    [Required, StringLength(4000)]
    public string Content { get; set; } = "";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Book Book { get; set; } = null!;
}
