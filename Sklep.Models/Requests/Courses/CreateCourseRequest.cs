namespace Sklep.Models.Requests.Courses
{
    public class CreateCourseRequest
    {
        public string Code { get; set; } = string.Empty;

        public string Title { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        public decimal Price { get; set; }

        public int CategoryId { get; set; }

        public int LecturerId { get; set; }
    }
}