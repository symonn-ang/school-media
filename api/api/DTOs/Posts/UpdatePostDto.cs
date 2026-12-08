
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace api.DTOs.Posts
{
    public class UpdatePostDto
    {
        [MaxLength(1000)]
        public string? Content { get; set; }

        public IFormFile? Image { get; set; }

        public bool RemoveImage { get; set; }
    }
}
