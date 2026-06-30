using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class CourseGroupStudentGroup : Rekord
{
    public int Id { get; set; }
    public int CourseGroupId { get; set; }
    public CourseGroup? CourseGroup { get; set; }
    public int StudentGroupId { get; set; }
    public StudentGroup? StudentGroup { get; set; }
}
