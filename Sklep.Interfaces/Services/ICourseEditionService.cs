using Sklep.Models.DTO.CourseEditions;
using Sklep.Models.Requests.CourseEditions;

namespace Sklep.Interfaces.Services
{
    public interface ICourseEditionService
    {
        Task<IList<CourseEditionDto>> GetAllCourseEditions();
        Task<CourseEditionDto?> GetCourseEdition(int id);
        Task CreateCourseEdition(CreateCourseEditionRequest request);
        Task UpdateCourseEdition(UpdateCourseEditionRequest request);
        Task DeleteCourseEdition(int id);
    }
}
