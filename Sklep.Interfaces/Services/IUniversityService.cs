using Sklep.Models.DTO.Universities;
using Sklep.Models.Requests.Universities;

namespace Sklep.Interfaces.Services;

public interface IUniversityService
{
    Task<IList<UniversityDto>> GetAllUniversities();
    Task<UniversityDto?> GetUniversity(int id);
    Task<UniversityDto> CreateUniversity(CreateUniversityRequest request);
    Task<UniversityDto?> UpdateUniversity(UpdateUniversityRequest request);
    Task DeleteUniversity(int id);
}
