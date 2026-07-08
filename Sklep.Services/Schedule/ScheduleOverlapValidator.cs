using Sklep.Models;
using Sklep.Models.DTO.Schedule;
using Sklep.Models.Requests.Schedule;

namespace Sklep.Services.Schedule;

public static class ScheduleOverlapValidator
{
    private const int StatusScheduled = 0;
    private const int StatusCancelled = 1;
    private const int StatusCompleted = 2;
    private const int StatusRescheduled = 3;

    private static readonly HashSet<string> EmptyUserSet = new(StringComparer.Ordinal);

    public static ScheduleValidationResultDto Validate(
        ScheduleSaveRequest request,
        IList<ScheduleOverlapMeetingDto> semesterSnapshot,
        IReadOnlyDictionary<int, HashSet<string>> activeUsersByCourse,
        IReadOnlyDictionary<int, int> maxActiveMembersByCourse,
        IReadOnlySet<DateOnly> holidays,
        IReadOnlyDictionary<int, string> defaultDeliveryModeByCourseId,
        IReadOnlyDictionary<int, ScheduleRoomMetaDto> roomMetaById,
        IReadOnlyList<ScheduleStandardBlockDto>? standardBlocks = null,
        int? standardBlockMinutes = null)
    {
        var resolvedBlocks = standardBlocks ?? ScheduleStandardBlockDefaults.CreateDefaultBlockDtos();
        var resolvedBlockMinutes = standardBlockMinutes ?? ScheduleStandardBlockDefaults.GetDefaultStandardBlockMinutes();
        var result = new ScheduleValidationResultDto { CanSave = true };

        var dict = semesterSnapshot.ToDictionary(m => m.Id, m => Clone(m));
        var touchedRows = new List<ScheduleOverlapMeetingDto>();

        foreach (var deleteId in request.DeletedMeetingIds.Distinct())
        {
            if (!dict.Remove(deleteId))
            {
                result.BlockingConflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "UnknownDelete",
                    Message = "Nie można usunąć spotkania: nie znaleziono go w semestrze.",
                    MeetingIdA = deleteId
                });
            }
        }

        var seenMeetingIds = new HashSet<int>();
        var tempId = -1;
        var requestedRescheduledIds = request.Meetings
            .Where(m => m.Id is > 0 && m.Status == StatusRescheduled)
            .Select(m => m.Id!.Value)
            .ToHashSet();

        foreach (var item in request.Meetings)
        {
            if (item.EndAt <= item.StartAt)
            {
                result.BlockingConflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "InvalidTimeRange",
                    Message = "Godzina zakończenia musi być późniejsza niż rozpoczęcia.",
                    MeetingIdA = item.Id
                });
                continue;
            }

            if (item.Id is null or 0)
            {
                if (item.RescheduledFromMeetingId.HasValue)
                {
                    var sourceId = item.RescheduledFromMeetingId.Value;
                    if (!dict.TryGetValue(sourceId, out var source))
                    {
                        result.BlockingConflicts.Add(new ScheduleConflictItemDto
                        {
                            Kind = "UnknownMeeting",
                            Message = "Nie znaleziono spotkania zrodlowego dla nastepcy.",
                            MeetingIdA = sourceId
                        });
                        continue;
                    }

                    if (!requestedRescheduledIds.Contains(sourceId))
                    {
                        result.BlockingConflicts.Add(new ScheduleConflictItemDto
                        {
                            Kind = "MissingRescheduleSource",
                            Message = "Nowe spotkanie wskazuje spotkanie zrodlowe, ale nie jest ono oznaczone jako przelozone.",
                            MeetingIdA = sourceId
                        });
                        continue;
                    }

                    if (item.Status != StatusScheduled)
                    {
                        result.BlockingConflicts.Add(new ScheduleConflictItemDto
                        {
                            Kind = "InvalidRequestedStatus",
                            Message = "Nastepca przelozonego spotkania musi miec status Zaplanowane.",
                            MeetingIdA = sourceId
                        });
                        continue;
                    }

                    if (source.CourseId != item.CourseId)
                    {
                        result.BlockingConflicts.Add(new ScheduleConflictItemDto
                        {
                            Kind = "Course",
                            Message = "Nastepca przelozonego spotkania musi nalezec do tego samego kursu.",
                            MeetingIdA = sourceId
                        });
                        continue;
                    }

                    if (source.StartAt == item.StartAt && source.EndAt == item.EndAt)
                    {
                        result.BlockingConflicts.Add(new ScheduleConflictItemDto
                        {
                            Kind = "InvalidTimeRange",
                            Message = "Nastepca przelozonego spotkania musi miec inny termin.",
                            MeetingIdA = sourceId
                        });
                        continue;
                    }
                }

                var newRow = CreateSyntheticRow(item, tempId--, defaultDeliveryModeByCourseId, roomMetaById);
                dict[newRow.Id] = newRow;
                touchedRows.Add(newRow);
                continue;
            }

            var id = item.Id.Value;
            if (!seenMeetingIds.Add(id))
            {
                result.BlockingConflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "DuplicateMeetingInRequest",
                    Message = "Spotkanie występuje w żądaniu więcej niż raz.",
                    MeetingIdA = id
                });
                continue;
            }

            if (request.DeletedMeetingIds.Contains(id))
            {
                result.BlockingConflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "DeleteAndUpdateConflict",
                    Message = "Spotkanie jest jednocześnie usuwane i zapisywane.",
                    MeetingIdA = id
                });
                continue;
            }

            if (!dict.TryGetValue(id, out var row))
            {
                result.BlockingConflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "UnknownMeeting",
                    Message = "Nie znaleziono spotkania w semestrze.",
                    MeetingIdA = id
                });
                continue;
            }

            if (item.Status == StatusCancelled)
            {
                if (row.Status == StatusRescheduled)
                {
                    result.BlockingConflicts.Add(new ScheduleConflictItemDto
                    {
                        Kind = "InvalidMeetingState",
                        Message = "Spotkanie ma status uniemozliwiajacy odwolanie w tej operacji.",
                        MeetingIdA = id
                    });
                    continue;
                }

                ApplyRoomMeta(row, item.RoomId, roomMetaById);
                row.StartAt = item.StartAt;
                row.EndAt = item.EndAt;
                row.RoomId = item.RoomId;
                row.LecturerId = item.LecturerId;
                row.CourseDeliveryId = item.CourseDeliveryId;
                row.Status = StatusCancelled;
                row.CourseDefaultDeliveryModeName =
                    defaultDeliveryModeByCourseId.GetValueOrDefault(item.CourseId, string.Empty);
                continue;
            }

            if (
                row.Status == StatusRescheduled)
            {
                result.BlockingConflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "InvalidMeetingState",
                    Message = "Spotkanie ma status uniemożliwiający edycję w tej operacji.",
                    MeetingIdA = id
                });
                continue;
            }

            if (item.Status == StatusCompleted && row.Status != StatusCompleted)
            {
                result.BlockingConflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "InvalidRequestedStatus",
                    Message = "Nieprawidłowy status w żądaniu zapisu.",
                    MeetingIdA = id
                });
                continue;
            }

            if (item.Status == StatusRescheduled)
            {
                if (row.Status != StatusScheduled && row.Status != StatusCompleted)
                {
                    result.BlockingConflicts.Add(new ScheduleConflictItemDto
                    {
                        Kind = "InvalidMeetingState",
                        Message = "Spotkanie nie moze zostac oznaczone jako przelozone w tej operacji.",
                        MeetingIdA = id
                    });
                    continue;
                }

                row.Status = StatusRescheduled;
                continue;
            }

            if (row.Status == StatusCompleted)
            {
                ApplyInPlace(row, item, defaultDeliveryModeByCourseId, roomMetaById);
                row.Status = StatusCompleted;
                touchedRows.Add(row);
                continue;
            }

            if (row.Status == StatusCancelled)
            {
                result.BlockingConflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "ReviveCancelled",
                    Message = "Odwolanego spotkania nie można przywrócić tą operacją.",
                    MeetingIdA = id
                });
                continue;
            }

            if (ShouldReschedule(row, item))
            {
                row.Status = StatusRescheduled;

                var successor = CreateSyntheticRow(item, tempId--, defaultDeliveryModeByCourseId, roomMetaById);
                dict[successor.Id] = successor;
                touchedRows.Add(successor);
                continue;
            }

            ApplyInPlace(row, item, defaultDeliveryModeByCourseId, roomMetaById);
            row.Status = StatusScheduled;
            touchedRows.Add(row);
        }

        var activeRows = dict.Values
            .Where(m => m.Status == StatusScheduled || m.Status == StatusCompleted)
            .ToList();

        AddPairwiseConflicts(
            activeRows,
            activeUsersByCourse,
            maxActiveMembersByCourse,
            result);

        AddDeliveryModeTimeConflicts(
            touchedRows.Where(m => m.Status == StatusScheduled || m.Status == StatusCompleted),
            result);

        AddWarnings(
            dict.Values.Where(m => m.Status == StatusScheduled || m.Status == StatusCompleted),
            holidays,
            result,
            resolvedBlocks,
            resolvedBlockMinutes);

        result.CanSave = result.BlockingConflicts.Count == 0;
        return result;
    }

    public static IList<ScheduleConflictItemDto> EvaluateProposedMeeting(
        ScheduleOverlapMeetingDto proposed,
        IReadOnlyList<ScheduleOverlapMeetingDto> existingActiveRows,
        IReadOnlyDictionary<int, HashSet<string>> activeUsersByCourse,
        IReadOnlyDictionary<int, int> maxActiveMembersByCourse,
        IReadOnlySet<DateOnly> holidays,
        bool treatHolidayAsBlocking = false,
        bool treatRoomCapacityAsBlocking = false)
    {
        var conflicts = new List<ScheduleConflictItemDto>();

        if (proposed.EndAt <= proposed.StartAt)
        {
            conflicts.Add(new ScheduleConflictItemDto
            {
                Kind = "InvalidTimeRange",
                Message = "Godzina zakonczenia musi byc pozniejsza niz rozpoczecia."
            });
            return conflicts;
        }

        AddRoomCapacityConflict(
            proposed,
            maxActiveMembersByCourse,
            conflicts,
            treatRoomCapacityAsBlocking);

        AddDeliveryModeTimeConflictsForMeeting(proposed, conflicts);

        if (treatHolidayAsBlocking)
        {
            AddHolidayBlockingConflict(proposed, holidays, conflicts);
        }

        foreach (var other in existingActiveRows)
        {
            if (other.Id == proposed.Id)
            {
                continue;
            }

            if (other.Status != StatusScheduled && other.Status != StatusCompleted)
            {
                continue;
            }

            if (!TimeOverlaps(proposed.StartAt, proposed.EndAt, other.StartAt, other.EndAt))
            {
                continue;
            }

            AddPairwiseConflict(proposed, other, activeUsersByCourse, conflicts);
        }

        return conflicts;
    }

    private static void AddRoomCapacityConflict(
        ScheduleOverlapMeetingDto row,
        IReadOnlyDictionary<int, int> maxActiveMembersByCourse,
        IList<ScheduleConflictItemDto> conflicts,
        bool asBlocking)
    {
        if (row.RoomId <= 0)
        {
            return;
        }

        var required = maxActiveMembersByCourse.GetValueOrDefault(row.CourseId, 0);
        if (required <= 0 || row.RoomCapacity >= required)
        {
            return;
        }

        var message =
            $"Sala dla {MeetingLabel(row).ToLowerInvariant()} w kursie {CourseLabel(row)} ({FormLabel(row)}) ma pojemnosc {row.RoomCapacity}, a wymagane jest co najmniej {required} miejsc.";

        if (asBlocking)
        {
            conflicts.Add(new ScheduleConflictItemDto
            {
                Kind = "RoomCapacity",
                Message = message,
                MeetingIdA = row.Id > 0 ? row.Id : null
            });
            return;
        }
    }

    private static void AddHolidayBlockingConflict(
        ScheduleOverlapMeetingDto meeting,
        IReadOnlySet<DateOnly> holidays,
        IList<ScheduleConflictItemDto> conflicts)
    {
        var tz = GetWarsawTimeZone();
        var localStart = ToWarsawLocalTime(meeting.StartAt, tz);
        var date = DateOnly.FromDateTime(localStart);
        if (!holidays.Contains(date))
        {
            return;
        }

        conflicts.Add(new ScheduleConflictItemDto
        {
            Kind = "Holiday",
            Message =
                $"{MeetingLabel(meeting)} w kursie {CourseLabel(meeting)} ({FormLabel(meeting)}) przypada w dzien wolny ({date:yyyy-MM-dd}).",
            MeetingIdA = meeting.Id > 0 ? meeting.Id : null
        });
    }

    private static void AddDeliveryModeTimeConflictsForMeeting(
        ScheduleOverlapMeetingDto meeting,
        IList<ScheduleConflictItemDto> conflicts)
    {
        var tz = GetWarsawTimeZone();
        var localStart = ToWarsawLocalTime(meeting.StartAt, tz);
        if (IsLikelyOnlineMode(meeting.CourseDefaultDeliveryModeName))
        {
            if (!IsAllowedOnlineStart(localStart))
            {
                conflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "RemoteAllowedTime",
                    Message =
                        $"{MeetingLabel(meeting)} w kursie {CourseLabel(meeting)} ({FormLabel(meeting)}) ma niedozwolony termin zdalny {localStart:yyyy-MM-dd HH:mm}. Kurs zdalny moze miec spotkania tylko w sobote, niedziele albo w piatek od 16:00.",
                    MeetingIdA = meeting.Id > 0 ? meeting.Id : null
                });
            }

            return;
        }

        if (!string.IsNullOrWhiteSpace(meeting.CourseDefaultDeliveryModeName)
            && localStart.DayOfWeek is DayOfWeek.Saturday or DayOfWeek.Sunday)
        {
            conflicts.Add(new ScheduleConflictItemDto
            {
                Kind = "WeekendStationary",
                Message =
                    $"{MeetingLabel(meeting)} w kursie {CourseLabel(meeting)} ({FormLabel(meeting)}) ma niedozwolony termin stacjonarny {localStart:yyyy-MM-dd HH:mm}. Kurs stacjonarny nie moze miec spotkan w sobote ani niedziele.",
                MeetingIdA = meeting.Id > 0 ? meeting.Id : null
            });
        }
    }

    private static void AddPairwiseConflict(
        ScheduleOverlapMeetingDto a,
        ScheduleOverlapMeetingDto b,
        IReadOnlyDictionary<int, HashSet<string>> activeUsersByCourse,
        IList<ScheduleConflictItemDto> conflicts)
    {
        if (a.RoomId > 0 && a.RoomId == b.RoomId && !a.RoomAllowsConcurrentMeetings && !b.RoomAllowsConcurrentMeetings)
        {
            conflicts.Add(new ScheduleConflictItemDto
            {
                Kind = "Room",
                Message =
                    $"Kolizja sali miedzy spotkaniami: {CourseLabel(a)} ({FormLabel(a)}) oraz {CourseLabel(b)} ({FormLabel(b)}).",
                MeetingIdA = a.Id > 0 ? a.Id : null,
                MeetingIdB = b.Id > 0 ? b.Id : null
            });
        }

        if (a.LecturerId == b.LecturerId)
        {
            conflicts.Add(new ScheduleConflictItemDto
            {
                Kind = "Lecturer",
                Message =
                    $"Kolizja prowadzacego miedzy spotkaniami: {CourseLabel(a)} ({FormLabel(a)}) oraz {CourseLabel(b)} ({FormLabel(b)}).",
                MeetingIdA = a.Id > 0 ? a.Id : null,
                MeetingIdB = b.Id > 0 ? b.Id : null
            });
        }

        if (a.CourseId == b.CourseId)
        {
            conflicts.Add(new ScheduleConflictItemDto
            {
                Kind = "Course",
                Message = $"Podwojna rezerwacja kursu {CourseLabel(a)}.",
                MeetingIdA = a.Id > 0 ? a.Id : null,
                MeetingIdB = b.Id > 0 ? b.Id : null
            });
        }

        if (a.CourseId != b.CourseId)
        {
            var ua = activeUsersByCourse.GetValueOrDefault(a.CourseId, EmptyUserSet);
            var ub = activeUsersByCourse.GetValueOrDefault(b.CourseId, EmptyUserSet);
            if (ua.Count > 0 && ub.Count > 0 && ua.Overlaps(ub))
            {
                conflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "Student",
                    Message =
                        $"Kolizja u studenta miedzy kursami: {CourseLabel(a)} ({FormLabel(a)}) oraz {CourseLabel(b)} ({FormLabel(b)}).",
                    MeetingIdA = a.Id > 0 ? a.Id : null,
                    MeetingIdB = b.Id > 0 ? b.Id : null
                });
            }
        }
    }

    private static ScheduleOverlapMeetingDto Clone(ScheduleOverlapMeetingDto m) =>
        new()
        {
            Id = m.Id,
            CourseId = m.CourseId,
            CourseCode = m.CourseCode,
            CourseTitle = m.CourseTitle,
            CourseDeliveryFormName = m.CourseDeliveryFormName,
            CourseDeliveryId = m.CourseDeliveryId,
            RoomId = m.RoomId,
            RoomAllowsConcurrentMeetings = m.RoomAllowsConcurrentMeetings,
            RoomCapacity = m.RoomCapacity,
            LecturerId = m.LecturerId,
            StartAt = m.StartAt,
            EndAt = m.EndAt,
            Status = m.Status,
            CourseDefaultDeliveryModeName = m.CourseDefaultDeliveryModeName
        };

    private static ScheduleOverlapMeetingDto CreateSyntheticRow(
        ScheduleMeetingSaveItemDto item,
        int syntheticId,
        IReadOnlyDictionary<int, string> defaultDeliveryModeByCourseId,
        IReadOnlyDictionary<int, ScheduleRoomMetaDto> roomMetaById)
    {
        var row = new ScheduleOverlapMeetingDto
        {
            Id = syntheticId,
            CourseId = item.CourseId,
            CourseDeliveryId = item.CourseDeliveryId,
            RoomId = item.RoomId,
            LecturerId = item.LecturerId,
            StartAt = item.StartAt,
            EndAt = item.EndAt,
            Status = StatusScheduled,
            CourseDefaultDeliveryModeName =
                defaultDeliveryModeByCourseId.GetValueOrDefault(item.CourseId, string.Empty)
        };
        ApplyRoomMeta(row, item.RoomId, roomMetaById);
        return row;
    }

    private static void ApplyInPlace(
        ScheduleOverlapMeetingDto row,
        ScheduleMeetingSaveItemDto item,
        IReadOnlyDictionary<int, string> defaultDeliveryModeByCourseId,
        IReadOnlyDictionary<int, ScheduleRoomMetaDto> roomMetaById)
    {
        row.StartAt = item.StartAt;
        row.EndAt = item.EndAt;
        row.RoomId = item.RoomId;
        row.LecturerId = item.LecturerId;
        row.CourseDeliveryId = item.CourseDeliveryId;
        row.CourseDefaultDeliveryModeName =
            defaultDeliveryModeByCourseId.GetValueOrDefault(item.CourseId, string.Empty);
        ApplyRoomMeta(row, item.RoomId, roomMetaById);
    }

    private static void ApplyRoomMeta(
        ScheduleOverlapMeetingDto row,
        int roomId,
        IReadOnlyDictionary<int, ScheduleRoomMetaDto> roomMetaById)
    {
        if (roomMetaById.TryGetValue(roomId, out var meta))
        {
            row.RoomAllowsConcurrentMeetings = meta.AllowsConcurrentMeetings;
            row.RoomCapacity = meta.Capacity;
        }
        else
        {
            row.RoomAllowsConcurrentMeetings = false;
            row.RoomCapacity = 0;
        }
    }

    private static bool ShouldReschedule(ScheduleOverlapMeetingDto row, ScheduleMeetingSaveItemDto item)
    {
        if (row.Status != StatusScheduled)
        {
            return false;
        }

        return row.StartAt != item.StartAt
               || row.EndAt != item.EndAt
               || row.RoomId != item.RoomId
               || row.LecturerId != item.LecturerId
               || row.CourseDeliveryId != item.CourseDeliveryId;
    }

    private static void AddPairwiseConflicts(
        IReadOnlyList<ScheduleOverlapMeetingDto> activeRows,
        IReadOnlyDictionary<int, HashSet<string>> activeUsersByCourse,
        IReadOnlyDictionary<int, int> maxActiveMembersByCourse,
        ScheduleValidationResultDto result)
    {
        for (var i = 0; i < activeRows.Count; i++)
        {
            var row = activeRows[i];
            var required = maxActiveMembersByCourse.GetValueOrDefault(row.CourseId, 0);
            if (required > 0 && row.RoomCapacity < required)
            {
                var message =
                    $"Sala dla {MeetingLabel(row).ToLowerInvariant()} w kursie {CourseLabel(row)} ({FormLabel(row)}) ma pojemnosc {row.RoomCapacity}, a wymagane jest co najmniej {required} miejsc.";

                result.Warnings.Add(new ScheduleWarningItemDto
                {
                    Kind = "RoomCapacity",
                    Message = message,
                    MeetingId = row.Id > 0 ? row.Id : null
                });
            }

            for (var j = i + 1; j < activeRows.Count; j++)
            {
                var a = activeRows[i];
                var b = activeRows[j];
                if (!TimeOverlaps(a.StartAt, a.EndAt, b.StartAt, b.EndAt))
                {
                    continue;
                }

                if (a.RoomId == b.RoomId && !a.RoomAllowsConcurrentMeetings && !b.RoomAllowsConcurrentMeetings)
                {
                    result.BlockingConflicts.Add(new ScheduleConflictItemDto
                    {
                        Kind = "Room",
                        Message = $"Kolizja sali między spotkaniami: {CourseLabel(a)} ({FormLabel(a)}) oraz {CourseLabel(b)} ({FormLabel(b)}).",
                        MeetingIdA = a.Id > 0 ? a.Id : null,
                        MeetingIdB = b.Id > 0 ? b.Id : null
                    });
                }

                if (a.LecturerId == b.LecturerId)
                {
                    result.BlockingConflicts.Add(new ScheduleConflictItemDto
                    {
                        Kind = "Lecturer",
                        Message = $"Kolizja prowadzącego między spotkaniami: {CourseLabel(a)} ({FormLabel(a)}) oraz {CourseLabel(b)} ({FormLabel(b)}).",
                        MeetingIdA = a.Id > 0 ? a.Id : null,
                        MeetingIdB = b.Id > 0 ? b.Id : null
                    });
                }

                if (a.CourseId == b.CourseId)
                {
                    result.BlockingConflicts.Add(new ScheduleConflictItemDto
                    {
                        Kind = "Course",
                        Message = $"Podwójna rezerwacja kursu {CourseLabel(a)}.",
                        MeetingIdA = a.Id > 0 ? a.Id : null,
                        MeetingIdB = b.Id > 0 ? b.Id : null
                    });
                }

                if (a.CourseId != b.CourseId)
                {
                    var ua = activeUsersByCourse.GetValueOrDefault(a.CourseId, EmptyUserSet);
                    var ub = activeUsersByCourse.GetValueOrDefault(b.CourseId, EmptyUserSet);
                    if (ua.Count > 0 && ub.Count > 0 && ua.Overlaps(ub))
                    {
                        result.BlockingConflicts.Add(new ScheduleConflictItemDto
                        {
                            Kind = "Student",
                            Message = $"Kolizja u studenta między kursami: {CourseLabel(a)} ({FormLabel(a)}) oraz {CourseLabel(b)} ({FormLabel(b)}).",
                            MeetingIdA = a.Id > 0 ? a.Id : null,
                            MeetingIdB = b.Id > 0 ? b.Id : null
                        });
                    }
                }
            }
        }
    }

    private static bool TimeOverlaps(DateTime aStart, DateTime aEnd, DateTime bStart, DateTime bEnd) =>
        aStart < bEnd && bStart < aEnd;

    private static void AddDeliveryModeTimeConflicts(
        IEnumerable<ScheduleOverlapMeetingDto> meetings,
        ScheduleValidationResultDto result)
    {
        var tz = GetWarsawTimeZone();
        foreach (var m in meetings)
        {
            var localStart = ToWarsawLocalTime(m.StartAt, tz);
            if (IsLikelyOnlineMode(m.CourseDefaultDeliveryModeName))
            {
                if (IsAllowedOnlineStart(localStart))
                {
                    continue;
                }

                result.BlockingConflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "RemoteAllowedTime",
                    Message = $"{MeetingLabel(m)} w kursie {CourseLabel(m)} ({FormLabel(m)}) ma niedozwolony termin zdalny {localStart:yyyy-MM-dd HH:mm}. Kurs zdalny moze miec spotkania tylko w sobote, niedziele albo w piatek od 16:00.",
                    MeetingIdA = m.Id > 0 ? m.Id : null
                });
                continue;
            }

            if (!string.IsNullOrWhiteSpace(m.CourseDefaultDeliveryModeName)
                && localStart.DayOfWeek is DayOfWeek.Saturday or DayOfWeek.Sunday)
            {
                result.BlockingConflicts.Add(new ScheduleConflictItemDto
                {
                    Kind = "WeekendStationary",
                    Message = $"{MeetingLabel(m)} w kursie {CourseLabel(m)} ({FormLabel(m)}) ma niedozwolony termin stacjonarny {localStart:yyyy-MM-dd HH:mm}. Kurs stacjonarny nie moze miec spotkan w sobote ani niedziele.",
                    MeetingIdA = m.Id > 0 ? m.Id : null
                });
            }
        }
    }

    private static void AddWarnings(
        IEnumerable<ScheduleOverlapMeetingDto> meetings,
        IReadOnlySet<DateOnly> holidays,
        ScheduleValidationResultDto result,
        IReadOnlyList<ScheduleStandardBlockDto> standardBlocks,
        int standardBlockMinutes)
    {
        var tz = GetWarsawTimeZone();

        foreach (var m in meetings)
        {
            var localStart = ToWarsawLocalTime(m.StartAt, tz);
            var localEnd = ToWarsawLocalTime(m.EndAt, tz);
            var date = DateOnly.FromDateTime(localStart);

            if (holidays.Contains(date))
            {
                result.Warnings.Add(new ScheduleWarningItemDto
                {
                    Kind = "Holiday",
                    Message = $"{MeetingLabel(m)} w kursie {CourseLabel(m)} ({FormLabel(m)}) przypada w dzien wolny ({date:yyyy-MM-dd}).",
                    MeetingId = m.Id > 0 ? m.Id : null
                });
            }

            if (IsLikelyOnlineMode(m.CourseDefaultDeliveryModeName))
            {
                if (localStart.DayOfWeek == DayOfWeek.Friday && localStart.TimeOfDay >= new TimeSpan(16, 0, 0))
                {
                    result.Warnings.Add(new ScheduleWarningItemDto
                    {
                        Kind = "FridayOnline",
                        Message =
                            $"{MeetingLabel(m)} w kursie {CourseLabel(m)} ({FormLabel(m)}) jest zdalne w piatek od 16:00 (wg strefy Europe/Warsaw).",
                        MeetingId = m.Id > 0 ? m.Id : null
                    });
                }
            }

            if (!MatchesPreferredBlock(localStart, localEnd, standardBlocks))
            {
                result.Warnings.Add(new ScheduleWarningItemDto
                {
                    Kind = "PreferredBlock",
                    Message =
                        $"{MeetingLabel(m)} w kursie {CourseLabel(m)} ({FormLabel(m)}) ma termin {localStart:yyyy-MM-dd HH:mm}-{localEnd:HH:mm}, ktory nie pokrywa sie z preferowanym blokiem {standardBlockMinutes} min.",
                    MeetingId = m.Id > 0 ? m.Id : null
                });
            }
        }
    }

    private static bool IsLikelyOnlineMode(string modeName)
    {
        if (string.IsNullOrWhiteSpace(modeName))
        {
            return false;
        }

        var n = modeName.ToLowerInvariant();
        return n.Contains("online") || n.Contains("zdal") || n.Contains("cloud") || n.Contains("konferenc");
    }

    private static string MeetingLabel(ScheduleOverlapMeetingDto meeting)
    {
        return meeting.Id > 0 ? "Spotkanie" : "Nowe spotkanie";
    }

    private static string CourseLabel(ScheduleOverlapMeetingDto meeting)
    {
        if (!string.IsNullOrWhiteSpace(meeting.CourseCode) && !string.IsNullOrWhiteSpace(meeting.CourseTitle))
        {
            return $"{meeting.CourseCode} - {meeting.CourseTitle}";
        }

        if (!string.IsNullOrWhiteSpace(meeting.CourseCode))
        {
            return meeting.CourseCode;
        }

        return "bez nazwy";
    }

    private static string FormLabel(ScheduleOverlapMeetingDto meeting)
    {
        return string.IsNullOrWhiteSpace(meeting.CourseDeliveryFormName)
            ? "forma nieokreślona"
            : meeting.CourseDeliveryFormName;
    }

    private static TimeZoneInfo GetWarsawTimeZone()
    {
        try
        {
            return TimeZoneInfo.FindSystemTimeZoneById("Europe/Warsaw");
        }
        catch (TimeZoneNotFoundException)
        {
            return TimeZoneInfo.FindSystemTimeZoneById("Central European Standard Time");
        }
    }

    private static bool IsAllowedOnlineStart(DateTime localStart)
    {
        return localStart.DayOfWeek is DayOfWeek.Saturday or DayOfWeek.Sunday
               || (localStart.DayOfWeek == DayOfWeek.Friday && localStart.TimeOfDay >= new TimeSpan(16, 0, 0));
    }

    private static DateTime ToWarsawLocalTime(DateTime value, TimeZoneInfo tz)
    {
        return value.Kind switch
        {
            DateTimeKind.Utc => TimeZoneInfo.ConvertTimeFromUtc(value, tz),
            DateTimeKind.Local => TimeZoneInfo.ConvertTime(value, TimeZoneInfo.Local, tz),
            _ => value
        };
    }

    private static bool MatchesPreferredBlock(
        DateTime localStart,
        DateTime localEnd,
        IReadOnlyList<ScheduleStandardBlockDto> standardBlocks)
    {
        if (localStart.Date != localEnd.Date)
        {
            return false;
        }

        static int ToMinutes(DateTime dt) => dt.Hour * 60 + dt.Minute;
        var s = ToMinutes(localStart);
        var e = ToMinutes(localEnd);

        foreach (var block in standardBlocks)
        {
            if (s == block.StartMinutes && e == block.EndMinutes)
            {
                return true;
            }
        }

        return false;
    }
}
