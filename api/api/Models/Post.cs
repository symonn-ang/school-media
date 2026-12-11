using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace api.Models
{
    public class Post
    {
        [Key]
        public int PostID { get; set; }
        
        [Required]
        public int UserID { get; set; }

        [MaxLength(1000)]
        public string? Content { get; set; }

        [MaxLength(500)]
        public string? ImageURL { get; set; }

        public int LikeCount { get; set; } = 0;

        public int CommentCount { get; set; } = 0;

        public DateTime CreatedAt { get; set; }

        public DateTime? UpdatedAt { get; set; }
        public bool IsDeleted { get; set; } = false;

        public DateTime? DeletedAt { get; set; }

        public int? DeletedBy { get; set; }

        [ForeignKey(nameof(DeletedBy))]
        public User? DeletingUser { get; set; }

        [ForeignKey(nameof(UserID))]    
        public User User { get; set; } = null!;

        public ICollection<Comment> Comments { get; set; } = new List<Comment>();
        public ICollection<Like> Likes { get; set; } = new List<Like>();
        public ICollection<Report> Reports { get; set; } = new List<Report>();
    }
}
