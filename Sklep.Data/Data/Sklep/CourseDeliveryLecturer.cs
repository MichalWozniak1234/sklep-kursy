using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class CourseDeliveryLecturer : Rekord
{
    public int Id { get; set; }
    public int CourseDeliveryId { get; set; }
    public CourseDelivery? CourseDelivery { get; set; }
    public int LecturerId { get; set; }
    public Lecturer? Lecturer { get; set; }
    public int SortOrder { get; set; }
}
