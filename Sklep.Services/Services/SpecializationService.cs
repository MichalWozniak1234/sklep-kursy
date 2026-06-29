using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Specializations;
using Sklep.Models.Requests.Specializations;

namespace Sklep.Services.Services;

public class SpecializationService : ISpecializationService
{
    private readonly ISpecializationRepository _repository;

    public SpecializationService(ISpecializationRepository repository)
    {
        _repository = repository;
    }

    public Task<IList<SpecializationDto>> GetAllSpecializations() => _repository.GetAllAsync();
    public Task<SpecializationDto?> GetSpecialization(int id) => _repository.GetByIdAsync(id);
    public Task<SpecializationDto> CreateSpecialization(CreateSpecializationRequest request) => _repository.CreateAsync(request);
    public Task<SpecializationDto?> UpdateSpecialization(UpdateSpecializationRequest request) => _repository.UpdateAsync(request);
    public Task DeleteSpecialization(int id) => _repository.DeleteAsync(id);
}
