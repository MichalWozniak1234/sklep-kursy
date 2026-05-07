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
        public string MainLecturerFullName { get; set; } = string.Empty;
        public bool IsPromoted { get; set; }
        public decimal Price { get; set; }
        public bool IsActive { get; set; }
        public int Status { get; set; }
        public string StatusLabel { get; set; } = string.Empty;
    }
}
