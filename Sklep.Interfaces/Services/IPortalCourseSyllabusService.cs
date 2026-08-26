using Sklep.Models.DTO.Syllabus;
using Sklep.Models.Requests.Syllabus;

namespace Sklep.Interfaces.Services;

public interface IPortalCourseSyllabusService
{
    Task<CourseSyllabusDto?> GetForStudentAsync(string userId, int courseId);
    Task<CourseSyllabusDto?> GetForLecturerAsync(string userId, int courseId);
    Task<CourseSyllabusDto?> SaveForLecturerAsync(string userId, int courseId, SaveCourseSyllabusRequest request);
}
