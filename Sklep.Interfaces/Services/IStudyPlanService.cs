using Sklep.Models.DTO.StudyPlans;
using Sklep.Models.Paging;
using Sklep.Models.Requests.StudyPlans;

namespace Sklep.Interfaces.Services;

public interface IStudyPlanService
{
    Task<PagedResult<StudyPlanListItemDto>> GetStudyPlanListAsync(StudyPlanListQuery query);
    Task<IList<StudyPlanListItemDto>> GetStudyPlanPickerItemsAsync();
    Task<StudyPlanFormDto?> GetStudyPlanFormByIdAsync(int id);
    Task<IList<StudyPlanItemDto>?> GetStudyPlanSemesterItemsAsync(int studyPlanId, int semesterNumber);
    Task<IList<StudyPlanUnlockRuleDto>?> GetStudyPlanUnlockRulesAsync(int studyPlanId);
    Task<PagedResult<StudyPlanStudentAssignmentDto>?> GetStudyPlanStudentsAsync(
        int studyPlanId,
        StudyPlanStudentListQuery query);
    Task<StudyPlanFormDto> CreateStudyPlanAsync(CreateStudyPlanRequest request);
    Task<StudyPlanFormDto?> UpdateStudyPlanAsync(UpdateStudyPlanRequest request);
    Task DeleteStudyPlanAsync(int id);
    Task<StudyPlanFormDto?> UpdateSemesterItemsAsync(UpdateStudyPlanSemesterItemsRequest request);
    Task<StudyPlanFormDto?> UpdateUnlockRulesAsync(UpdateStudyPlanUnlockRulesRequest request);
    Task<StudyPlanFormDto?> AssignStudentsAsync(AssignStudentsToStudyPlanRequest request);
    Task RemoveStudentAsync(int studyPlanId, int studentProfileId);
    Task SyncEnrollmentsAsync(int studyPlanId);
}
