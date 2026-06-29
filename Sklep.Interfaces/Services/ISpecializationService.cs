using Sklep.Models.DTO.Specializations;
using Sklep.Models.Requests.Specializations;

namespace Sklep.Interfaces.Services;

public interface ISpecializationService
{
    Task<IList<SpecializationDto>> GetAllSpecializations();
    Task<SpecializationDto?> GetSpecialization(int id);
    Task<SpecializationDto> CreateSpecialization(CreateSpecializationRequest request);
    Task<SpecializationDto?> UpdateSpecialization(UpdateSpecializationRequest request);
    Task DeleteSpecialization(int id);
}
