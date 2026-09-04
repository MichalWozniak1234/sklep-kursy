using Sklep.Models.DTO.StudentGroups;
using Sklep.Models.Paging;
using Sklep.Models.Requests.StudentGroups;

namespace Sklep.Interfaces.Repositories;

public interface IStudentGroupRepository
{
    Task<PagedResult<StudentGroupListItemDto>> GetStudentGroupListAsync(StudentGroupListQuery query);
    Task<StudentGroupFormDto?> GetStudentGroupFormByIdAsync(int id);
    Task<int?> GetStudentGroupStudyPlanIdAsync(int id);
    Task<IList<StudentGroupMemberListItemDto>> GetStudentGroupMembersAsync(int studentGroupId);
    Task<PagedResult<StudentGroupMemberPickerDto>> GetStudentGroupMemberPickerItemsAsync(
        int studentGroupId,
        StudentGroupMemberPickerListQuery query);
    Task<StudentGroupFormDto> CreateStudentGroupAsync(CreateStudentGroupRequest request);
    Task<StudentGroupFormDto?> UpdateStudentGroupAsync(UpdateStudentGroupRequest request);
    Task<StudentGroupMemberListItemDto?> AddStudentGroupMemberAsync(int studentGroupId, AddStudentGroupMemberRequest request);
    Task<bool> DeleteStudentGroupMemberAsync(int studentGroupId, int memberId);
    Task<bool> DeleteStudentGroupAsync(int id);
}
