using Sklep.Models.DTO.CourseGroups;
using Sklep.Models.Requests.CourseGroups;

namespace Sklep.Interfaces.Services;

public interface ICourseGroupService
{
    Task<IList<CourseGroupListItemDto>> GetCourseGroupList(int? courseId = null);
    Task<CourseGroupFormDto?> GetCourseGroupForm(int id);
    Task<IList<CourseGroupMemberListItemDto>> GetCourseGroupMembers(int courseGroupId);
    Task<IList<CourseGroupMemberPickerDto>> GetCourseGroupMemberPickerItems(int courseGroupId, int? courseId = null);
    Task<CourseGroupFormDto> CreateCourseGroup(CreateCourseGroupRequest request);
    Task<CourseGroupFormDto?> UpdateCourseGroup(UpdateCourseGroupRequest request);
    Task<CourseGroupMemberListItemDto?> AddCourseGroupMember(int courseGroupId, AddCourseGroupMemberRequest request);
    Task<IList<CourseGroupMemberListItemDto>> ImportCourseGroupMembers(int courseGroupId, ImportCourseGroupMembersRequest request);
    Task DeleteCourseGroupMember(int courseGroupId, int memberId);
    Task DeleteCourseGroup(int id);
}
