namespace Sklep.Models.DTO.Course
{
    public class CourseListItemDto
    {
        public int Id { get; set; }
        public int SubjectId { get; set; }
        public string SubjectCode { get; set; } = string.Empty;
        public string SubjectTitle { get; set; } = string.Empty;
        public int SemesterId { get; set; }
        public string Code { get; set; } = string.Empty;
        public string SemesterName { get; set; } = string.Empty;
        public int? MainLecturerId { get; set; }
        public string MainLecturerFullName { get; set; } = string.Empty;
        public bool IsPromoted { get; set; }
        public decimal Price { get; set; }
        public int Capacity { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public bool IsActive { get; set; }
        public int Status { get; set; }
        public string StatusLabel { get; set; } = string.Empty;
        public int MeetingCount { get; set; }
        public int OrderItemCount { get; set; }
        public int EnrollmentCount { get; set; }
        public int OccupiedSeats { get; set; }
        public int AvailableSeats { get; set; }
        public bool IsSoldOut { get; set; }
    }
}
