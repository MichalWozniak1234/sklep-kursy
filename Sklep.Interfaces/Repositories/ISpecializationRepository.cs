using Sklep.Models.DTO.Specializations;
using Sklep.Models.Requests.Specializations;

namespace Sklep.Interfaces.Repositories;

public interface ISpecializationRepository
{
    Task<IList<SpecializationDto>> GetAllAsync();
    Task<SpecializationDto?> GetByIdAsync(int id);
    Task<SpecializationDto> CreateAsync(CreateSpecializationRequest request);
    Task<SpecializationDto?> UpdateAsync(UpdateSpecializationRequest request);
    Task DeleteAsync(int id);
}
