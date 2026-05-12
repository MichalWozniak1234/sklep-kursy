using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.StudentGroups;
using Sklep.Models.Requests.StudentGroups;

namespace Sklep.Services.Services;

public class StudentGroupService : IStudentGroupService
{
    private readonly IStudentGroupRepository _studentGroupRepository;

    public StudentGroupService(IStudentGroupRepository studentGroupRepository)
    {
        _studentGroupRepository = studentGroupRepository;
    }

    public async Task<IList<StudentGroupListItemDto>> GetStudentGroupList()
    {
        return await _studentGroupRepository.GetStudentGroupListAsync();
    }

    public async Task<StudentGroupFormDto?> GetStudentGroupForm(int id)
    {
        return await _studentGroupRepository.GetStudentGroupFormByIdAsync(id);
    }

    public async Task<IList<StudentGroupMemberListItemDto>> GetStudentGroupMembers(int studentGroupId)
    {
        return await _studentGroupRepository.GetStudentGroupMembersAsync(studentGroupId);
    }

    public async Task<IList<StudentGroupMemberPickerDto>> GetStudentGroupMemberPickerItems(int studentGroupId)
    {
        return await _studentGroupRepository.GetStudentGroupMemberPickerItemsAsync(studentGroupId);
    }

    public async Task<StudentGroupFormDto> CreateStudentGroup(CreateStudentGroupRequest request)
    {
        return await _studentGroupRepository.CreateStudentGroupAsync(request);
    }

    public async Task<StudentGroupFormDto?> UpdateStudentGroup(UpdateStudentGroupRequest request)
    {
        return await _studentGroupRepository.UpdateStudentGroupAsync(request);
    }

    public async Task<StudentGroupMemberListItemDto?> AddStudentGroupMember(int studentGroupId, AddStudentGroupMemberRequest request)
    {
        return await _studentGroupRepository.AddStudentGroupMemberAsync(studentGroupId, request);
    }

    public async Task DeleteStudentGroupMember(int studentGroupId, int memberId)
    {
        await _studentGroupRepository.DeleteStudentGroupMemberAsync(studentGroupId, memberId);
    }

    public async Task DeleteStudentGroup(int id)
    {
        await _studentGroupRepository.DeleteStudentGroupAsync(id);
    }
}
