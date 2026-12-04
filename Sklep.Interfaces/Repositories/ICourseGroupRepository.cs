using Sklep.Models.DTO.CourseGroups;
using Sklep.Models.Paging;
using Sklep.Models.Requests.CourseGroups;

namespace Sklep.Interfaces.Repositories;

public interface ICourseGroupRepository
{
    Task<PagedResult<CourseGroupListItemDto>> GetCourseGroupListAsync(CourseGroupListQuery query);
    Task<IList<CourseGroupListItemDto>> GetCourseGroupLookupListAsync(int? courseId = null);
    Task<CourseGroupFormDto?> GetCourseGroupFormByIdAsync(int id);
    Task<PagedResult<CourseGroupMemberListItemDto>> GetCourseGroupMembersAsync(
        int courseGroupId,
        CourseGroupMemberListQuery query);
    Task<PagedResult<CourseGroupMemberPickerDto>> GetCourseGroupMemberPickerItemsAsync(
        int courseGroupId,
        CourseGroupMemberPickerListQuery query);
    Task<CourseGroupFormDto> CreateCourseGroupAsync(CreateCourseGroupRequest request);
    Task<CourseGroupFormDto?> UpdateCourseGroupAsync(UpdateCourseGroupRequest request);
    Task<CourseGroupMemberListItemDto?> AddCourseGroupMemberAsync(int courseGroupId, AddCourseGroupMemberRequest request);
    Task<IList<CourseGroupMemberListItemDto>> ImportCourseGroupMembersAsync(int courseGroupId, ImportCourseGroupMembersRequest request);
    Task<bool> DeleteCourseGroupMemberAsync(int courseGroupId, int memberId);
    Task<bool> DeleteCourseGroupAsync(int id);
}
