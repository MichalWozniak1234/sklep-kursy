using Sklep.Models.DTO.CourseGroups;
using Sklep.Models.Paging;
using Sklep.Models.Requests.CourseGroups;

namespace Sklep.Interfaces.Services;

public interface ICourseGroupService
{
    Task<PagedResult<CourseGroupListItemDto>> GetCourseGroupList(CourseGroupListQuery query);
    Task<IList<CourseGroupListItemDto>> GetCourseGroupLookupList(int? courseId = null);
    Task<CourseGroupFormDto?> GetCourseGroupForm(int id);
    Task<PagedResult<CourseGroupMemberListItemDto>> GetCourseGroupMembers(
        int courseGroupId,
        CourseGroupMemberListQuery query);
    Task<PagedResult<CourseGroupMemberPickerDto>> GetCourseGroupMemberPickerItems(
        int courseGroupId,
        CourseGroupMemberPickerListQuery query);
    Task<CourseGroupFormDto> CreateCourseGroup(CreateCourseGroupRequest request);
    Task<CourseGroupFormDto?> UpdateCourseGroup(UpdateCourseGroupRequest request);
    Task<CourseGroupMemberListItemDto?> AddCourseGroupMember(int courseGroupId, AddCourseGroupMemberRequest request);
    Task<IList<CourseGroupMemberListItemDto>> ImportCourseGroupMembers(int courseGroupId, ImportCourseGroupMembersRequest request);
    Task DeleteCourseGroupMember(int courseGroupId, int memberId);
    Task DeleteCourseGroup(int id);
}
