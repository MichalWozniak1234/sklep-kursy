using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.FieldOfStudies;
using Sklep.Models.Requests.FieldOfStudies;

namespace Sklep.Services.Services;

public class FieldOfStudyService : IFieldOfStudyService
{
    private readonly IFieldOfStudyRepository _repository;

    public FieldOfStudyService(IFieldOfStudyRepository repository)
    {
        _repository = repository;
    }

    public Task<IList<FieldOfStudyDto>> GetAllFieldOfStudies() => _repository.GetAllAsync();
    public Task<FieldOfStudyDto?> GetFieldOfStudy(int id) => _repository.GetByIdAsync(id);
    public Task<FieldOfStudyDto> CreateFieldOfStudy(CreateFieldOfStudyRequest request) => _repository.CreateAsync(request);
    public Task<FieldOfStudyDto?> UpdateFieldOfStudy(UpdateFieldOfStudyRequest request) => _repository.UpdateAsync(request);
    public Task DeleteFieldOfStudy(int id) => _repository.DeleteAsync(id);
}
