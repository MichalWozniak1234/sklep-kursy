using Sklep.Models.DTO.LecturerCourses;

namespace Sklep.Interfaces.Services;

public interface IPortalLecturerCoursesService
{
    Task<IList<MyLecturerCourseListItemDto>> GetMyCoursesForLecturerUserAsync(string userId);
    Task<MyLecturerCourseDetailDto?> GetMyCourseDetailForLecturerUserAsync(string userId, int courseId);
}
