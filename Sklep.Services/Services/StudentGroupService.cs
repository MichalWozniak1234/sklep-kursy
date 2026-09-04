using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.StudentGroups;
using Sklep.Models.Paging;
using Sklep.Models.Requests.StudentGroups;

namespace Sklep.Services.Services;

public class StudentGroupService : IStudentGroupService
{
    private readonly IStudentGroupRepository _studentGroupRepository;
    private readonly IStudyPlanGroupSyncService _studyPlanGroupSyncService;

    public StudentGroupService(
        IStudentGroupRepository studentGroupRepository,
        IStudyPlanGroupSyncService studyPlanGroupSyncService)
    {
        _studentGroupRepository = studentGroupRepository;
        _studyPlanGroupSyncService = studyPlanGroupSyncService;
    }

    public async Task<PagedResult<StudentGroupListItemDto>> GetStudentGroupList(StudentGroupListQuery query)
    {
        return await _studentGroupRepository.GetStudentGroupListAsync(query);
    }

    public async Task<StudentGroupFormDto?> GetStudentGroupForm(int id)
    {
        return await _studentGroupRepository.GetStudentGroupFormByIdAsync(id);
    }

    public async Task<IList<StudentGroupMemberListItemDto>> GetStudentGroupMembers(int studentGroupId)
    {
        return await _studentGroupRepository.GetStudentGroupMembersAsync(studentGroupId);
    }

    public async Task<PagedResult<StudentGroupMemberPickerDto>> GetStudentGroupMemberPickerItems(
        int studentGroupId,
        StudentGroupMemberPickerListQuery query)
    {
        return await _studentGroupRepository.GetStudentGroupMemberPickerItemsAsync(studentGroupId, query);
    }

    public async Task<StudentGroupFormDto> CreateStudentGroup(CreateStudentGroupRequest request)
    {
        var created = await _studentGroupRepository.CreateStudentGroupAsync(request);
        if (created.StudyPlanId is > 0)
        {
            await _studyPlanGroupSyncService.SyncGroupToStudyPlanAsync(created.Id);
        }

        return await _studentGroupRepository.GetStudentGroupFormByIdAsync(created.Id)
            ?? created;
    }

    public async Task<StudentGroupFormDto?> UpdateStudentGroup(UpdateStudentGroupRequest request)
    {
        var previousStudyPlanId = await _studentGroupRepository.GetStudentGroupStudyPlanIdAsync(request.Id);
        var updated = await _studentGroupRepository.UpdateStudentGroupAsync(request);
        if (updated is null)
        {
            return null;
        }

        var hasMemberChanges =
            request.MemberStudentProfileIds.Any(id => id > 0) ||
            request.RemovedMemberIds.Any(id => id > 0) ||
            request.MemberUserIds.Any(userId => !string.IsNullOrWhiteSpace(userId));

        if (previousStudyPlanId != updated.StudyPlanId)
        {
            if (previousStudyPlanId is > 0)
            {
                await _studyPlanGroupSyncService.SyncGroupUnlinkedAsync(updated.Id, previousStudyPlanId);
            }

            if (updated.StudyPlanId is > 0)
            {
                await _studyPlanGroupSyncService.SyncGroupToStudyPlanAsync(updated.Id);
            }
        }
        else if (hasMemberChanges && updated.StudyPlanId is > 0)
        {
            await _studyPlanGroupSyncService.SyncGroupToStudyPlanAsync(updated.Id);
        }

        return updated;
    }

    public async Task<StudentGroupMemberListItemDto?> AddStudentGroupMember(int studentGroupId, AddStudentGroupMemberRequest request)
    {
        var member = await _studentGroupRepository.AddStudentGroupMemberAsync(studentGroupId, request);
        if (member is not null)
        {
            await _studyPlanGroupSyncService.SyncGroupToStudyPlanAsync(studentGroupId);
        }

        return member;
    }

    public async Task DeleteStudentGroupMember(int studentGroupId, int memberId)
    {
        await _studentGroupRepository.DeleteStudentGroupMemberAsync(studentGroupId, memberId);
        await _studyPlanGroupSyncService.SyncGroupToStudyPlanAsync(studentGroupId);
    }

    public async Task DeleteStudentGroup(int id)
    {
        var before = await _studentGroupRepository.GetStudentGroupFormByIdAsync(id);
        await _studentGroupRepository.DeleteStudentGroupAsync(id);
        if (before?.StudyPlanId is > 0)
        {
            await _studyPlanGroupSyncService.SyncGroupUnlinkedAsync(id, before.StudyPlanId);
        }
    }
}
