using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.CourseGroups;
using Sklep.Models.Requests.CourseGroups;

namespace Sklep.Services.Services;

public class CourseGroupService : ICourseGroupService
{
    private readonly ICourseGroupRepository _courseGroupRepository;

    public CourseGroupService(ICourseGroupRepository courseGroupRepository)
    {
        _courseGroupRepository = courseGroupRepository;
    }

    public async Task<IList<CourseGroupListItemDto>> GetCourseGroupList(int? courseId = null)
    {
        return await _courseGroupRepository.GetCourseGroupListAsync(courseId);
    }

    public async Task<CourseGroupFormDto?> GetCourseGroupForm(int id)
    {
        return await _courseGroupRepository.GetCourseGroupFormByIdAsync(id);
    }

    public async Task<IList<CourseGroupMemberListItemDto>> GetCourseGroupMembers(int courseGroupId)
    {
        return await _courseGroupRepository.GetCourseGroupMembersAsync(courseGroupId);
    }

    public async Task<IList<CourseGroupMemberPickerDto>> GetCourseGroupMemberPickerItems(int courseGroupId, int? courseId = null)
    {
        return await _courseGroupRepository.GetCourseGroupMemberPickerItemsAsync(courseGroupId, courseId);
    }

    public async Task<CourseGroupFormDto> CreateCourseGroup(CreateCourseGroupRequest request)
    {
        return await _courseGroupRepository.CreateCourseGroupAsync(request);
    }

    public async Task<CourseGroupFormDto?> UpdateCourseGroup(UpdateCourseGroupRequest request)
    {
        return await _courseGroupRepository.UpdateCourseGroupAsync(request);
    }

    public async Task<CourseGroupMemberListItemDto?> AddCourseGroupMember(int courseGroupId, AddCourseGroupMemberRequest request)
    {
        return await _courseGroupRepository.AddCourseGroupMemberAsync(courseGroupId, request);
    }

    public async Task<IList<CourseGroupMemberListItemDto>> ImportCourseGroupMembers(int courseGroupId, ImportCourseGroupMembersRequest request)
    {
        return await _courseGroupRepository.ImportCourseGroupMembersAsync(courseGroupId, request);
    }

    public async Task DeleteCourseGroupMember(int courseGroupId, int memberId)
    {
        await _courseGroupRepository.DeleteCourseGroupMemberAsync(courseGroupId, memberId);
    }

    public async Task DeleteCourseGroup(int id)
    {
        await _courseGroupRepository.DeleteCourseGroupAsync(id);
    }
}
