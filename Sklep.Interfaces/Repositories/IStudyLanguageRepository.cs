using Sklep.Models.DTO.StudyLanguages;
using Sklep.Models.Requests.StudyLanguages;

namespace Sklep.Interfaces.Repositories;

public interface IStudyLanguageRepository
{
    Task<IList<StudyLanguageDto>> GetAllAsync();
    Task<StudyLanguageDto?> GetByIdAsync(int id);
    Task<StudyLanguageDto> CreateAsync(CreateStudyLanguageRequest request);
    Task<StudyLanguageDto?> UpdateAsync(UpdateStudyLanguageRequest request);
    Task DeleteAsync(int id);
}
