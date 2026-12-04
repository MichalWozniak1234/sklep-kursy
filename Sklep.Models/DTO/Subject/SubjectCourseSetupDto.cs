namespace Sklep.Models.DTO.Subject;

public class SubjectCourseSetupDto
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int CategoryId { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public decimal SuggestedPrice { get; set; }
    public IList<SubjectDeliveryDto> Deliveries { get; set; } = new List<SubjectDeliveryDto>();
}
