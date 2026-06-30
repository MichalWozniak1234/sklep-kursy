using Sklep.Models.DTO.CourseGroups;
using Sklep.Models.Requests.CourseGroups;

namespace Sklep.Interfaces.Repositories;

public interface ICourseGroupRepository
{
    Task<IList<CourseGroupListItemDto>> GetCourseGroupListAsync(int? courseId = null);
    Task<CourseGroupFormDto?> GetCourseGroupFormByIdAsync(int id);
    Task<IList<CourseGroupMemberListItemDto>> GetCourseGroupMembersAsync(int courseGroupId);
    Task<IList<CourseGroupMemberPickerDto>> GetCourseGroupMemberPickerItemsAsync(int courseGroupId, int? courseId = null);
    Task<CourseGroupFormDto> CreateCourseGroupAsync(CreateCourseGroupRequest request);
    Task<CourseGroupFormDto?> UpdateCourseGroupAsync(UpdateCourseGroupRequest request);
    Task<CourseGroupMemberListItemDto?> AddCourseGroupMemberAsync(int courseGroupId, AddCourseGroupMemberRequest request);
    Task<IList<CourseGroupMemberListItemDto>> ImportCourseGroupMembersAsync(int courseGroupId, ImportCourseGroupMembersRequest request);
    Task<bool> DeleteCourseGroupMemberAsync(int courseGroupId, int memberId);
    Task<bool> DeleteCourseGroupAsync(int id);
}
