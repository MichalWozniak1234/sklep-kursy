using Sklep.Models.DTO.StudyLanguages;
using Sklep.Models.Requests.StudyLanguages;

namespace Sklep.Interfaces.Services;

public interface IStudyLanguageService
{
    Task<IList<StudyLanguageDto>> GetAllStudyLanguages();
    Task<StudyLanguageDto?> GetStudyLanguage(int id);
    Task<StudyLanguageDto> CreateStudyLanguage(CreateStudyLanguageRequest request);
    Task<StudyLanguageDto?> UpdateStudyLanguage(UpdateStudyLanguageRequest request);
    Task DeleteStudyLanguage(int id);
}
