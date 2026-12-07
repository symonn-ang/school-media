using System.ComponentModel.DataAnnotations;

namespace api.DTOs.Comments
{
    public class UpdateCommentDto
    {
        [Required]
        [MaxLength(500)]
        public string Content { get; set; } = "";
    }
}
