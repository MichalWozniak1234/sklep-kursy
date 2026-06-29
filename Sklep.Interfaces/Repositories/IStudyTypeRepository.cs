using Sklep.Models.DTO.StudyTypes;
using Sklep.Models.Requests.StudyTypes;

namespace Sklep.Interfaces.Repositories;

public interface IStudyTypeRepository
{
    Task<IList<StudyTypeDto>> GetAllAsync();
    Task<StudyTypeDto?> GetByIdAsync(int id);
    Task<StudyTypeDto> CreateAsync(CreateStudyTypeRequest request);
    Task<StudyTypeDto?> UpdateAsync(UpdateStudyTypeRequest request);
    Task DeleteAsync(int id);
}
