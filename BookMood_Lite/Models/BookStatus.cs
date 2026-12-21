using System.ComponentModel.DataAnnotations;

namespace BookMood.Models;

public enum BookStatus
{
    [Display(Name = "Want to Read")]
    WantToRead,
    Reading,
    Finished
}
