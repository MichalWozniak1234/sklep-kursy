namespace Sklep.Models.DTO.Course
{
    public class PublicCourseDetailDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int CategoryId { get; set; }
        public string CategoryName { get; set; } = string.Empty;
        public string CategoryIcon { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int DurationMinutes { get; set; }
        public string? ImageUrl { get; set; }
        public bool IsPromoted { get; set; }
        public string Code { get; set; } = string.Empty;
        public string StatusLabel { get; set; } = string.Empty;
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public DateTime? EnrollmentStartAt { get; set; }
        public DateTime? EnrollmentEndAt { get; set; }
        public bool IsCertified { get; set; }
        public bool IsTranscriptAvailable { get; set; }
        public bool IsSubsidized { get; set; }
    }
}
