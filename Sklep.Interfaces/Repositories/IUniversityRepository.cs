using Sklep.Models.DTO.Universities;
using Sklep.Models.Requests.Universities;

namespace Sklep.Interfaces.Repositories;

public interface IUniversityRepository
{
    Task<IList<UniversityDto>> GetAllAsync();
    Task<UniversityDto?> GetByIdAsync(int id);
    Task<UniversityDto> CreateAsync(CreateUniversityRequest request);
    Task<UniversityDto?> UpdateAsync(UpdateUniversityRequest request);
    Task DeleteAsync(int id);
}
