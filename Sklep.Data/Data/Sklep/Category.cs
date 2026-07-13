using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class Category : Rekord
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Icon { get; set; } = "bi-tag";
    public bool IsVisibleOnPortal { get; set; } = true;
    public ICollection<Subject> Subjects { get; set; } = new List<Subject>();
    public ICollection<CourseImageLibraryItem> CourseImageLibraryItems { get; set; } =
        new List<CourseImageLibraryItem>();
}
