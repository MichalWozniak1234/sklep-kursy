using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Subject;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Subject;

namespace Sklep.Services.Services;

public class SubjectService : ISubjectService
{
    private readonly ISubjectRepository _subjectRepository;

    public SubjectService(ISubjectRepository subjectRepository)
    {
        _subjectRepository = subjectRepository;
    }

    public Task<PagedResult<SubjectListItemDto>> GetSubjectListAsync(SubjectListQuery query)
    {
        return _subjectRepository.GetSubjectListAsync(query);
    }

    public async Task<IList<SubjectCourseSetupDto>> GetSubjectCourseSetupItemsAsync()
    {
        return await _subjectRepository.GetSubjectCourseSetupItemsAsync();
    }

    public async Task<SubjectFormDto?> GetSubjectFormByIdAsync(int id)
    {
        return await _subjectRepository.GetSubjectFormByIdAsync(id);
    }

    public async Task<SubjectFormDto> CreateSubjectAsync(CreateSubjectRequest request)
    {
        return await _subjectRepository.CreateSubjectAsync(request);
    }

    public async Task<SubjectFormDto?> UpdateSubjectAsync(UpdateSubjectRequest request)
    {
        return await _subjectRepository.UpdateSubjectAsync(request);
    }

    public async Task DeleteSubjectAsync(int id)
    {
        await _subjectRepository.DeleteSubjectAsync(id);
    }
}
