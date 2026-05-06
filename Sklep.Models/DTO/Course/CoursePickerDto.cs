namespace Sklep.Models.DTO.Course
{
    public class CoursePickerDto
    {
        public int Id { get; set; }
        public string Code { get; set; } = string.Empty;
        public string SubjectCode { get; set; } = string.Empty;
        public string SubjectTitle { get; set; } = string.Empty;
        public string SemesterName { get; set; } = string.Empty;
        public string MainLecturerFullName { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int Capacity { get; set; }
        public int OccupiedSeats { get; set; }
        public int AvailableSeats { get; set; }
        public bool IsAvailableForOrder { get; set; }
        public bool IsActive { get; set; }
        public int Status { get; set; }
        public string StatusLabel { get; set; } = string.Empty;
    }
}
