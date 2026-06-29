namespace Sklep.Interfaces.Services;

public interface IStudyPlanEnrollmentSyncService
{
    Task SyncStudentPrimaryPlanAsync(int studentProfileId);
    Task SyncStudyPlanStudentsAsync(int studyPlanId);
    Task UnlockShopPlansForEnrollmentAsync(int enrollmentId);
}
