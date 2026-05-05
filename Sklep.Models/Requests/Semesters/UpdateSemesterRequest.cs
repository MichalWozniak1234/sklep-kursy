using System.ComponentModel.DataAnnotations;

namespace Sklep.Models.Requests.Semesters
{
    public class UpdateSemesterRequest
    {
        [Range(1, int.MaxValue)]
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [Range(0, 1)]
        public int Type { get; set; }

        [Range(2000, 3000)]
        public int AcademicYearStart { get; set; }

        [Range(2000, 3000)]
        public int AcademicYearEnd { get; set; }

        public DateTime StartDate { get; set; }

        public DateTime EndDate { get; set; }

        public DateTime? EnrollmentStartAt { get; set; }

        public DateTime? EnrollmentEndAt { get; set; }
    }
}
