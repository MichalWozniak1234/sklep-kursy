namespace Sklep.Models.DTO.Enrollments
{
    public class EnrollmentDto
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public int BuyerProfileId { get; set; }
        public string BuyerFullName { get; set; } = string.Empty;
        public string BuyerEmail { get; set; } = string.Empty;
        public int CourseEditionId { get; set; }
        public string CourseEditionCode { get; set; } = string.Empty;
        public int CourseId { get; set; }
        public string CourseCode { get; set; } = string.Empty;
        public string CourseTitle { get; set; } = string.Empty;
        public string SemesterName { get; set; } = string.Empty;
        public int OrderItemId { get; set; }
        public string OrderNumber { get; set; } = string.Empty;
        public int Status { get; set; }
        public string StatusLabel { get; set; } = string.Empty;
        public decimal ProgressPercentage { get; set; }
        public DateTime ActivatedAt { get; set; }
        public DateTime? CompletedAt { get; set; }
        public DateTime? ExpiresAt { get; set; }
        public DateTime CreateDatetimeAt { get; set; }
    }
}
