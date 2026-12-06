using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace api.Models
{
    public class Follow
    {
        [Key]
        public int FollowID { get; set; }

        [Required]
        public int FollowerID { get; set; }

        [Required]
        public int FollowingID { get; set; }

        public DateTime CreatedAt { get; set; }

        // Navigation properties
        [ForeignKey(nameof(FollowerID))]
        public User Follower { get; set; } = null!;

        [ForeignKey(nameof(FollowingID))]
        public User Following { get; set; } = null!;
    }
}
