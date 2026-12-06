using System.ComponentModel.DataAnnotations;

namespace api.Models
{
    public class Role
    {
        [Key]
        public int RoleID { get; set; }

        [Required]
        [MaxLength(30)]
        public string RoleName { get; set; } = "";

        // Navigation property
        public ICollection<User> Users { get; set; } = new List<User>();
    }
}
