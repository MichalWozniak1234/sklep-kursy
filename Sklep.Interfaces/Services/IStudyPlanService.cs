using Sklep.Models.DTO.StudyPlans;
using Sklep.Models.Requests.StudyPlans;

namespace Sklep.Interfaces.Services;

public interface IStudyPlanService
{
    Task<IList<StudyPlanListItemDto>> GetStudyPlanListAsync();
    Task<StudyPlanFormDto?> GetStudyPlanFormByIdAsync(int id);
    Task<StudyPlanFormDto> CreateStudyPlanAsync(CreateStudyPlanRequest request);
    Task<StudyPlanFormDto?> UpdateStudyPlanAsync(UpdateStudyPlanRequest request);
    Task DeleteStudyPlanAsync(int id);
    Task<StudyPlanFormDto?> UpdateSemesterItemsAsync(UpdateStudyPlanSemesterItemsRequest request);
    Task<StudyPlanFormDto?> UpdateUnlockRulesAsync(UpdateStudyPlanUnlockRulesRequest request);
    Task<StudyPlanFormDto?> AssignStudentsAsync(AssignStudentsToStudyPlanRequest request);
    Task RemoveStudentAsync(int studyPlanId, int studentProfileId);
    Task SyncEnrollmentsAsync(int studyPlanId);
}
