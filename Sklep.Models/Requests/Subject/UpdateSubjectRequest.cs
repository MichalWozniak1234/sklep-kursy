namespace Sklep.Models.Requests.Subject
{
    public class UpdateSubjectRequest
    {
        public int Id { get; set; }
        public string Code { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int CategoryId { get; set; }
        public int? Ects { get; set; }
        public IList<SubjectDeliveryRequest> Deliveries { get; set; } = new List<SubjectDeliveryRequest>();
    }
}
