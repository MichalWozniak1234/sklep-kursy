using Sklep.Models.DTO.Syllabus;
using Sklep.Models.Requests.Syllabus;

namespace Sklep.Interfaces.Repositories;

public interface IPortalCourseSyllabusRepository
{
    Task<CourseSyllabusDto?> GetForStudentAsync(string userId, int courseId);
    Task<CourseSyllabusDto?> GetForLecturerAsync(string userId, int courseId);
    Task<CourseSyllabusDto?> SaveForLecturerAsync(string userId, int courseId, SaveCourseSyllabusRequest request);
}
