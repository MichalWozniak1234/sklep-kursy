namespace Sklep.Models.DTO.Semesters
{
    public class SemesterDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public int Type { get; set; }
        public int AcademicYearStart { get; set; }
        public int AcademicYearEnd { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public DateTime? EnrollmentStartAt { get; set; }
        public DateTime? EnrollmentEndAt { get; set; }
    }
}
