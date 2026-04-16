namespace Sklep.Models.DTO.CourseEditions
{
    public class CourseEditionDto
    {
        public int Id { get; set; }
        public int CourseId { get; set; }
        public string CourseCode { get; set; } = string.Empty;
        public string CourseTitle { get; set; } = string.Empty;
        public int SemesterId { get; set; }
        public string EditionCode { get; set; } = string.Empty;
        public string SemesterName { get; set; } = string.Empty;
        public int? MainLecturerId { get; set; }
        public string MainLecturerFullName { get; set; } = string.Empty;
        public int? ExerciseLecturerId { get; set; }
        public string ExerciseLecturerFullName { get; set; } = string.Empty;
        public int? ProjectSupervisorId { get; set; }
        public string ProjectSupervisorFullName { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int Capacity { get; set; }
        public DateTime? EnrollmentStartAt { get; set; }
        public DateTime? EnrollmentEndAt { get; set; }
        public string DefaultDeliveryMode { get; set; } = string.Empty;
        public string DefaultLocation { get; set; } = string.Empty;
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public bool IsActive { get; set; }
        public int Status { get; set; }
        public string StatusLabel { get; set; } = string.Empty;
        public bool IsCertified { get; set; }
        public bool IsTranscriptAvailable { get; set; }
        public bool IsSubsidized { get; set; }
        public int TotalDurationMinutes { get; set; }
        public int LectureDurationMinutes { get; set; }
        public int ExerciseDurationMinutes { get; set; }
        public int ProjectDurationMinutes { get; set; }
        public int MeetingCount { get; set; }
        public int OrderItemCount { get; set; }
        public int EnrollmentCount { get; set; }
    }
}
