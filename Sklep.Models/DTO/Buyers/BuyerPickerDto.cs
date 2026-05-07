namespace Sklep.Models.DTO.Buyers;

public class BuyerPickerDto
{
    public int Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string ContactEmail { get; set; } = string.Empty;
    public int OrderCount { get; set; }
    public string Status { get; set; } = string.Empty;
    public bool IsActive { get; set; }
}
