using Sklep.Models.DTO.Subject;
using Sklep.Models.Requests.Subject;

namespace Sklep.Interfaces.Repositories;

public interface ISubjectRepository
{
    Task<IList<SubjectListItemDto>> GetSubjectListAsync();
    Task<IList<SubjectCourseSetupDto>> GetSubjectCourseSetupItemsAsync();
    Task<SubjectFormDto?> GetSubjectFormByIdAsync(int id);
    Task<SubjectFormDto> CreateSubjectAsync(CreateSubjectRequest request);
    Task<SubjectFormDto?> UpdateSubjectAsync(UpdateSubjectRequest request);
    Task DeleteSubjectAsync(int id);
}
