using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.StudyLanguages;
using Sklep.Models.Requests.StudyLanguages;

namespace Sklep.Services.Services;

public class StudyLanguageService : IStudyLanguageService
{
    private readonly IStudyLanguageRepository _repository;

    public StudyLanguageService(IStudyLanguageRepository repository)
    {
        _repository = repository;
    }

    public Task<IList<StudyLanguageDto>> GetAllStudyLanguages() => _repository.GetAllAsync();
    public Task<StudyLanguageDto?> GetStudyLanguage(int id) => _repository.GetByIdAsync(id);
    public Task<StudyLanguageDto> CreateStudyLanguage(CreateStudyLanguageRequest request) => _repository.CreateAsync(request);
    public Task<StudyLanguageDto?> UpdateStudyLanguage(UpdateStudyLanguageRequest request) => _repository.UpdateAsync(request);
    public Task DeleteStudyLanguage(int id) => _repository.DeleteAsync(id);
}
