using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.StudyPlans;
using Sklep.Models.Paging;
using Sklep.Models.Requests.StudyPlans;

namespace Sklep.Services.Services;

public class StudyPlanService : IStudyPlanService
{
    private readonly IStudyPlanRepository _studyPlanRepository;
    private readonly IStudyPlanEnrollmentSyncService _studyPlanEnrollmentSyncService;

    public StudyPlanService(
        IStudyPlanRepository studyPlanRepository,
        IStudyPlanEnrollmentSyncService studyPlanEnrollmentSyncService)
    {
        _studyPlanRepository = studyPlanRepository;
        _studyPlanEnrollmentSyncService = studyPlanEnrollmentSyncService;
    }

    public Task<PagedResult<StudyPlanListItemDto>> GetStudyPlanListAsync(StudyPlanListQuery query) =>
        _studyPlanRepository.GetStudyPlanListAsync(query);

    public Task<IList<StudyPlanListItemDto>> GetStudyPlanPickerItemsAsync() =>
        _studyPlanRepository.GetStudyPlanPickerItemsAsync();

    public Task<StudyPlanFormDto?> GetStudyPlanFormByIdAsync(int id) =>
        _studyPlanRepository.GetStudyPlanFormByIdAsync(id);

    public Task<IList<StudyPlanItemDto>?> GetStudyPlanSemesterItemsAsync(int studyPlanId, int semesterNumber) =>
        _studyPlanRepository.GetStudyPlanSemesterItemsAsync(studyPlanId, semesterNumber);

    public Task<IList<StudyPlanUnlockRuleDto>?> GetStudyPlanUnlockRulesAsync(int studyPlanId) =>
        _studyPlanRepository.GetStudyPlanUnlockRulesAsync(studyPlanId);

    public Task<PagedResult<StudyPlanStudentAssignmentDto>?> GetStudyPlanStudentsAsync(
        int studyPlanId,
        StudyPlanStudentListQuery query) =>
        _studyPlanRepository.GetStudyPlanStudentsAsync(studyPlanId, query);

    public Task<StudyPlanFormDto> CreateStudyPlanAsync(CreateStudyPlanRequest request) =>
        _studyPlanRepository.CreateStudyPlanAsync(request);

    public Task<StudyPlanFormDto?> UpdateStudyPlanAsync(UpdateStudyPlanRequest request) =>
        _studyPlanRepository.UpdateStudyPlanAsync(request);

    public Task DeleteStudyPlanAsync(int id) =>
        _studyPlanRepository.DeleteStudyPlanAsync(id);

    public Task<StudyPlanFormDto?> UpdateSemesterItemsAsync(UpdateStudyPlanSemesterItemsRequest request) =>
        _studyPlanRepository.UpdateSemesterItemsAsync(request);

    public Task<StudyPlanFormDto?> UpdateUnlockRulesAsync(UpdateStudyPlanUnlockRulesRequest request) =>
        _studyPlanRepository.UpdateUnlockRulesAsync(request);

    public async Task<StudyPlanFormDto?> AssignStudentsAsync(AssignStudentsToStudyPlanRequest request)
    {
        var result = await _studyPlanRepository.AssignStudentsAsync(request);
        if (result.Plan is null)
        {
            return null;
        }

        foreach (var studentProfileId in result.NewlyAssignedStudentProfileIds)
        {
            await _studyPlanEnrollmentSyncService.SyncStudentStudyPlanAsync(
                studentProfileId,
                request.StudyPlanId);
        }

        return result.Plan;
    }

    public Task RemoveStudentAsync(int studyPlanId, int studentProfileId) =>
        _studyPlanRepository.RemoveStudentAsync(studyPlanId, studentProfileId);

    public Task SyncEnrollmentsAsync(int studyPlanId) =>
        _studyPlanEnrollmentSyncService.SyncStudyPlanStudentsAsync(studyPlanId);
}
