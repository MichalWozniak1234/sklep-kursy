using Sklep.Models.DTO.FieldOfStudies;
using Sklep.Models.Requests.FieldOfStudies;

namespace Sklep.Interfaces.Services;

public interface IFieldOfStudyService
{
    Task<IList<FieldOfStudyDto>> GetAllFieldOfStudies();
    Task<FieldOfStudyDto?> GetFieldOfStudy(int id);
    Task<FieldOfStudyDto> CreateFieldOfStudy(CreateFieldOfStudyRequest request);
    Task<FieldOfStudyDto?> UpdateFieldOfStudy(UpdateFieldOfStudyRequest request);
    Task DeleteFieldOfStudy(int id);
}
