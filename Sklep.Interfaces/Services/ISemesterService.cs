using Sklep.Models.DTO.Semesters;
using Sklep.Models.Requests.Semesters;

namespace Sklep.Interfaces.Services
{
    public interface ISemesterService
    {
        Task<IList<SemesterDto>> GetAllSemesters();
        Task<SemesterDto?> GetSemester(int id);
        Task CreateSemester(CreateSemesterRequest request);
        Task UpdateSemester(UpdateSemesterRequest request);
        Task DeleteSemester(int id);
    }
}
