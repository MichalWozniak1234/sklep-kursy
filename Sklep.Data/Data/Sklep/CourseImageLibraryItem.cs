using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class CourseImageLibraryItem : Rekord
{
    public int Id { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public int CategoryId { get; set; }
    public Category? Category { get; set; }
    public bool IsActive { get; set; } = true;
    public bool IsAiGenerated { get; set; }
}
