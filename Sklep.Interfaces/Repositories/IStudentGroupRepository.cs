using Sklep.Models.DTO.StudentGroups;
using Sklep.Models.Requests.StudentGroups;

namespace Sklep.Interfaces.Repositories;

public interface IStudentGroupRepository
{
    Task<IList<StudentGroupListItemDto>> GetStudentGroupListAsync();
    Task<StudentGroupFormDto?> GetStudentGroupFormByIdAsync(int id);
    Task<IList<StudentGroupMemberListItemDto>> GetStudentGroupMembersAsync(int studentGroupId);
    Task<IList<StudentGroupMemberPickerDto>> GetStudentGroupMemberPickerItemsAsync(int studentGroupId);
    Task<StudentGroupFormDto> CreateStudentGroupAsync(CreateStudentGroupRequest request);
    Task<StudentGroupFormDto?> UpdateStudentGroupAsync(UpdateStudentGroupRequest request);
    Task<StudentGroupMemberListItemDto?> AddStudentGroupMemberAsync(int studentGroupId, AddStudentGroupMemberRequest request);
    Task<bool> DeleteStudentGroupMemberAsync(int studentGroupId, int memberId);
    Task<bool> DeleteStudentGroupAsync(int id);
}
