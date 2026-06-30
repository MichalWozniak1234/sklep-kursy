using Sklep.Models.DTO.LecturerCourses;

namespace Sklep.Interfaces.Repositories;

public interface IPortalLecturerCourseRepository
{
    Task<IList<MyLecturerCourseListItemDto>> GetMyCoursesForLecturerUserAsync(
        string userId,
        int? semesterId = null);
    Task<LecturerCoursesContextDto> GetCoursesContextForLecturerUserAsync(string userId);
    Task<MyLecturerCourseDetailDto?> GetMyCourseDetailForLecturerUserAsync(string userId, int courseId);
}
