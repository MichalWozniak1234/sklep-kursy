namespace Sklep.Models.Requests.Subject
{
    public class SubjectDeliveryRequest
    {
        public int? Id { get; set; }
        public int CourseDeliveryFormId { get; set; }
        public int DurationMinutes { get; set; }
        public int SortOrder { get; set; }
    }
}
