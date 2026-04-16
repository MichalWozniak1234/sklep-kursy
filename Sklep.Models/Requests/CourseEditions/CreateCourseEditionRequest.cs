namespace Sklep.Models.Requests.CourseEditions
{
    public class CreateCourseEditionRequest
    {
        public int CourseId { get; set; }
        public int SemesterId { get; set; }
        public string EditionCode { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public int Status { get; set; }
        public decimal Price { get; set; }
        public int Capacity { get; set; }
        public DateTime? EnrollmentStartAt { get; set; }
        public DateTime? EnrollmentEndAt { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public bool IsCertified { get; set; }
        public bool IsTranscriptAvailable { get; set; }
        public bool IsSubsidized { get; set; }
        public int TotalDurationMinutes { get; set; }
        public int LectureDurationMinutes { get; set; }
        public int ExerciseDurationMinutes { get; set; }
        public int ProjectDurationMinutes { get; set; }
        public string DefaultLocation { get; set; } = string.Empty;
        public string DefaultDeliveryMode { get; set; } = string.Empty;
        public int MainLecturerId { get; set; }
        public int? ExerciseLecturerId { get; set; }
        public int? ProjectSupervisorId { get; set; }
    }
}
