using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.StudyPlans;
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

    public Task<IList<StudyPlanListItemDto>> GetStudyPlanListAsync() =>
        _studyPlanRepository.GetStudyPlanListAsync();

    public Task<StudyPlanFormDto?> GetStudyPlanFormByIdAsync(int id) =>
        _studyPlanRepository.GetStudyPlanFormByIdAsync(id);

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
        if (result is not null)
        {
            await _studyPlanEnrollmentSyncService.SyncStudyPlanStudentsAsync(request.StudyPlanId);
        }

        return result;
    }

    public Task RemoveStudentAsync(int studyPlanId, int studentProfileId) =>
        _studyPlanRepository.RemoveStudentAsync(studyPlanId, studentProfileId);

    public Task SyncEnrollmentsAsync(int studyPlanId) =>
        _studyPlanEnrollmentSyncService.SyncStudyPlanStudentsAsync(studyPlanId);
}
