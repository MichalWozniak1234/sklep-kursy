using Sklep.Models.DTO.Enrollments;

namespace Sklep.Models.DTO.LecturerCourses;

public class LecturerCoursesContextDto
{
    public int? DefaultSemesterId { get; set; }
    public IList<MyAcademicSemesterListItemDto> AcademicSemesters { get; set; } =
        new List<MyAcademicSemesterListItemDto>();
}
