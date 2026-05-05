using Sklep.Models.DTO.Semesters;
using Sklep.Models.Requests.Semesters;

namespace Sklep.Interfaces.Services
{
    public interface ISemesterService
    {
        Task<IList<SemesterDto>> GetAllSemesters();
        Task<SemesterDto?> GetSemester(int id);
        Task<SemesterDto> CreateSemester(CreateSemesterRequest request);
        Task<SemesterDto?> UpdateSemester(UpdateSemesterRequest request);
        Task DeleteSemester(int id);
    }
}
