namespace Sklep.Interfaces.Services;

public interface IStudyPlanEnrollmentSyncService
{
    Task SyncStudentPrimaryPlanAsync(int studentProfileId);
    Task SyncStudentStudyPlanAsync(int studentProfileId, int studyPlanId);
    Task SyncStudyPlanStudentsAsync(int studyPlanId);
    Task UnlockShopPlansForEnrollmentAsync(int enrollmentId);
}
