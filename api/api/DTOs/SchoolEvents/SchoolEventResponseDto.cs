namespace api.DTOs.SchoolEvents
{
    public class SchoolEventResponseDto
    {
        public int EventID { get; set; }
        public int CreatedBy { get; set; }

        public string CreatorFirstName { get; set; } = "";
        public string CreatorLastName { get; set; } = "";

        public string Title { get; set; } = "";
        public string? Description { get; set; }
        public string EventType { get; set; } = "";

        public DateTime CreatedAt { get; set; }

    }
}
