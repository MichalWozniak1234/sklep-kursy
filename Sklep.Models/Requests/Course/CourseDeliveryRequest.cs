namespace Sklep.Models.Requests.Course
{
    public class CourseDeliveryRequest
    {
        public int CourseDeliveryFormId { get; set; }
        public int? LecturerId { get; set; }
        public int DurationMinutes { get; set; }
        public int SortOrder { get; set; }
    }
}
