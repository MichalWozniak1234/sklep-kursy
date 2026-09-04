using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.DataGenerator.Support;

namespace Sklep.DataGenerator.Phases;

/// <summary>
/// Spotkania i obecnosci - dwie najwieksze tabele zestawu (ok. 2 mln i 10 mln wierszy).
/// </summary>
internal static class MeetingPhase
{
    public static void Run(GeneratorContext context)
    {
        context.Writer.Write(Meetings(context), "CourseMeetings");
        context.Writer.Write(Attendances(context), "CourseMeetingAttendances");
    }

    private static IEnumerable<CourseMeeting> Meetings(GeneratorContext context)
    {
        var profile = context.Profile;
        var layout = context.Layout;
        var fake = context.Fake;
        var now = fake.Now;

        for (var delivery = 1; delivery <= layout.TotalDeliveries; delivery++)
        {
            var course = layout.CourseOfDelivery(delivery);
            var courseStart = layout.CourseStartDate(course, now);
            var firstMeetingId = layout.FirstMeetingOfDelivery(delivery);

            for (var week = 0; week < VolumeProfile.MeetingsPerDelivery; week++)
            {
                var meetingId = firstMeetingId + week;

                // Spotkania co tydzien, w godzinach dydaktycznych.
                var startAt = courseStart
                    .AddDays(week * 7)
                    .AddHours(8 + meetingId % 6 * 2);

                var isPast = startAt < now;
                var status = StatusFor(meetingId, isPast);

                var entity = new CourseMeeting
                {
                    Id = meetingId,
                    CourseId = course,
                    CourseDeliveryId = delivery,
                    RoomId = meetingId % profile.Rooms + 1,
                    LecturerId = meetingId % profile.Lecturers + 1,
                    StartAt = startAt,
                    EndAt = startAt.AddMinutes(90),
                    DeliveryModeId = meetingId % 5 + 1,
                    TimeGridId = meetingId % 3 == 0 ? meetingId % profile.TimeGrids + 1 : null,
                    Status = status,
                    CancellationReason = status == CourseMeetingStatus.Cancelled
                        ? "Nieobecnosc prowadzacego"
                        : string.Empty,
                    ChangeReason = status == CourseMeetingStatus.Rescheduled
                        ? "Zmiana terminu na wniosek grupy"
                        : string.Empty,
                    RescheduledFromMeetingId = null,
                    Topic = $"Temat {week + 1}: {fake.Text(2, 8)}",
                    Notes = fake.Text(0, 25)
                };
                fake.Stamp(entity, courseStart.AddDays(-14));
                yield return entity;
            }
        }
    }

    /// <summary>
    /// Statusy sa spojne z czasem: spotkanie w przyszlosci nie moze byc zakonczone.
    /// Dzieki temu wlaczenie <c>CourseMeetingsCompletionHostedService</c> nie zmieni
    /// niczego w danych i nie zaklamie kolejnych pomiarow.
    /// </summary>
    private static CourseMeetingStatus StatusFor(int meetingId, bool isPast)
    {
        if (!isPast)
        {
            return meetingId % 20 == 0 ? CourseMeetingStatus.Cancelled : CourseMeetingStatus.Scheduled;
        }

        return (meetingId % 10) switch
        {
            0 => CourseMeetingStatus.Cancelled,
            1 => CourseMeetingStatus.Rescheduled,
            _ => CourseMeetingStatus.Completed
        };
    }

    private static IEnumerable<CourseMeetingAttendance> Attendances(GeneratorContext context)
    {
        var profile = context.Profile;
        var layout = context.Layout;
        var fake = context.Fake;
        var totalMeetings = layout.TotalMeetings;
        var id = 0;

        // Pelna lista obecnosci dla co dziesiatego spotkania. Iloczyn wszystkich spotkan
        // i czlonkow dalby ~60 mln wierszy i ~150 GB, a rozrzedzenie obecnosci po wszystkich
        // spotkaniach zepsuloby ksztalt zapytania "obecnosci dla spotkania X".
        for (long meeting = VolumeProfile.AttendanceEveryNthMeeting;
             meeting <= totalMeetings;
             meeting += VolumeProfile.AttendanceEveryNthMeeting)
        {
            var meetingId = (int)meeting;
            var delivery = layout.DeliveryOfMeeting(meetingId);
            var course = layout.CourseOfDelivery(delivery);
            var courseGroup = DataLayout.PrimaryCourseGroupOfCourse(course);
            var firstMember = DataLayout.FirstMemberOfCourseGroup(courseGroup);
            var recordedAt = layout.CourseStartDate(course, fake.Now)
                .AddDays(meetingId % VolumeProfile.MeetingsPerDelivery * 7);

            for (var slot = 0; slot < VolumeProfile.MembersPerCourseGroup; slot++)
            {
                var entity = new CourseMeetingAttendance
                {
                    Id = ++id,
                    CourseMeetingId = meetingId,
                    CourseGroupMemberId = firstMember + slot,
                    Status = AttendanceFor(meetingId + slot),
                    Notes = slot % 17 == 0 ? fake.Text(2, 8) : string.Empty,
                    RecordedByLecturerId = meetingId % profile.Lecturers + 1,
                    RecordedAt = recordedAt
                };
                fake.Stamp(entity, recordedAt);
                yield return entity;
            }
        }
    }

    private static AttendanceStatus AttendanceFor(int seed) => (seed % 10) switch
    {
        0 => AttendanceStatus.Absent,
        1 => AttendanceStatus.Excused,
        _ => AttendanceStatus.Present
    };
}
