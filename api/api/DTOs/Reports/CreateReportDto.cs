using System.ComponentModel.DataAnnotations;

namespace api.DTOs.Reports
{
    public class CreateReportDto
    {
        [Required]
        [MaxLength(500)]
        public string Reason { get; set; } = "";
    }
}
