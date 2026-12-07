namespace api.DTOs.AuditLogs
{
    public class AuditLogResponseDto
    {
        public int LogID { get; set; }

        public int? UserID { get; set; }

        public string? UserFirstName { get; set; }
        public string? UserLastName { get; set; }

        public string Action { get; set; } = "";

        public string? Details { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}
