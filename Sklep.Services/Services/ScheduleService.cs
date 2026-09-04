using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models;
using Sklep.Models.DTO.Schedule;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Schedule;
using Sklep.Services.Schedule;

namespace Sklep.Services.Services;

public class ScheduleService : IScheduleService
{
    private const int StatusScheduled = 0;
    private const int StatusCancelled = 1;
    private const int StatusCompleted = 2;
    private const int StatusRescheduled = 3;
    private const int GeneratorMaxSlotChecksPerBlock = 1200;

    private enum DeliveryFormKind
    {
        Lecture = 0,
        Project = 1,
        Repetitory = 2,
        Exercise = 3,
        Workshop = 4,
        Laboratory = 5,
        Other = 6
    }

    private sealed record GenerationBlock(
        ScheduleCourseDeliveryGenerationDto Delivery,
        IReadOnlyList<ScheduleRoomCandidateDto> RoomCandidates,
        int DurationMinutes,
        int BlockIndex,
        int TotalBlocksInDelivery,
        DeliveryFormKind Kind);

    private sealed class GeneratedSlotSearchOutcome
    {
        public (ScheduleMeetingSaveItemDto Item, ScheduleGeneratedMeetingDto Meeting)? Slot { get; init; }
        public ScheduleGeneratorNoSlotDiagnostics Diagnostics { get; init; } = new();
    }

    private readonly IScheduleRepository _repository;
    private readonly ITimeGridRepository _timeGridRepository;
    private readonly IScheduleSettingsProvider _scheduleSettingsProvider;

    public ScheduleService(
        IScheduleRepository repository,
        ITimeGridRepository timeGridRepository,
        IScheduleSettingsProvider scheduleSettingsProvider)
    {
        _repository = repository;
        _timeGridRepository = timeGridRepository;
        _scheduleSettingsProvider = scheduleSettingsProvider;
    }

    public async Task<ScheduleWeekResponseDto?> GetWeekMeetingsAsync(
        int semesterId,
        DateTime weekStartUtc,
        int[]? courseIds,
        int[]? courseGroupIds,
        int[]? studentGroupIds,
        int[]? studentProfileIds,
        int[]? lecturerIds,
        int[]? roomIds,
        int[]? statuses,
        int[]? timeGridIds)
    {
        if (!await _repository.SemesterExistsAsync(semesterId))
        {
            return null;
        }

        var result = await _repository.GetMeetingsForWeekAsync(
            semesterId,
            weekStartUtc,
            courseIds,
            courseGroupIds,
            studentGroupIds,
            studentProfileIds,
            lecturerIds,
            roomIds,
            statuses,
            timeGridIds);

        return new ScheduleWeekResponseDto
        {
            WeekStartUtc = weekStartUtc,
            WeekEndUtc = weekStartUtc.AddDays(7),
            Meetings = result.Meetings,
            Truncated = result.Truncated,
            TotalCount = result.TotalCount
        };
    }

    public async Task<ScheduleRangeResponseDto?> GetRangeMeetingsAsync(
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
        int[]? timeGridIds)
    {
        if (!await _repository.SemesterExistsAsync(semesterId))
        {
            return null;
        }

        var bounds = await _repository.GetSemesterUtcBoundsAsync(semesterId);
        if (bounds is null)
        {
            return null;
        }

        var clampedFrom = dateFromUtc > bounds.Value.StartUtc ? dateFromUtc : bounds.Value.StartUtc;
        var clampedTo = dateToUtc < bounds.Value.EndUtc ? dateToUtc : bounds.Value.EndUtc;

        if (clampedFrom >= clampedTo)
        {
            return new ScheduleRangeResponseDto
            {
                DateFromUtc = clampedFrom,
                DateToUtc = clampedTo,
                Meetings = new List<ScheduleMeetingDto>(),
                Truncated = false,
                TotalCount = 0
            };
        }

        var resolvedTimeGridIds = ResolveTimeGridFilter(timeGridId, timeGridIds);

        var result = await _repository.GetMeetingsForRangeAsync(
            semesterId,
            clampedFrom,
            clampedTo,
            courseIds,
            courseGroupIds,
            studentGroupIds,
            studentProfileIds,
            lecturerIds,
            roomIds,
            statuses,
            resolvedTimeGridIds);

        var meetings = result.Meetings;
        var truncated = result.Truncated;
        var totalCount = result.TotalCount;

        var calendarGridId = timeGridId ?? (timeGridIds is { Length: 1 } ? timeGridIds[0] : null);
        if (calendarGridId.HasValue)
        {
            var calendar = await _timeGridRepository.GetCalendarAsync(calendarGridId.Value, semesterId);
            if (calendar is null)
            {
                return null;
            }

            var allowedDates = calendar.Columns.Select(column => column.Date).ToHashSet();
            meetings = meetings
                .Where(meeting => allowedDates.Contains(ToUtcDateOnly(meeting.StartAt)))
                .ToList();
        }

        return new ScheduleRangeResponseDto
        {
            DateFromUtc = clampedFrom,
            DateToUtc = clampedTo,
            Meetings = meetings,
            Truncated = truncated,
            TotalCount = totalCount
        };
    }

    private static int[]? ResolveTimeGridFilter(int? timeGridId, int[]? timeGridIds)
    {
        if (timeGridId.HasValue)
        {
            return new[] { timeGridId.Value };
        }

        return timeGridIds is { Length: > 0 } ? timeGridIds : null;
    }

    private static DateOnly ToUtcDateOnly(DateTime dateTime) =>
        DateOnly.FromDateTime(dateTime.Kind == DateTimeKind.Utc ? dateTime : dateTime.ToUniversalTime());

    public async Task<PagedResult<ScheduleCourseListItemDto>?> GetCoursesAsync(ScheduleCourseListQuery query)
    {
        if (!await _repository.SemesterExistsAsync(query.SemesterId))
        {
            return null;
        }

        return await _repository.GetCoursesBySemesterAsync(query);
    }

    public async Task<PagedResult<ScheduleFilterCourseGroupDto>?> GetScheduleCourseGroupsAsync(
        ScheduleFilterListQuery query)
    {
        if (!await _repository.SemesterExistsAsync(query.SemesterId))
        {
            return null;
        }

        return await _repository.GetScheduleCourseGroupsAsync(query);
    }

    public async Task<PagedResult<ScheduleFilterStudentGroupDto>?> GetScheduleStudentGroupsAsync(
        ScheduleFilterListQuery query)
    {
        if (!await _repository.SemesterExistsAsync(query.SemesterId))
        {
            return null;
        }

        return await _repository.GetScheduleStudentGroupsAsync(query);
    }

    public async Task<ScheduleCourseGenerationContextDto?> GetCourseContextAsync(int courseId)
    {
        var semesterId = await _repository.GetSemesterIdForCourseAsync(courseId);
        if (semesterId is null)
        {
            return null;
        }

        return await _repository.GetCourseGenerationContextAsync(courseId, semesterId.Value);
    }

    public async Task<IList<ScheduleRoomOccupancyDto>?> GetRoomOccupancyAsync(
        int semesterId,
        DateTime dateFromUtc,
        DateTime dateToUtc)
    {
        if (dateFromUtc >= dateToUtc || !await _repository.SemesterExistsAsync(semesterId))
        {
            return null;
        }

        return await _repository.GetRoomOccupancyAsync(semesterId, dateFromUtc, dateToUtc);
    }

    public async Task<IList<int>?> GetRelatedCourseIdsAsync(
        int semesterId,
        int[]? courseGroupIds,
        int[]? studentGroupIds,
        int[]? studentProfileIds)
    {
        if (!await _repository.SemesterExistsAsync(semesterId))
        {
            return null;
        }

        return await _repository.GetRelatedCourseIdsAsync(
            semesterId,
            courseGroupIds,
            studentGroupIds,
            studentProfileIds);
    }

    public async Task<IList<ScheduleMeetingDto>?> GetCourseMeetingsAsync(int courseId)
    {
        var semesterId = await _repository.GetSemesterIdForCourseAsync(courseId);
        if (semesterId is null)
        {
            return null;
        }

        return await _repository.GetMeetingsForCourseAsync(courseId);
    }

    public async Task<ScheduleRescheduleSuggestionDto?> SuggestRescheduleAsync(
        int meetingId,
        ScheduleRescheduleSuggestionRequest request)
    {
        if (!await _repository.SemesterExistsAsync(request.SemesterId))
        {
            return null;
        }

        var source = await _repository.GetMeetingAsync(meetingId);
        if (source is null || !await _repository.CourseBelongsToSemesterAsync(source.CourseId, request.SemesterId))
        {
            return null;
        }

        if (source.Status is 1 or 3)
        {
            return null;
        }

        var semesterBounds = await _repository.GetSemesterUtcBoundsAsync(request.SemesterId);
        if (semesterBounds is null)
        {
            return null;
        }

        var (_, semesterEnd) = semesterBounds.Value;
        var examPeriodStart = semesterEnd.Date.AddDays(-14);
        var duration = source.EndAt - source.StartAt;
        if (duration <= TimeSpan.Zero)
        {
            return null;
        }

        var searchStart = source.StartAt.AddDays(14);
        if (searchStart.Date >= examPeriodStart)
        {
            return null;
        }

        var rooms = await _repository.GetActiveRoomCandidatesAsync();
        var orderedRooms = rooms
            .OrderBy(r => r.Id == source.RoomId ? 0 : 1)
            .ThenBy(r => r.SortOrder)
            .ThenBy(r => r.Name)
            .ToList();

        if (orderedRooms.Count == 0)
        {
            return null;
        }

        var snapshot = await _repository.GetOverlapSnapshotAsync(
            request.SemesterId,
            searchStart,
            examPeriodStart,
            new[] { source.Id });
        var activeRows = snapshot
            .Where(meeting =>
                meeting.Id != source.Id &&
                meeting.Status is StatusScheduled or StatusCompleted)
            .ToList();
        var courseIds = new[] { source.CourseId };
        var holidays = await _repository.GetActiveHolidayDatesAsync(
            DateOnly.FromDateTime(searchStart),
            DateOnly.FromDateTime(examPeriodStart.AddDays(-1)));
        var activeUsers = await _repository.GetActiveMemberUserIdsByCourseIdsAsync(courseIds);
        var maxMembers = await _repository.GetMaxActiveGroupMemberCountByCourseIdsAsync(courseIds);

        var preferredStartTimes = BuildPreferredStartTimes(searchStart);

        for (var day = searchStart.Date; day < examPeriodStart; day = day.AddDays(1))
        {
            foreach (var time in preferredStartTimes)
            {
                var start = day.Add(time);
                if (start < searchStart)
                {
                    continue;
                }

                var end = start.Add(duration);
                if (end.Date != start.Date || end > examPeriodStart)
                {
                    continue;
                }

                foreach (var room in orderedRooms)
                {
                    var proposed = new ScheduleOverlapMeetingDto
                    {
                        Id = -1,
                        CourseId = source.CourseId,
                        CourseCode = source.CourseCode,
                        CourseTitle = source.CourseTitle,
                        CourseDeliveryFormName = source.CourseDeliveryFormName,
                        CourseDeliveryId = source.CourseDeliveryId,
                        RoomId = room.Id,
                        RoomAllowsConcurrentMeetings = room.AllowsConcurrentMeetings,
                        RoomCapacity = room.Capacity,
                        LecturerId = source.LecturerId,
                        StartAt = start,
                        EndAt = end,
                        Status = StatusScheduled,
                        CourseDefaultDeliveryModeName = source.DeliveryModeName
                    };

                    var conflicts = ScheduleOverlapValidator.EvaluateProposedMeeting(
                        proposed,
                        activeRows,
                        activeUsers,
                        maxMembers,
                        holidays,
                        treatHolidayAsBlocking: true,
                        treatRoomCapacityAsBlocking: true);

                    if (conflicts.Count > 0)
                    {
                        continue;
                    }

                    return new ScheduleRescheduleSuggestionDto
                    {
                        SourceMeetingId = source.Id,
                        CourseId = source.CourseId,
                        CourseDeliveryId = source.CourseDeliveryId,
                        RoomId = room.Id,
                        LecturerId = source.LecturerId,
                        DeliveryModeId = source.DeliveryModeId,
                        TimeGridId = source.TimeGridId,
                        StartAt = start,
                        EndAt = end,
                        Message = room.Id == source.RoomId
                            ? "Znaleziono najblizszy wolny termin z ta sama sala."
                            : "Znaleziono najblizszy wolny termin z inna sala."
                    };
                }
            }
        }

        return null;
    }

    public Task<ScheduleValidationResultDto> PreviewConflictsAsync(ScheduleSaveRequest request) =>
        ValidateRequestAsync(request);

    public async Task<ScheduleGeneratePreviewResponseDto?> GenerateCoursePreviewAsync(
        int courseId,
        ScheduleGenerateCoursePreviewRequest request)
    {
        if (!await _repository.SemesterExistsAsync(request.SemesterId))
        {
            return null;
        }

        var course = await _repository.GetCourseGenerationContextAsync(courseId, request.SemesterId);
        if (course is null)
        {
            return null;
        }

        var response = new ScheduleGeneratePreviewResponseDto();
        var semesterBounds = await _repository.GetSemesterUtcBoundsAsync(request.SemesterId);
        if (semesterBounds is null)
        {
            AddGeneratorConflict(response, "GeneratorRange", "Brak zakresu dat semestru.", course.CourseCode);
            return response;
        }

        if (course.DefaultDeliveryModeId is null)
        {
            AddGeneratorConflict(
                response,
                "GeneratorDeliveryMode",
                "Kurs nie ma ustawionego domyslnego trybu realizacji.",
                course.CourseCode);
            return response;
        }

        var (semesterStart, semesterEnd) = semesterBounds.Value;
        var examPeriodStart = semesterEnd.Date.AddDays(-14);
        var generationStart = new[] { semesterStart.Date, course.CourseStartDate.Date, DateTime.Today }.Max();
        var generationEnd = new[] { course.CourseEndDate.Date.AddDays(1), examPeriodStart }.Min();
        if (generationStart >= generationEnd)
        {
            AddGeneratorConflict(
                response,
                "GeneratorRange",
                $"Brak dostępnego zakresu przed ostatnimi dwoma tygodniami semestru. Zakres kursu: {course.CourseStartDate:dd-MM-yyyy} - {course.CourseEndDate:dd-MM-yyyy}, zakres semestru: {semesterStart:dd-MM-yyyy} - {semesterEnd:dd-MM-yyyy}, ostatnie dwa tygodnie zaczynają się {examPeriodStart:dd-MM-yyyy}.",
                course.CourseCode);
            return response;
        }

        var holidays = await _repository.GetActiveHolidayDatesAsync(
            DateOnly.FromDateTime(generationStart),
            DateOnly.FromDateTime(generationEnd.AddDays(-1)));
        var rooms = await _repository.GetActiveRoomCandidatesAsync();
        var existingMeetings = await _repository.GetMeetingsForCourseAsync(courseId);
        var snapshot = await _repository.GetOverlapSnapshotAsync(
            request.SemesterId,
            generationStart,
            generationEnd,
            existingMeetings.Select(meeting => meeting.Id).ToList());
        if (request.UseCurrentMeetings)
        {
            snapshot = snapshot.Where(m => m.CourseId != courseId).ToList();
            existingMeetings = new List<ScheduleMeetingDto>();
        }

        var validationCourseIds = snapshot.Select(m => m.CourseId).Append(courseId).Distinct().ToList();
        var validationRoomIds = snapshot.Select(m => m.RoomId).Concat(rooms.Select(r => r.Id)).Distinct().ToList();
        var defaultModes = await _repository.GetCourseDefaultDeliveryModeNamesAsync(validationCourseIds);
        var activeUsers = await _repository.GetActiveMemberUserIdsByCourseIdsAsync(validationCourseIds);
        var maxMembers = await _repository.GetMaxActiveGroupMemberCountByCourseIdsAsync(validationCourseIds);
        var roomMeta = await _repository.GetRoomMetaByIdsAsync(validationRoomIds);
        var requiredCapacity = maxMembers.TryGetValue(courseId, out var count) ? count : 0;
        var currentCourseItems = request.CurrentMeetings
            .Where(m => m.CourseId == courseId)
            .Where(m => m.Status is StatusScheduled or StatusCompleted)
            .ToList();
        var currentPlanItems = request.UseCurrentMeetings
            ? currentCourseItems
            : new List<ScheduleMeetingSaveItemDto>();
        var generatedItems = new List<ScheduleMeetingSaveItemDto>();
        var blocksToGenerate = new List<GenerationBlock>();
        var scheduleSettings = await _scheduleSettingsProvider.GetSettingsAsync();
        var standardBlockMinutes = scheduleSettings.StandardBlockMinutes;
        var standardBlocks = scheduleSettings.StandardBlocks.ToList();

        foreach (var delivery in course.Deliveries)
        {
            if (request.PreferredCourseDeliveryId.HasValue
                && delivery.CourseDeliveryId != request.PreferredCourseDeliveryId.Value)
            {
                continue;
            }

            var plannedBlockCount = request.UseCurrentMeetings
                ? currentCourseItems.Count(m => m.CourseDeliveryId == delivery.CourseDeliveryId)
                : existingMeetings.Count(m =>
                    m.CourseDeliveryId == delivery.CourseDeliveryId
                    && m.Status is StatusScheduled or StatusCompleted);
            var plannedMinutes = request.UseCurrentMeetings
                ? currentCourseItems
                    .Where(m => m.CourseDeliveryId == delivery.CourseDeliveryId)
                    .Sum(m => Math.Max(0, (int)Math.Round((m.EndAt - m.StartAt).TotalMinutes)))
                : existingMeetings
                    .Where(m => m.CourseDeliveryId == delivery.CourseDeliveryId)
                    .Where(m => m.Status is StatusScheduled or StatusCompleted)
                    .Sum(m => Math.Max(0, (int)Math.Round((m.EndAt - m.StartAt).TotalMinutes)));
            var missingMinutes = Math.Max(
                0,
                LessonHourConstants.ToRequiredMeetingMinutes(
                    delivery.DurationMinutes,
                    scheduleSettings.LessonHourMinutes) - plannedMinutes);
            if (missingMinutes == 0)
            {
                continue;
            }

            if (delivery.Lecturers.Count == 0)
            {
                AddGeneratorConflict(
                    response,
                    "GeneratorLecturer",
                    $"Forma {delivery.FormName} nie ma przypisanego prowadzacego.",
                    course.CourseCode);
                continue;
            }

            var roomCandidates = ChooseRoomCandidates(
                rooms,
                delivery,
                course.DefaultDeliveryModeName,
                requiredCapacity,
                request.AllowSmallerRooms);
            if (roomCandidates.Count == 0)
            {
                var smallerRoomCandidates = ChooseRoomCandidates(
                    rooms,
                    delivery,
                    course.DefaultDeliveryModeName,
                    requiredCapacity,
                    true);

                if (!request.AllowSmallerRooms && requiredCapacity > 0 && smallerRoomCandidates.Count > 0)
                {
                    AddGeneratorConflict(
                        response,
                        "GeneratorRoomCapacity",
                        "Brak sali o wystarczajacej liczbie miejsc. Czy chcesz kontynuowac i przypisac kolejna najwieksza dostepna sale dla danego kursu?",
                        course.CourseCode);
                    continue;
                }

                AddGeneratorConflict(
                    response,
                    "GeneratorRoom",
                    $"Nie znaleziono aktywnej sali dla formy {delivery.FormName}.",
                    course.CourseCode);
                continue;
            }

            var allMissingBlocks = SplitMissingMinutes(missingMinutes, standardBlockMinutes);
            var totalBlocksInDelivery = plannedBlockCount + allMissingBlocks.Count;
            var blocks = allMissingBlocks;
            if (request.PreferredCourseDeliveryId.HasValue && blocks.Count > 1)
            {
                blocks = blocks.Take(1).ToList();
            }

            for (var i = 0; i < blocks.Count; i++)
            {
                blocksToGenerate.Add(new GenerationBlock(
                    delivery,
                    roomCandidates,
                    blocks[i],
                    plannedBlockCount + i,
                    totalBlocksInDelivery,
                    GetDeliveryFormKind(delivery.FormName)));
            }
        }

        var lectureBlockIndexes = blocksToGenerate
            .Where(b => b.Kind == DeliveryFormKind.Lecture)
            .Select(b => b.BlockIndex)
            .ToHashSet();
        var generatedLectureEndByIndex = BuildExistingLectureEndByIndex(
            course.Deliveries,
            request.UseCurrentMeetings,
            currentCourseItems,
            existingMeetings);

        foreach (var block in OrderGenerationBlocks(blocksToGenerate))
        {
            DateTime? notBefore = null;
            if (IsSecondWeekForm(block.Kind) && lectureBlockIndexes.Contains(block.BlockIndex))
            {
                if (!generatedLectureEndByIndex.TryGetValue(block.BlockIndex, out var lectureEnd))
                {
                    AddGeneratorConflict(
                        response,
                        "GeneratorSequence",
                        $"Nie mozna wygenerowac bloku {block.BlockIndex + 1} formy {block.Delivery.FormName}, bo najpierw musi byc wygenerowany wyklad {block.BlockIndex + 1}.",
                        course.CourseCode);
                    continue;
                }

                notBefore = lectureEnd;
            }

            var lecturer = block.Delivery.Lecturers[block.BlockIndex % block.Delivery.Lecturers.Count];
            var acceptedItems = currentPlanItems.Concat(generatedItems).ToList();
            var candidate = FindGeneratedSlot(
                course,
                block.Delivery,
                lecturer,
                block.RoomCandidates,
                acceptedItems,
                block.DurationMinutes,
                block.BlockIndex,
                block.TotalBlocksInDelivery,
                block.Kind,
                notBefore,
                generationStart,
                generationEnd,
                request.AllowSmallerRooms,
                holidays,
                snapshot,
                existingMeetings,
                activeUsers,
                maxMembers,
                defaultModes,
                roomMeta);

            if (candidate.Slot is null)
            {
                AddGeneratorConflict(
                    response,
                    "GeneratorNoSlot",
                    candidate.Diagnostics.FormatMessage(
                        course.CourseCode,
                        block.Delivery.FormName,
                        block.DurationMinutes),
                    course.CourseCode);
                continue;
            }

            generatedItems.Add(candidate.Slot.Value.Item);
            response.Meetings.Add(candidate.Slot.Value.Meeting);
            if (block.Kind == DeliveryFormKind.Lecture)
            {
                generatedLectureEndByIndex[block.BlockIndex] = candidate.Slot.Value.Item.EndAt;
            }
        }

        if (generatedItems.Count > 0)
        {
            var validationSnapshot = request.UseCurrentMeetings
                ? ScheduleGeneratorSlotEvaluator.BuildExistingRows(
                    snapshot,
                    currentPlanItems.Where(item => item.Id is > 0),
                    course,
                    roomMeta,
                    defaultModes)
                : snapshot;
            var finalValidation = ScheduleOverlapValidator.Validate(
                new ScheduleSaveRequest
                {
                    SemesterId = request.SemesterId,
                    AllowRoomCapacityOverride = request.AllowSmallerRooms,
                    Meetings = currentPlanItems.Concat(generatedItems).ToList()
                },
                validationSnapshot,
                activeUsers,
                maxMembers,
                holidays,
                defaultModes,
                roomMeta,
                standardBlocks,
                standardBlockMinutes);
            foreach (var warning in finalValidation.Warnings)
            {
                warning.Message = EnrichGeneratedWarningMessage(warning.Message, course);
                response.Warnings.Add(warning);
            }

            foreach (var conflict in finalValidation.BlockingConflicts)
            {
                response.BlockingConflicts.Add(conflict);
            }
        }

        return response;
    }

    public async Task<ScheduleValidationResultDto> SaveAsync(ScheduleSaveRequest request)
    {
        var validation = await ValidateRequestAsync(request);
        if (!validation.CanSave)
        {
            return validation;
        }

        await _repository.SaveScheduleBatchAsync(request);
        return validation;
    }

    public async Task<ScheduleWizardBlockAvailabilityResponseDto?> EvaluateWizardBlockAvailabilityAsync(
        ScheduleWizardBlockAvailabilityRequest request)
    {
        if (!await _repository.SemesterExistsAsync(request.SemesterId))
        {
            return null;
        }

        if (!await _repository.CourseBelongsToSemesterAsync(request.CourseId, request.SemesterId))
        {
            return null;
        }

        if (!await _repository.CourseDeliveryBelongsToCourseAsync(request.CourseDeliveryId, request.CourseId))
        {
            return null;
        }

        var courseContext = await _repository.GetCourseGenerationContextAsync(request.CourseId, request.SemesterId);
        if (courseContext is null)
        {
            return null;
        }

        var selectedDelivery = courseContext.Deliveries
            .FirstOrDefault(delivery => delivery.CourseDeliveryId == request.CourseDeliveryId);
        if (selectedDelivery is null)
        {
            return null;
        }

        DateTime? windowStart = null;
        DateTime? windowEnd = null;
        void ExpandWizardWindow(DateTime start, DateTime end)
        {
            windowStart = windowStart is null || start < windowStart ? start : windowStart;
            windowEnd = windowEnd is null || end > windowEnd ? end : windowEnd;
        }

        foreach (var slot in request.Slots)
        {
            if (TryBuildSlotDateTime(slot.DateKey, slot.StartMinutes, slot.EndMinutes, out var startAt, out var endAt))
            {
                ExpandWizardWindow(startAt, endAt);
            }
        }

        foreach (var planned in request.AlreadyPlanned)
        {
            if (TryBuildSlotDateTime(planned.DateKey, planned.StartMinutes, planned.EndMinutes, out var startAt, out var endAt))
            {
                ExpandWizardWindow(startAt, endAt);
            }
        }

        var snapshot = await _repository.GetOverlapSnapshotAsync(
            request.SemesterId,
            windowStart,
            windowEnd,
            includeMeetingIds: null);
        var activeSnapshot = snapshot
            .Where(meeting => meeting.Status is StatusScheduled or StatusCompleted)
            .Select(CloneOverlapMeeting)
            .ToList();

        var courseIds = activeSnapshot.Select(meeting => meeting.CourseId)
            .Append(request.CourseId)
            .Concat(request.AlreadyPlanned.Select(planned => planned.CourseId))
            .Distinct()
            .ToList();

        var roomIds = activeSnapshot.Select(meeting => meeting.RoomId)
            .Append(request.RoomId)
            .Concat(request.AlreadyPlanned.Select(planned => planned.RoomId))
            .Distinct()
            .ToList();

        var roomMeta = await _repository.GetRoomMetaByIdsAsync(roomIds);
        var defaultModes = await _repository.GetCourseDefaultDeliveryModeNamesAsync(courseIds);
        var activeUsers = await _repository.GetActiveMemberUserIdsByCourseIdsAsync(courseIds);
        var maxMembers = await _repository.GetMaxActiveGroupMemberCountByCourseIdsAsync(courseIds);

        var slotDates = request.Slots
            .Select(slot => slot.DateKey)
            .Where(dateKey => DateOnly.TryParse(dateKey, out _))
            .Select(dateKey => DateOnly.Parse(dateKey))
            .ToList();

        var holidayFrom = slotDates.Count > 0 ? slotDates.Min() : DateOnly.FromDateTime(DateTime.Today);
        var holidayTo = slotDates.Count > 0 ? slotDates.Max() : holidayFrom;
        var holidays = await _repository.GetActiveHolidayDatesAsync(holidayFrom, holidayTo);

        var defaultDeliveryModeName =
            defaultModes.GetValueOrDefault(request.CourseId, courseContext.DefaultDeliveryModeName);

        var response = new ScheduleWizardBlockAvailabilityResponseDto();
        foreach (var slot in request.Slots)
        {
            if (!TryBuildSlotDateTime(slot.DateKey, slot.StartMinutes, slot.EndMinutes, out var startAt, out var endAt))
            {
                response.Results.Add(new ScheduleWizardBlockAvailabilityResultDto
                {
                    Key = slot.Key,
                    Available = false,
                    BlockingReasons =
                    [
                        new ScheduleConflictItemDto
                        {
                            Kind = "InvalidTimeRange",
                            Message = "Nieprawidlowy termin bloku."
                        }
                    ]
                });
                continue;
            }

            var plannedForSlot = BuildWizardPlannedRows(
                FilterAlreadyPlannedForSlot(request.AlreadyPlanned, slot),
                courseContext,
                selectedDelivery.FormName,
                defaultModes,
                roomMeta);
            var existingActiveRows = MergeActiveRows(activeSnapshot, plannedForSlot);

            var proposed = CreateWizardProposedMeeting(
                request,
                courseContext,
                selectedDelivery.FormName,
                defaultDeliveryModeName,
                startAt,
                endAt,
                slot.RoomId ?? request.RoomId,
                slot.LecturerId ?? request.LecturerId,
                roomMeta);

            var conflicts = ScheduleOverlapValidator.EvaluateProposedMeeting(
                proposed,
                existingActiveRows,
                activeUsers,
                maxMembers,
                holidays,
                treatHolidayAsBlocking: true,
                treatRoomCapacityAsBlocking: true);

            response.Results.Add(new ScheduleWizardBlockAvailabilityResultDto
            {
                Key = slot.Key,
                Available = conflicts.Count == 0,
                BlockingReasons = conflicts.ToList()
            });
        }

        return response;
    }

    private static ScheduleOverlapMeetingDto CloneOverlapMeeting(ScheduleOverlapMeetingDto meeting) =>
        new()
        {
            Id = meeting.Id,
            CourseId = meeting.CourseId,
            CourseCode = meeting.CourseCode,
            CourseTitle = meeting.CourseTitle,
            CourseDeliveryFormName = meeting.CourseDeliveryFormName,
            CourseDeliveryId = meeting.CourseDeliveryId,
            RoomId = meeting.RoomId,
            RoomAllowsConcurrentMeetings = meeting.RoomAllowsConcurrentMeetings,
            RoomCapacity = meeting.RoomCapacity,
            LecturerId = meeting.LecturerId,
            StartAt = meeting.StartAt,
            EndAt = meeting.EndAt,
            Status = meeting.Status,
            CourseDefaultDeliveryModeName = meeting.CourseDefaultDeliveryModeName
        };

    private static IEnumerable<ScheduleWizardPlannedSlotDto> FilterAlreadyPlannedForSlot(
        IEnumerable<ScheduleWizardPlannedSlotDto> plannedSlots,
        ScheduleWizardBlockSlotDto slot)
    {
        if (slot.Key.StartsWith("entry:", StringComparison.Ordinal))
        {
            var entryId = slot.Key["entry:".Length..];
            return plannedSlots.Where(planned =>
                !string.Equals(planned.Key, entryId, StringComparison.Ordinal)
                && !MatchesManualEntrySlot(planned, slot));
        }

        return plannedSlots.Where(planned => !MatchesStandardBlockSlot(planned, slot));
    }

    private static bool MatchesManualEntrySlot(
        ScheduleWizardPlannedSlotDto planned,
        ScheduleWizardBlockSlotDto slot)
    {
        return string.Equals(planned.DateKey, slot.DateKey, StringComparison.Ordinal)
            && planned.StartMinutes == slot.StartMinutes
            && planned.EndMinutes == slot.EndMinutes;
    }

    private static bool MatchesStandardBlockSlot(
        ScheduleWizardPlannedSlotDto planned,
        ScheduleWizardBlockSlotDto slot)
    {
        return string.Equals(planned.DateKey, slot.DateKey, StringComparison.Ordinal)
            && planned.StartMinutes == slot.StartMinutes
            && planned.EndMinutes == slot.EndMinutes;
    }

    private static List<ScheduleOverlapMeetingDto> BuildWizardPlannedRows(
        IEnumerable<ScheduleWizardPlannedSlotDto> plannedSlots,
        ScheduleCourseGenerationContextDto courseContext,
        string selectedDeliveryFormName,
        IReadOnlyDictionary<int, string> defaultDeliveryModeByCourseId,
        IReadOnlyDictionary<int, ScheduleRoomMetaDto> roomMetaById)
    {
        var rows = new List<ScheduleOverlapMeetingDto>();
        var syntheticId = -10_000;

        foreach (var planned in plannedSlots)
        {
            if (!TryBuildSlotDateTime(planned.DateKey, planned.StartMinutes, planned.EndMinutes, out var startAt, out var endAt))
            {
                continue;
            }

            var courseId = planned.CourseId > 0 ? planned.CourseId : courseContext.CourseId;
            var deliveryId = planned.CourseDeliveryId > 0 ? planned.CourseDeliveryId : 0;
            var row = new ScheduleOverlapMeetingDto
            {
                Id = syntheticId--,
                CourseId = courseId,
                CourseCode = courseContext.CourseCode,
                CourseTitle = courseContext.CourseTitle,
                CourseDeliveryFormName = selectedDeliveryFormName,
                CourseDeliveryId = deliveryId,
                RoomId = planned.RoomId,
                LecturerId = planned.LecturerId,
                StartAt = startAt,
                EndAt = endAt,
                Status = StatusScheduled,
                CourseDefaultDeliveryModeName =
                    defaultDeliveryModeByCourseId.GetValueOrDefault(courseId, courseContext.DefaultDeliveryModeName)
            };
            ApplyWizardRoomMeta(row, planned.RoomId, roomMetaById);
            rows.Add(row);
        }

        return rows;
    }

    private static List<ScheduleOverlapMeetingDto> MergeActiveRows(
        IReadOnlyList<ScheduleOverlapMeetingDto> snapshotRows,
        IReadOnlyList<ScheduleOverlapMeetingDto> plannedRows)
    {
        var merged = new List<ScheduleOverlapMeetingDto>(snapshotRows.Count + plannedRows.Count);
        merged.AddRange(snapshotRows);
        merged.AddRange(plannedRows);
        return merged;
    }

    private static ScheduleOverlapMeetingDto CreateWizardProposedMeeting(
        ScheduleWizardBlockAvailabilityRequest request,
        ScheduleCourseGenerationContextDto courseContext,
        string deliveryFormName,
        string defaultDeliveryModeName,
        DateTime startAt,
        DateTime endAt,
        int roomId,
        int lecturerId,
        IReadOnlyDictionary<int, ScheduleRoomMetaDto> roomMetaById)
    {
        var proposed = new ScheduleOverlapMeetingDto
        {
            Id = -1,
            CourseId = request.CourseId,
            CourseCode = courseContext.CourseCode,
            CourseTitle = courseContext.CourseTitle,
            CourseDeliveryFormName = deliveryFormName,
            CourseDeliveryId = request.CourseDeliveryId,
            RoomId = roomId,
            LecturerId = lecturerId,
            StartAt = startAt,
            EndAt = endAt,
            Status = StatusScheduled,
            CourseDefaultDeliveryModeName = defaultDeliveryModeName
        };
        ApplyWizardRoomMeta(proposed, roomId, roomMetaById);
        return proposed;
    }

    private static void ApplyWizardRoomMeta(
        ScheduleOverlapMeetingDto row,
        int roomId,
        IReadOnlyDictionary<int, ScheduleRoomMetaDto> roomMetaById)
    {
        if (roomMetaById.TryGetValue(roomId, out var meta))
        {
            row.RoomAllowsConcurrentMeetings = meta.AllowsConcurrentMeetings;
            row.RoomCapacity = meta.Capacity;
            return;
        }

        row.RoomAllowsConcurrentMeetings = false;
        row.RoomCapacity = 0;
    }

    private static bool TryBuildSlotDateTime(
        string dateKey,
        int startMinutes,
        int endMinutes,
        out DateTime startAt,
        out DateTime endAt)
    {
        startAt = default;
        endAt = default;

        if (!DateOnly.TryParse(dateKey, out var date) || endMinutes <= startMinutes)
        {
            return false;
        }

        startAt = date.ToDateTime(TimeOnly.FromTimeSpan(TimeSpan.FromMinutes(startMinutes)));
        endAt = date.ToDateTime(TimeOnly.FromTimeSpan(TimeSpan.FromMinutes(endMinutes)));
        return true;
    }

    private async Task<ScheduleValidationResultDto> ValidateRequestAsync(ScheduleSaveRequest request)
    {
        var result = new ScheduleValidationResultDto { CanSave = true };

        if (!await _repository.SemesterExistsAsync(request.SemesterId))
        {
            result.BlockingConflicts.Add(new ScheduleConflictItemDto
            {
                Kind = "Semester",
                Message = "Nie znaleziono wybranego semestru."
            });
            result.CanSave = false;
            return result;
        }

        var semesterBounds = await _repository.GetSemesterUtcBoundsAsync(request.SemesterId);
        if (semesterBounds is null)
        {
            result.BlockingConflicts.Add(new ScheduleConflictItemDto
            {
                Kind = "Semester",
                Message = "Brak zakresu dat semestru."
            });
            result.CanSave = false;
            return result;
        }

        var (semStart, semEnd) = semesterBounds.Value;
        var holidayFrom = DateOnly.FromDateTime(semStart);
        var holidayTo = DateOnly.FromDateTime(semEnd);
        var holidays = await _repository.GetActiveHolidayDatesAsync(holidayFrom, holidayTo);

        var deleteIds = request.DeletedMeetingIds.Distinct().ToList();
        var deleteMap = await _repository.GetMeetingIdToCourseIdAsync(deleteIds);
        var requestCourseIds = request.Meetings.Select(item => item.CourseId).Concat(deleteMap.Values).Distinct().ToList();
        var coursesInSemester = await _repository.GetCourseIdsInSemesterAsync(request.SemesterId, requestCourseIds);

        foreach (var deleteId in deleteIds)
        {
            if (!deleteMap.TryGetValue(deleteId, out var courseId))
            {
                result.BlockingConflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "UnknownDelete",
                    Message = "Nie można usunąć spotkania: nie znaleziono go w semestrze.",
                    MeetingIdA = deleteId
                });
                continue;
            }

            if (!coursesInSemester.Contains(courseId))
            {
                result.BlockingConflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "DeleteSemesterMismatch",
                    Message = "Spotkanie nie należy do wybranego semestru.",
                    MeetingIdA = deleteId
                });
            }
        }

        var deliveryIds = request.Meetings.Select(item => item.CourseDeliveryId).Distinct().ToList();
        var deliveryPairs = await _repository.GetCourseDeliveryPairsAsync(deliveryIds);
        var deliveryLecturerPairs = await _repository.GetCourseDeliveryLecturerPairsAsync(deliveryIds);
        var roomIds = request.Meetings.Select(item => item.RoomId).Distinct().ToList();
        var activeRoomIds = await _repository.GetActiveRoomIdsAsync(roomIds);
        var lecturerIds = request.Meetings.Select(item => item.LecturerId).Distinct().ToList();
        var existingLecturerIds = await _repository.GetExistingLecturerIdsAsync(lecturerIds);
        var deliveryModeIds = request.Meetings.Select(item => item.DeliveryModeId).Distinct().ToList();
        var existingDeliveryModeIds = await _repository.GetExistingDeliveryModeIdsAsync(deliveryModeIds);
        var timeGridIds = request.Meetings
            .Where(item => item.TimeGridId.HasValue)
            .Select(item => item.TimeGridId!.Value)
            .Distinct()
            .ToList();
        var activeTimeGridIds = await _repository.GetActiveTimeGridIdsAsync(timeGridIds);

        foreach (var item in request.Meetings)
        {
            if (!coursesInSemester.Contains(item.CourseId))
            {
                result.BlockingConflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "CourseSemester",
                    Message = "Kurs nie należy do wybranego semestru.",
                    MeetingIdA = item.Id
                });
                continue;
            }

            if (!deliveryPairs.Contains((item.CourseDeliveryId, item.CourseId)))
            {
                result.BlockingConflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "CourseDelivery",
                    Message = "Forma realizacji nie należy do wybranego kursu.",
                    MeetingIdA = item.Id
                });
            }

            if (!activeRoomIds.Contains(item.RoomId))
            {
                result.BlockingConflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "Room",
                    Message = "Nie znaleziono aktywnej sali.",
                    MeetingIdA = item.Id
                });
            }

            if (!existingLecturerIds.Contains(item.LecturerId))
            {
                result.BlockingConflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "Lecturer",
                    Message = "Nie znaleziono prowadzącego.",
                    MeetingIdA = item.Id
                });
            }
            else if (!deliveryLecturerPairs.Contains((item.CourseDeliveryId, item.LecturerId)))
            {
                result.BlockingConflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "CourseDeliveryLecturer",
                    Message = "Prowadzacy nie jest przypisany do wybranej formy realizacji.",
                    MeetingIdA = item.Id
                });
            }

            if (!existingDeliveryModeIds.Contains(item.DeliveryModeId))
            {
                result.BlockingConflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "DeliveryMode",
                    Message = "Nie znaleziono trybu realizacji.",
                    MeetingIdA = item.Id
                });
            }

            if (item.TimeGridId.HasValue && !activeTimeGridIds.Contains(item.TimeGridId.Value))
            {
                result.BlockingConflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "TimeGrid",
                    Message = "Nie znaleziono aktywnej siatki czasowej.",
                    MeetingIdA = item.Id
                });
            }

            if (item.Status == 2)
            {
                result.BlockingConflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "InvalidRequestedStatus",
                    Message = "Niedozwolony status w żądaniu zapisu.",
                    MeetingIdA = item.Id
                });
            }
        }

        if (result.BlockingConflicts.Count > 0)
        {
            result.CanSave = false;
            return result;
        }

        DateTime? windowStart = request.Meetings.Count > 0
            ? request.Meetings.Min(item => item.StartAt)
            : null;
        DateTime? windowEnd = request.Meetings.Count > 0
            ? request.Meetings.Max(item => item.EndAt)
            : null;
        var includeMeetingIds = request.Meetings
            .Where(item => item.Id is > 0)
            .Select(item => item.Id!.Value)
            .Concat(deleteIds)
            .Concat(request.Meetings
                .Where(item => item.RescheduledFromMeetingId.HasValue)
                .Select(item => item.RescheduledFromMeetingId!.Value))
            .Distinct()
            .ToList();

        var snapshot = await _repository.GetOverlapSnapshotAsync(
            request.SemesterId,
            windowStart,
            windowEnd,
            includeMeetingIds);

        var snapshotCourseIds = new HashSet<int>(snapshot.Select(m => m.CourseId));
        foreach (var item in request.Meetings)
        {
            snapshotCourseIds.Add(item.CourseId);
        }

        var snapshotRoomIds = new HashSet<int>(snapshot.Select(m => m.RoomId));
        foreach (var item in request.Meetings)
        {
            snapshotRoomIds.Add(item.RoomId);
        }

        var roomMeta = await _repository.GetRoomMetaByIdsAsync(snapshotRoomIds.ToList());
        var defaultModes = await _repository.GetCourseDefaultDeliveryModeNamesAsync(snapshotCourseIds.ToList());
        var activeUsers = await _repository.GetActiveMemberUserIdsByCourseIdsAsync(snapshotCourseIds.ToList());
        var maxMembers = await _repository.GetMaxActiveGroupMemberCountByCourseIdsAsync(snapshotCourseIds.ToList());

        var scheduleSettings = await _scheduleSettingsProvider.GetSettingsAsync();
        var standardBlocks = scheduleSettings.StandardBlocks.ToList();
        var standardBlockMinutes = scheduleSettings.StandardBlockMinutes;

        var overlapResult = ScheduleOverlapValidator.Validate(
            request,
            snapshot,
            activeUsers,
            maxMembers,
            holidays,
            defaultModes,
            roomMeta,
            standardBlocks,
            standardBlockMinutes);

        result.BlockingConflicts = overlapResult.BlockingConflicts;
        result.Warnings = overlapResult.Warnings;
        result.CanSave = overlapResult.CanSave;
        return result;
    }

    private GeneratedSlotSearchOutcome FindGeneratedSlot(
        ScheduleCourseGenerationContextDto course,
        ScheduleCourseDeliveryGenerationDto delivery,
        ScheduleCourseDeliveryLecturerGenerationDto lecturer,
        IReadOnlyList<ScheduleRoomCandidateDto> rooms,
        IReadOnlyList<ScheduleMeetingSaveItemDto> acceptedItems,
        int durationMinutes,
        int blockIndex,
        int totalBlocksInDelivery,
        DeliveryFormKind formKind,
        DateTime? notBefore,
        DateTime generationStart,
        DateTime generationEnd,
        bool allowSmallerRooms,
        IReadOnlySet<DateOnly> holidays,
        IList<ScheduleOverlapMeetingDto> snapshot,
        IList<ScheduleMeetingDto> existingCourseMeetings,
        IReadOnlyDictionary<int, HashSet<string>> activeUsers,
        IReadOnlyDictionary<int, int> maxMembers,
        IReadOnlyDictionary<int, string> defaultModes,
        IReadOnlyDictionary<int, ScheduleRoomMetaDto> roomMeta)
    {
        var diagnostics = new ScheduleGeneratorNoSlotDiagnostics();
        var preferredDays = BuildPreferredDays(
            course.DefaultDeliveryModeName,
            formKind,
            blockIndex,
            totalBlocksInDelivery,
            generationStart,
            generationEnd);
        var startTimes = BuildGenerationStartTimes();
        var existingRows = ScheduleGeneratorSlotEvaluator.BuildExistingRows(
            snapshot,
            acceptedItems,
            course,
            roomMeta,
            defaultModes);
        var checkedSlots = 0;

        foreach (var day in preferredDays)
        {
            if (holidays.Contains(DateOnly.FromDateTime(day)))
            {
                diagnostics.RecordSkip(ScheduleGeneratorNoSlotDiagnostics.HolidaySkip);
                continue;
            }

            var recordedSameFormOnDate = false;
            foreach (var time in startTimes)
            {
                var start = day.Add(time);
                var end = start.AddMinutes(durationMinutes);
                if (start < generationStart || (notBefore.HasValue && start <= notBefore.Value) || end.Date != start.Date || end > generationEnd)
                {
                    diagnostics.RecordSkip(ScheduleGeneratorNoSlotDiagnostics.OutOfRange);
                    continue;
                }

                if (IsOnlineMode(course.DefaultDeliveryModeName) && !IsAllowedOnlineStart(start))
                {
                    diagnostics.RecordSkip(ScheduleGeneratorNoSlotDiagnostics.OnlineTimeNotAllowed);
                    continue;
                }

                if (HasSameCourseFormOnDate(course.CourseId, delivery.CourseDeliveryId, day, existingCourseMeetings, acceptedItems))
                {
                    if (!recordedSameFormOnDate)
                    {
                        diagnostics.RecordSkip(ScheduleGeneratorNoSlotDiagnostics.SameFormSameDay);
                        recordedSameFormOnDate = true;
                    }

                    continue;
                }

                foreach (var room in rooms)
                {
                    checkedSlots++;
                    if (checkedSlots > GeneratorMaxSlotChecksPerBlock)
                    {
                        diagnostics.RecordSlotLimitHit();
                        return new GeneratedSlotSearchOutcome { Diagnostics = diagnostics };
                    }

                    var item = new ScheduleMeetingSaveItemDto
                    {
                        Id = null,
                        CourseId = course.CourseId,
                        CourseDeliveryId = delivery.CourseDeliveryId,
                        RoomId = room.Id,
                        LecturerId = lecturer.LecturerId,
                        DeliveryModeId = course.DefaultDeliveryModeId!.Value,
                        StartAt = start,
                        EndAt = end,
                        Status = StatusScheduled,
                        CancellationReason = string.Empty,
                        ChangeReason = string.Empty,
                        RescheduledFromMeetingId = null
                    };

                    var proposed = ScheduleGeneratorSlotEvaluator.CreateProposedMeeting(
                        course,
                        delivery,
                        start,
                        end,
                        room.Id,
                        lecturer.LecturerId,
                        roomMeta);
                    var conflicts = ScheduleGeneratorSlotEvaluator.EvaluateCandidate(
                        proposed,
                        existingRows,
                        activeUsers,
                        maxMembers,
                        holidays,
                        treatRoomCapacityAsBlocking: !allowSmallerRooms);

                    if (conflicts.Count > 0)
                    {
                        diagnostics.RecordValidationConflicts(conflicts);
                        continue;
                    }

                    return new GeneratedSlotSearchOutcome
                    {
                        Slot = (item, new ScheduleGeneratedMeetingDto
                        {
                            CourseId = course.CourseId,
                            CourseCode = course.CourseCode,
                            CourseTitle = course.CourseTitle,
                            CourseDeliveryId = delivery.CourseDeliveryId,
                            CourseDeliveryFormName = delivery.FormName,
                            RoomId = room.Id,
                            RoomName = room.Name,
                            LecturerId = lecturer.LecturerId,
                            LecturerFullName = lecturer.LecturerFullName,
                            DeliveryModeId = course.DefaultDeliveryModeId.Value,
                            DeliveryModeName = course.DefaultDeliveryModeName,
                            StartAt = start,
                            EndAt = end
                        }),
                        Diagnostics = diagnostics
                    };
                }
            }
        }

        return new GeneratedSlotSearchOutcome { Diagnostics = diagnostics };
    }

    private static List<ScheduleRoomCandidateDto> ChooseRoomCandidates(
        IEnumerable<ScheduleRoomCandidateDto> rooms,
        ScheduleCourseDeliveryGenerationDto delivery,
        string defaultDeliveryModeName,
        int requiredCapacity,
        bool allowSmallerRooms)
    {
        if (IsOnlineMode(defaultDeliveryModeName))
        {
            var requiredName = IsLectureForm(delivery.FormName) ? "clouda" : "konferencja";
            return rooms
                .Where(r => r.IsOnline)
                .Where(r => r.Name.Contains(requiredName, StringComparison.OrdinalIgnoreCase))
                .OrderBy(r => r.SortOrder)
                .ThenBy(r => r.Name)
                .ToList();
        }

        var candidates = rooms
            .Where(r => !r.IsOnline)
            .Where(r => !delivery.RequiresComputerRoom || r.IsComputerRoom)
            .ToList();

        if (allowSmallerRooms)
        {
            return candidates
                .OrderByDescending(r => r.Capacity)
                .ThenBy(r => r.SortOrder)
                .ThenBy(r => r.Name)
                .ToList();
        }

        return candidates
            .Where(r => requiredCapacity == 0 || r.Capacity >= requiredCapacity)
            .OrderBy(r => r.SortOrder)
            .ThenBy(r => r.Name)
            .ToList();
    }

    private static IReadOnlyList<GenerationBlock> OrderGenerationBlocks(IEnumerable<GenerationBlock> blocks)
    {
        return blocks
            .OrderBy(b => b.BlockIndex)
            .ThenBy(b => GetRoundOrder(b.Kind))
            .ThenBy(b => b.Delivery.CourseDeliveryId)
            .ToList();
    }

    private static Dictionary<int, DateTime> BuildExistingLectureEndByIndex(
        IEnumerable<ScheduleCourseDeliveryGenerationDto> deliveries,
        bool useCurrentMeetings,
        IReadOnlyList<ScheduleMeetingSaveItemDto> currentCourseItems,
        IList<ScheduleMeetingDto> existingMeetings)
    {
        var lectureDeliveryIds = deliveries
            .Where(d => GetDeliveryFormKind(d.FormName) == DeliveryFormKind.Lecture)
            .Select(d => d.CourseDeliveryId)
            .ToHashSet();
        if (lectureDeliveryIds.Count == 0)
        {
            return new Dictionary<int, DateTime>();
        }

        var lectureEnds = useCurrentMeetings
            ? currentCourseItems
                .Where(m => lectureDeliveryIds.Contains(m.CourseDeliveryId))
                .OrderBy(m => m.StartAt)
                .Select(m => m.EndAt)
                .ToList()
            : existingMeetings
                .Where(m => m.Status is StatusScheduled or StatusCompleted)
                .Where(m => lectureDeliveryIds.Contains(m.CourseDeliveryId))
                .OrderBy(m => m.StartAt)
                .Select(m => m.EndAt)
                .ToList();

        return lectureEnds
            .Select((endAt, index) => new { endAt, index })
            .ToDictionary(x => x.index, x => x.endAt);
    }

    private static int GetRoundOrder(DeliveryFormKind kind)
    {
        return kind switch
        {
            DeliveryFormKind.Lecture => 0,
            DeliveryFormKind.Project => 1,
            DeliveryFormKind.Repetitory => 2,
            DeliveryFormKind.Exercise => 3,
            DeliveryFormKind.Workshop => 4,
            DeliveryFormKind.Laboratory => 5,
            _ => 6
        };
    }

    private static IReadOnlyList<DateTime> BuildPreferredDays(
        string defaultDeliveryModeName,
        DeliveryFormKind formKind,
        int blockIndex,
        int totalBlocksInDelivery,
        DateTime generationStart,
        DateTime generationEnd)
    {
        var weekdays = new[]
        {
            DayOfWeek.Monday,
            DayOfWeek.Tuesday,
            DayOfWeek.Wednesday,
            DayOfWeek.Thursday,
            DayOfWeek.Friday
        };
        var weekend = new[] { DayOfWeek.Saturday, DayOfWeek.Sunday };
        var preferredDayKinds = IsOnlineMode(defaultDeliveryModeName)
            ? weekend.Concat(new[] { DayOfWeek.Friday }).ToList()
            : weekdays.Concat(weekend).ToList();

        var preferredWeekParity = IsSecondWeekForm(formKind) ? 1 : 0;
        var dates = new List<DateTime>();

        for (var day = generationStart.Date; day < generationEnd; day = day.AddDays(1))
        {
            dates.Add(day);
        }

        var preferredWeeks = dates
            .Select(d => Math.Max(0, (int)((d.Date - generationStart.Date).TotalDays / 7)))
            .Where(weekIndex => weekIndex % 2 == preferredWeekParity)
            .Distinct()
            .OrderBy(weekIndex => weekIndex)
            .ToList();
        if (preferredWeeks.Count == 0)
        {
            preferredWeeks = dates
                .Select(d => Math.Max(0, (int)((d.Date - generationStart.Date).TotalDays / 7)))
                .Distinct()
                .OrderBy(weekIndex => weekIndex)
                .ToList();
        }

        var safeBlockCount = Math.Max(1, totalBlocksInDelivery);
        var targetWeekListIndex = safeBlockCount == 1 || preferredWeeks.Count <= 1
            ? 0
            : (int)Math.Round(blockIndex * (preferredWeeks.Count - 1) / (double)(safeBlockCount - 1));
        var targetWeekIndex = preferredWeeks[Math.Clamp(targetWeekListIndex, 0, preferredWeeks.Count - 1)];
        var anchor = generationStart.Date.AddDays(targetWeekIndex * 7);

        if (IsOnlineMode(defaultDeliveryModeName))
        {
            return dates
                .OrderBy(d => GetOnlineDayGroup(d.DayOfWeek))
                .ThenBy(d => Math.Abs((d.Date - anchor).TotalDays))
                .ThenBy(d => GetWeekParityRank(d, generationStart.Date, preferredWeekParity))
                .ThenBy(d => GetPreferredDayRank(preferredDayKinds, d.DayOfWeek))
                .ThenBy(d => d)
                .ToList();
        }

        return dates
            .OrderBy(d => Math.Abs((d.Date - anchor).TotalDays))
            .ThenBy(d => GetWeekParityRank(d, generationStart.Date, preferredWeekParity))
            .ThenBy(d => GetPreferredDayRank(preferredDayKinds, d.DayOfWeek))
            .ThenBy(d => d)
            .ToList();
    }

    private static int GetOnlineDayGroup(DayOfWeek dayOfWeek) =>
        dayOfWeek switch
        {
            DayOfWeek.Saturday or DayOfWeek.Sunday => 0,
            DayOfWeek.Friday => 1,
            _ => 2
        };

    private static int GetPreferredDayRank(IReadOnlyList<DayOfWeek> preferredDayKinds, DayOfWeek dayOfWeek)
    {
        for (var index = 0; index < preferredDayKinds.Count; index++)
        {
            if (preferredDayKinds[index] == dayOfWeek)
            {
                return index;
            }
        }

        return int.MaxValue;
    }

    private static int GetWeekParityRank(DateTime day, DateTime generationStart, int preferredWeekParity)
    {
        var weekIndex = Math.Max(0, (int)((day.Date - generationStart.Date).TotalDays / 7));
        return weekIndex % 2 == preferredWeekParity ? 0 : 1;
    }

    private static bool HasSameCourseFormOnDate(
        int courseId,
        int courseDeliveryId,
        DateTime day,
        IList<ScheduleMeetingDto> existingCourseMeetings,
        IReadOnlyList<ScheduleMeetingSaveItemDto> acceptedItems)
    {
        return existingCourseMeetings
                   .Where(m => m.Status is StatusScheduled or StatusCompleted)
                   .Any(m => m.CourseId == courseId
                             && m.CourseDeliveryId == courseDeliveryId
                             && m.StartAt.Date == day.Date)
               || acceptedItems.Any(m => m.Status is StatusScheduled or StatusCompleted
                                         && m.CourseId == courseId
                                         && m.CourseDeliveryId == courseDeliveryId
                                         && m.StartAt.Date == day.Date);
    }

    private static IReadOnlyList<TimeSpan> BuildGenerationStartTimes()
    {
        return new[]
        {
            new TimeSpan(8, 0, 0),
            new TimeSpan(10, 30, 0),
            new TimeSpan(13, 30, 0),
            new TimeSpan(16, 0, 0),
            new TimeSpan(18, 30, 0)
        };
    }

    private static bool IsAllowedOnlineStart(DateTime localStart)
    {
        return localStart.DayOfWeek is DayOfWeek.Saturday or DayOfWeek.Sunday
               || (localStart.DayOfWeek == DayOfWeek.Friday && localStart.TimeOfDay >= new TimeSpan(16, 0, 0));
    }

    private static List<int> SplitMissingMinutes(int missingMinutes, int standardBlockMinutes)
    {
        const int minimumRemainderMinutes = 90;
        var result = new List<int>();
        while (missingMinutes > 0)
        {
            if (missingMinutes <= standardBlockMinutes)
            {
                if (missingMinutes < minimumRemainderMinutes && result.Count > 0)
                {
                    result[^1] += missingMinutes;
                }
                else
                {
                    result.Add(missingMinutes);
                }

                break;
            }

            var remainder = missingMinutes - standardBlockMinutes;
            if (remainder is > 0 and < minimumRemainderMinutes)
            {
                result.Add(standardBlockMinutes + remainder);
                break;
            }

            result.Add(standardBlockMinutes);
            missingMinutes -= standardBlockMinutes;
        }

        return result;
    }

    private static bool IsOnlineMode(string modeName)
    {
        return modeName.Contains("online", StringComparison.OrdinalIgnoreCase)
               || modeName.Contains("zdal", StringComparison.OrdinalIgnoreCase)
               || modeName.Contains("cloud", StringComparison.OrdinalIgnoreCase)
               || modeName.Contains("konferenc", StringComparison.OrdinalIgnoreCase);
    }

    private static string EnrichGeneratedWarningMessage(
        string message,
        ScheduleCourseGenerationContextDto course)
    {
        var courseLabel = string.IsNullOrWhiteSpace(course.CourseTitle)
            ? course.CourseCode
            : $"{course.CourseCode} - {course.CourseTitle}";

        return message
            .Replace("kursie bez nazwy", $"kursie {courseLabel}")
            .Replace(" (forma nieokreślona)", string.Empty);
    }

    private static DeliveryFormKind GetDeliveryFormKind(string formName)
    {
        var normalized = formName.ToLowerInvariant();
        if (normalized.Contains("wyk"))
        {
            return DeliveryFormKind.Lecture;
        }

        if (normalized.Contains("projekt"))
        {
            return DeliveryFormKind.Project;
        }

        if (normalized.Contains("repetyt"))
        {
            return DeliveryFormKind.Repetitory;
        }

        if (normalized.Contains("cwic") || normalized.Contains("ćwic"))
        {
            return DeliveryFormKind.Exercise;
        }

        if (normalized.Contains("warsztat"))
        {
            return DeliveryFormKind.Workshop;
        }

        if (normalized.Contains("lab"))
        {
            return DeliveryFormKind.Laboratory;
        }

        return DeliveryFormKind.Other;
    }

    private static bool IsSecondWeekForm(DeliveryFormKind kind)
    {
        return kind is DeliveryFormKind.Exercise or DeliveryFormKind.Workshop or DeliveryFormKind.Laboratory;
    }

    private static bool IsLectureForm(string formName)
    {
        return formName.Contains("wyk", StringComparison.OrdinalIgnoreCase);
    }

    private static void AddGeneratorConflict(
        ScheduleGeneratePreviewResponseDto response,
        string kind,
        string message,
        string? courseCode = null)
    {
        response.BlockingConflicts.Add(new ScheduleConflictItemDto
        {
            Kind = kind,
            Message = ScheduleGeneratorNoSlotDiagnostics.AppendCourseCode(message, courseCode)
        });
    }

    private static IReadOnlyList<TimeSpan> BuildPreferredStartTimes(DateTime sourceStart)
    {
        var sourceTime = sourceStart.TimeOfDay;
        var values = new List<TimeSpan> { sourceTime };
        var standardBlocks = new[]
        {
            new TimeSpan(8, 0, 0),
            new TimeSpan(10, 30, 0),
            new TimeSpan(13, 30, 0),
            new TimeSpan(16, 0, 0),
            new TimeSpan(18, 30, 0)
        };

        foreach (var block in standardBlocks)
        {
            if (!values.Contains(block))
            {
                values.Add(block);
            }
        }

        return values;
    }
}
