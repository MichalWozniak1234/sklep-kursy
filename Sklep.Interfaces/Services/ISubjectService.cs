using Sklep.Models.DTO.Subject;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Subject;

namespace Sklep.Interfaces.Services
{
    public interface ISubjectService
    {
        Task<PagedResult<SubjectListItemDto>> GetSubjectListAsync(SubjectListQuery query);
        Task<IList<SubjectCourseSetupDto>> GetSubjectCourseSetupItemsAsync();
        Task<SubjectFormDto?> GetSubjectFormByIdAsync(int id);
        Task<SubjectFormDto> CreateSubjectAsync(CreateSubjectRequest request);
        Task<SubjectFormDto?> UpdateSubjectAsync(UpdateSubjectRequest request);
        Task DeleteSubjectAsync(int id);
    }
}
