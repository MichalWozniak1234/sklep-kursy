namespace Sklep.Models.DTO.Course
{
    public class CourseDeliveryDto
    {
        public int Id { get; set; }
        public int SubjectDeliveryId { get; set; }
        public int CourseDeliveryFormId { get; set; }
        public string CourseDeliveryFormName { get; set; } = string.Empty;
        public int? LecturerId { get; set; }
        public string LecturerFullName { get; set; } = string.Empty;
        public int DurationMinutes { get; set; }
        public int SortOrder { get; set; }
    }
}
