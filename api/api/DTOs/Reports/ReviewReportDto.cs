using System.ComponentModel.DataAnnotations;

namespace api.DTOs.Reports
{
    public class ReviewReportDto
    {
        [Required]
        public string Status { get; set; } = "";
    }
}
