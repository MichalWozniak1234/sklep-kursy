namespace Sklep.Models.Requests.Course
{
    public class CourseDeliveryRequest
    {
        public int? Id { get; set; }
        public int SubjectDeliveryId { get; set; }
        public IList<CourseDeliveryLecturerRequest> Lecturers { get; set; } = new List<CourseDeliveryLecturerRequest>();
        public int SortOrder { get; set; }
    }
}
