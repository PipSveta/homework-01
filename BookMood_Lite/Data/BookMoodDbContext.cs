using BookMood.Models;
using Microsoft.EntityFrameworkCore;

namespace BookMood.Data;

public class BookMoodDbContext(DbContextOptions<BookMoodDbContext> options) : DbContext(options)
{
    public DbSet<Book> Books => Set<Book>();
    public DbSet<BookNote> BookNotes => Set<BookNote>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Book>()
            .HasMany(book => book.Notes)
            .WithOne(note => note.Book)
            .HasForeignKey(note => note.BookId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
