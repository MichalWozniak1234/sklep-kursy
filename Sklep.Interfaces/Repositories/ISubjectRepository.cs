using Sklep.Models.DTO.Subject;
using Sklep.Models.Requests.Subject;

namespace Sklep.Interfaces.Repositories;

public interface ISubjectRepository
{
    Task<IList<SubjectDto>> GetAllAsync();
    Task<SubjectDto?> GetByIdAsync(int id);
    Task<SubjectDto> CreateAsync(CreateSubjectRequest request);
    Task<SubjectDto?> UpdateAsync(UpdateSubjectRequest request);
    Task DeleteAsync(int id);
}
