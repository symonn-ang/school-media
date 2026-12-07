using System.ComponentModel.DataAnnotations;

namespace api.DTOs.SchoolEvents
{
    public class CreateSchoolEventDto
    {
        [Required]
        [MaxLength(150)]
        public string Title { get; set; } = "";

        [MaxLength(1000)]
        public string? Description { get; set; }

        [Required]
        [MaxLength(30)]
        public string EventType { get; set; } = "";
    }
}
