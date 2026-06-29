namespace Sklep.Interfaces.Services;

public interface IStudyPlanGroupSyncService
{
    Task SyncGroupToStudyPlanAsync(int studentGroupId);
    Task SyncGroupUnlinkedAsync(int studentGroupId, int? previousStudyPlanId);
    Task SyncStudyPlanGroupsAsync(int studyPlanId);
}
