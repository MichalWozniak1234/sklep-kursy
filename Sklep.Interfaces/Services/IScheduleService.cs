using Sklep.Models.DTO.Schedule;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Schedule;

namespace Sklep.Interfaces.Services;

public interface IScheduleService
{
    Task<ScheduleWeekResponseDto?> GetWeekMeetingsAsync(
        int semesterId,
        DateTime weekStartUtc,
        int[]? courseIds,
        int[]? courseGroupIds,
        int[]? studentGroupIds,
        int[]? studentProfileIds,
        int[]? lecturerIds,
        int[]? roomIds,
        int[]? statuses,
        int[]? timeGridIds);

    Task<ScheduleRangeResponseDto?> GetRangeMeetingsAsync(
        int semesterId,
        DateTime dateFromUtc,
        DateTime dateToUtc,
        int[]? courseIds,
        int[]? courseGroupIds,
        int[]? studentGroupIds,
        int[]? studentProfileIds,
        int[]? lecturerIds,
        int[]? roomIds,
        int[]? statuses,
        int? timeGridId,
        int[]? timeGridIds);

    Task<PagedResult<ScheduleCourseListItemDto>?> GetCoursesAsync(ScheduleCourseListQuery query);

    Task<PagedResult<ScheduleFilterCourseGroupDto>?> GetScheduleCourseGroupsAsync(ScheduleFilterListQuery query);

    Task<PagedResult<ScheduleFilterStudentGroupDto>?> GetScheduleStudentGroupsAsync(ScheduleFilterListQuery query);

    Task<IList<int>?> GetRelatedCourseIdsAsync(
        int semesterId,
        int[]? courseGroupIds,
        int[]? studentGroupIds,
        int[]? studentProfileIds);

    Task<IList<ScheduleMeetingDto>?> GetCourseMeetingsAsync(int courseId);

    Task<ScheduleCourseGenerationContextDto?> GetCourseContextAsync(int courseId);

    Task<IList<ScheduleRoomOccupancyDto>?> GetRoomOccupancyAsync(
        int semesterId,
        DateTime dateFromUtc,
        DateTime dateToUtc);

    Task<ScheduleRescheduleSuggestionDto?> SuggestRescheduleAsync(
        int meetingId,
        ScheduleRescheduleSuggestionRequest request);

    Task<ScheduleGeneratePreviewResponseDto?> GenerateCoursePreviewAsync(
        int courseId,
        ScheduleGenerateCoursePreviewRequest request);

    Task<ScheduleValidationResultDto> PreviewConflictsAsync(ScheduleSaveRequest request);

    Task<ScheduleValidationResultDto> SaveAsync(ScheduleSaveRequest request);

    Task<ScheduleWizardBlockAvailabilityResponseDto?> EvaluateWizardBlockAvailabilityAsync(
        ScheduleWizardBlockAvailabilityRequest request);
}
