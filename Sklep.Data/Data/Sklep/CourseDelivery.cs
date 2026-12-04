using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class CourseDelivery : Rekord
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public Course? Course { get; set; }
    public int SubjectDeliveryId { get; set; }
    public SubjectDelivery? SubjectDelivery { get; set; }
    public int CourseDeliveryFormId { get; set; }
    public CourseDeliveryForm? CourseDeliveryForm { get; set; }
    public int DurationMinutes { get; set; }
    public int SortOrder { get; set; }
    public ICollection<CourseDeliveryLecturer> Lecturers { get; set; } = new List<CourseDeliveryLecturer>();
    public ICollection<CourseMeeting> Meetings { get; set; } = new List<CourseMeeting>();
    public ICollection<CourseGradeComponent> GradeComponents { get; set; } = new List<CourseGradeComponent>();
    public ICollection<CourseTask> Tasks { get; set; } = new List<CourseTask>();
    public ICollection<CourseTest> Tests { get; set; } = new List<CourseTest>();
    public ICollection<CourseDeliveryMaterialFolder> MaterialFolders { get; set; } = new List<CourseDeliveryMaterialFolder>();
    public ICollection<CourseDeliveryMaterial> Materials { get; set; } = new List<CourseDeliveryMaterial>();
}
