namespace api.DTOs.Reports
{
    public class ReportResponseDto
    {
        public int ReportID { get; set; }

        public int ReporterID { get; set; }
        public string ReporterFirstName { get; set; } = "";
        public string ReporterLastName { get; set; } = "";

        public int PostID { get; set; }
        public string? PostContent { get; set; }

        public string Reason { get; set; } = "";
        public string Status { get; set; } = "";

        public int? ReviewedBy { get; set; }
        public string? ReviewerFirstName { get; set; }
        public string? ReviewerLastName { get; set; }

        public DateTime CreatedAt { get; set; }
        public DateTime? ReviewedAt { get; set; }
    }
}
