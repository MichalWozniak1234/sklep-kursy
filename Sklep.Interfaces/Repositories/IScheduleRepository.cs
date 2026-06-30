using Sklep.Models.DTO.Schedule;
using Sklep.Models.Requests.Schedule;

namespace Sklep.Interfaces.Repositories;

public interface IScheduleRepository
{
    Task<bool> SemesterExistsAsync(int semesterId);

    Task<(DateTime StartUtc, DateTime EndUtc)?> GetSemesterUtcBoundsAsync(int semesterId);

    Task<int?> GetSemesterIdForCourseAsync(int courseId);

    Task<IList<ScheduleCourseListItemDto>> GetCoursesBySemesterAsync(int semesterId);

    Task<IList<ScheduleMeetingDto>> GetMeetingsForWeekAsync(
        int semesterId,
        DateTime weekStartUtc,
        IReadOnlyList<int>? courseIds,
        IReadOnlyList<int>? courseGroupIds,
        IReadOnlyList<int>? studentGroupIds,
        IReadOnlyList<int>? studentProfileIds,
        IReadOnlyList<int>? lecturerIds,
        IReadOnlyList<int>? roomIds,
        IReadOnlyList<int>? statuses,
        IReadOnlyList<int>? timeGridIds);

    Task<IList<ScheduleMeetingDto>> GetMeetingsForRangeAsync(
        int semesterId,
        DateTime rangeStartUtc,
        DateTime rangeEndUtc,
        IReadOnlyList<int>? courseIds,
        IReadOnlyList<int>? courseGroupIds,
        IReadOnlyList<int>? studentGroupIds,
        IReadOnlyList<int>? studentProfileIds,
        IReadOnlyList<int>? lecturerIds,
        IReadOnlyList<int>? roomIds,
        IReadOnlyList<int>? statuses,
        IReadOnlyList<int>? timeGridIds);

    Task<IList<ScheduleMeetingDto>> GetMeetingsForCourseAsync(int courseId);

    Task<ScheduleMeetingDto?> GetMeetingAsync(int meetingId);

    Task<ScheduleCourseGenerationContextDto?> GetCourseGenerationContextAsync(int courseId, int semesterId);

    Task<IList<ScheduleRoomCandidateDto>> GetActiveRoomCandidatesAsync();

    Task<IList<ScheduleOverlapMeetingDto>> GetOverlapMeetingsInWindowAsync(
        int semesterId,
        DateTime windowStartUtc,
        DateTime windowEndUtc);

    /// <summary>
    /// Wszystkie spotkania kursów semestru (dowolny status) do symulacji zapisu i walidacji.
    /// </summary>
    Task<IList<ScheduleOverlapMeetingDto>> GetSemesterMeetingsOverlapSnapshotAsync(int semesterId);

    Task<IReadOnlyDictionary<int, string>> GetCourseDefaultDeliveryModeNamesAsync(
        IReadOnlyCollection<int> courseIds);

    Task<IReadOnlyDictionary<int, ScheduleRoomMetaDto>> GetRoomMetaByIdsAsync(
        IReadOnlyCollection<int> roomIds);

    Task<IReadOnlyDictionary<int, int>> GetMeetingIdToCourseIdAsync(IReadOnlyCollection<int> meetingIds);

    Task<IReadOnlyDictionary<int, HashSet<string>>> GetActiveMemberUserIdsByCourseIdsAsync(
        IReadOnlyCollection<int> courseIds);

    Task<IReadOnlyDictionary<int, int>> GetMaxActiveGroupMemberCountByCourseIdsAsync(
        IReadOnlyCollection<int> courseIds);

    Task<IReadOnlySet<DateOnly>> GetActiveHolidayDatesAsync(DateOnly fromInclusive, DateOnly toInclusive);

    Task<bool> CourseBelongsToSemesterAsync(int courseId, int semesterId);

    Task<bool> CourseDeliveryBelongsToCourseAsync(int courseDeliveryId, int courseId);

    Task<bool> LecturerBelongsToCourseDeliveryAsync(int lecturerId, int courseDeliveryId);

    Task<bool> ActiveRoomExistsAsync(int roomId);

    Task<bool> LecturerExistsAsync(int lecturerId);

    Task<bool> DeliveryModeExistsAsync(int deliveryModeId);

    Task<bool> ActiveTimeGridExistsAsync(int timeGridId);

    /// <summary>
    /// Transakcyjny zapis batcha: soft delete, insert, update lub przełożenie (stare Rescheduled, nowe Scheduled).
    /// </summary>
    Task SaveScheduleBatchAsync(ScheduleSaveRequest request);
}
