namespace Sklep.Models.DTO.Courses
{
    public class CourseDto
    {
        public int Id { get; set; }

        public string Code { get; set; } = string.Empty;

        public string Title { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        public decimal Price { get; set; }

        public int CategoryId { get; set; }

        public string CategoryName { get; set; } = string.Empty;

        public int LecturerId { get; set; }

        public string LecturerFullName { get; set; } = string.Empty;
    }
}