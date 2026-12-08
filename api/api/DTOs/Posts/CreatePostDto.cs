
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace api.DTOs.Posts
{
    public class CreatePostDto
    {
        [MaxLength(1000)]
        public string? Content { get; set; }

        public IFormFile? Image { get; set; }
    }
}
