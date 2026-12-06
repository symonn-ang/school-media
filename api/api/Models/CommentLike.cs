using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace api.Models
{
    public class CommentLike
    {
        [Key]
        public int CommentLikeID { get; set; }

        [Required]
        public int CommentID { get; set; }

        [Required]
        public int UserID { get; set; }

        public DateTime CreatedAt { get; set; }

        [ForeignKey(nameof(CommentID))]
        public Comment Comment { get; set; } = null!;

        [ForeignKey(nameof(UserID))]
        public User User { get; set; } = null!;
    }
}
