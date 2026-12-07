using System.ComponentModel.DataAnnotations;

namespace api.DTOs.Posts
{
    public class CreatePostDto
    {
        [MaxLength(1000)]
        public string? Content { get; set; }

        [MaxLength(500)]
        public string? ImageURL { get; set; }
    }
}
