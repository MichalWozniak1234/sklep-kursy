using Sklep.Models.DTO.StudyTypes;
using Sklep.Models.Requests.StudyTypes;

namespace Sklep.Interfaces.Services;

public interface IStudyTypeService
{
    Task<IList<StudyTypeDto>> GetAllStudyTypes();
    Task<StudyTypeDto?> GetStudyType(int id);
    Task<StudyTypeDto> CreateStudyType(CreateStudyTypeRequest request);
    Task<StudyTypeDto?> UpdateStudyType(UpdateStudyTypeRequest request);
    Task DeleteStudyType(int id);
}
