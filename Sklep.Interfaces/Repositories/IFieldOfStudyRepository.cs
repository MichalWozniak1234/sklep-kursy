using Sklep.Models.DTO.FieldOfStudies;
using Sklep.Models.Requests.FieldOfStudies;

namespace Sklep.Interfaces.Repositories;

public interface IFieldOfStudyRepository
{
    Task<IList<FieldOfStudyDto>> GetAllAsync();
    Task<FieldOfStudyDto?> GetByIdAsync(int id);
    Task<FieldOfStudyDto> CreateAsync(CreateFieldOfStudyRequest request);
    Task<FieldOfStudyDto?> UpdateAsync(UpdateFieldOfStudyRequest request);
    Task DeleteAsync(int id);
}
