using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Universities;
using Sklep.Models.Requests.Universities;

namespace Sklep.Services.Services;

public class UniversityService : IUniversityService
{
    private readonly IUniversityRepository _repository;

    public UniversityService(IUniversityRepository repository)
    {
        _repository = repository;
    }

    public Task<IList<UniversityDto>> GetAllUniversities() => _repository.GetAllAsync();
    public Task<UniversityDto?> GetUniversity(int id) => _repository.GetByIdAsync(id);
    public Task<UniversityDto> CreateUniversity(CreateUniversityRequest request) => _repository.CreateAsync(request);
    public Task<UniversityDto?> UpdateUniversity(UpdateUniversityRequest request) => _repository.UpdateAsync(request);
    public Task DeleteUniversity(int id) => _repository.DeleteAsync(id);
}
