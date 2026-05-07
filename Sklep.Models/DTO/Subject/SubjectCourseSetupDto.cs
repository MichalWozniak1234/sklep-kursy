namespace Sklep.Models.DTO.Subject;

public class SubjectCourseSetupDto
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public decimal SuggestedPrice { get; set; }
    public IList<SubjectDeliveryDto> Deliveries { get; set; } = new List<SubjectDeliveryDto>();
}
