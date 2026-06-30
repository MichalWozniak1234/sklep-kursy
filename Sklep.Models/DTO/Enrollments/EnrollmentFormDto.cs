namespace Sklep.Models.DTO.Enrollments
{
    public class EnrollmentFormDto
    {
        public int Id { get; set; }
        public int BuyerProfileId { get; set; }
        public string BuyerFullName { get; set; } = string.Empty;
        public string BuyerEmail { get; set; } = string.Empty;
        public string SubjectCode { get; set; } = string.Empty;
        public string SubjectTitle { get; set; } = string.Empty;
        public string SemesterName { get; set; } = string.Empty;
        public string OrderNumber { get; set; } = string.Empty;
        public int Status { get; set; }
        public string StatusLabel { get; set; } = string.Empty;
        public DateTime ActivatedAt { get; set; }
        public DateTime? CompletedAt { get; set; }
        public DateTime? ExpiresAt { get; set; }
        public DateTime CreateDatetimeAt { get; set; }
    }
}
