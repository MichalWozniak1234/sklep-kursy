using Sklep.Models.DTO.StudentGroups;
using Sklep.Models.Paging;
using Sklep.Models.Requests.StudentGroups;

namespace Sklep.Interfaces.Services;

public interface IStudentGroupService
{
    Task<PagedResult<StudentGroupListItemDto>> GetStudentGroupList(StudentGroupListQuery query);
    Task<StudentGroupFormDto?> GetStudentGroupForm(int id);
    Task<IList<StudentGroupMemberListItemDto>> GetStudentGroupMembers(int studentGroupId);
    Task<PagedResult<StudentGroupMemberPickerDto>> GetStudentGroupMemberPickerItems(
        int studentGroupId,
        StudentGroupMemberPickerListQuery query);
    Task<StudentGroupFormDto> CreateStudentGroup(CreateStudentGroupRequest request);
    Task<StudentGroupFormDto?> UpdateStudentGroup(UpdateStudentGroupRequest request);
    Task<StudentGroupMemberListItemDto?> AddStudentGroupMember(int studentGroupId, AddStudentGroupMemberRequest request);
    Task DeleteStudentGroupMember(int studentGroupId, int memberId);
    Task DeleteStudentGroup(int id);
}
