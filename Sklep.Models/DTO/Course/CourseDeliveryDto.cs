namespace Sklep.Models.DTO.Course
{
    public class CourseDeliveryDto
    {
        public int Id { get; set; }
        public int SubjectDeliveryId { get; set; }
        public int CourseDeliveryFormId { get; set; }
        public string CourseDeliveryFormName { get; set; } = string.Empty;
        public IList<CourseDeliveryLecturerDto> Lecturers { get; set; } = new List<CourseDeliveryLecturerDto>();
        public int DurationMinutes { get; set; }
        public int SortOrder { get; set; }
    }
}
