namespace Sklep.Models.DTO.Course
{
    public class CourseDeliveryLecturerDto
    {
        public int Id { get; set; }
        public int LecturerId { get; set; }
        public string LecturerFullName { get; set; } = string.Empty;
        public int SortOrder { get; set; }
    }
}
