namespace Sklep.Models.Requests.Subject
{
    public class CreateSubjectRequest
    {
        public string Code { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public bool IsPromoted { get; set; }
        public int CategoryId { get; set; }
    }
}
