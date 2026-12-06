using System.ComponentModel.DataAnnotations;

namespace api.Models
{
    public class AcademicProgram
    {
        [Key]
        public int ProgramID { get; set; }

        [Required]
        [MaxLength(150)]
        public string ProgramName { get; set; } = "";
        public ICollection<User> Users { get; set; } = new List<User>();
    }
}
