using Sklep.Models.DTO.Semesters;

namespace Sklep.Interfaces.Services
{
    public interface ISemesterService
    {
        Task<IList<SemesterDto>> GetAllSemesters();
        Task<SemesterDto?> GetSemester(int id);
    }
}
