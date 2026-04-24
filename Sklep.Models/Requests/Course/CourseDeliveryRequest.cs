namespace Sklep.Models.Requests.Course
{
    public class CourseDeliveryRequest
    {
        public int? Id { get; set; }
        public int SubjectDeliveryId { get; set; }
        public int? LecturerId { get; set; }
        public int SortOrder { get; set; }
    }
}
