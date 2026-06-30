using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.StudyTypes;
using Sklep.Models.Requests.StudyTypes;

namespace Sklep.Services.Services;

public class StudyTypeService : IStudyTypeService
{
    private readonly IStudyTypeRepository _repository;

    public StudyTypeService(IStudyTypeRepository repository)
    {
        _repository = repository;
    }

    public Task<IList<StudyTypeDto>> GetAllStudyTypes() => _repository.GetAllAsync();
    public Task<StudyTypeDto?> GetStudyType(int id) => _repository.GetByIdAsync(id);
    public Task<StudyTypeDto> CreateStudyType(CreateStudyTypeRequest request) => _repository.CreateAsync(request);
    public Task<StudyTypeDto?> UpdateStudyType(UpdateStudyTypeRequest request) => _repository.UpdateAsync(request);
    public Task DeleteStudyType(int id) => _repository.DeleteAsync(id);
}
