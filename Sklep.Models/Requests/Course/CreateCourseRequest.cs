namespace Sklep.Models.Requests.Course
{
    public class CreateCourseRequest
    {
        public int SubjectId { get; set; }
        public int SemesterId { get; set; }
        public int? MainLecturerId { get; set; }
        public string Code { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public int Status { get; set; }
        public bool IsPromoted { get; set; }
        public decimal Price { get; set; }
        public int Capacity { get; set; }
        public DateTime? EnrollmentStartAt { get; set; }
        public DateTime? EnrollmentEndAt { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public bool IsCertified { get; set; }
        public bool IsTranscriptAvailable { get; set; }
        public bool IsSubsidized { get; set; }
        public string DefaultLocation { get; set; } = string.Empty;
        public string? ImageUrl { get; set; }
        public int? DefaultDeliveryModeId { get; set; }
        public IList<CourseDeliveryRequest> Deliveries { get; set; } =
            new List<CourseDeliveryRequest>();
    }
}
