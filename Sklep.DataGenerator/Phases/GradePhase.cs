using Sklep.Data.Data.Sklep;
using Sklep.DataGenerator.Support;

namespace Sklep.DataGenerator.Phases;

/// <summary>
/// Oceny czastkowe, oceny koncowe i oddania zadan. Wszystkie te tabele maja
/// indeksy unikalne na parze (rodzic, czlonek grupy), dlatego korzystamy z pelnych,
/// rozlacznych list czlonkow grupy podstawowej kursu.
/// </summary>
internal static class GradePhase
{
    public static void Run(GeneratorContext context)
    {
        context.Writer.Write(GradeEntries(context), "CourseGradeEntries");
        context.Writer.Write(FinalGrades(context), "CourseFinalGrades");
        context.Writer.Write(TaskSubmissions(context), "CourseTaskSubmissions");
        context.Writer.Write(SubmissionAttachments(context), "CourseTaskSubmissionAttachments");
    }

    private static IEnumerable<CourseGradeEntry> GradeEntries(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;
        var id = 0;

        for (var course = 1; course <= profile.GradedCourses; course++)
        {
            var courseGroup = DataLayout.PrimaryCourseGroupOfCourse(course);
            var firstMember = DataLayout.FirstMemberOfCourseGroup(courseGroup);
            var recordedAt = context.Layout.CourseStartDate(course, fake.Now).AddMonths(3);

            for (var componentSlot = 0; componentSlot < VolumeProfile.GradeComponentsPerCourse; componentSlot++)
            {
                var componentId = (course - 1) * VolumeProfile.GradeComponentsPerCourse + componentSlot + 1;

                for (var memberSlot = 0; memberSlot < VolumeProfile.MembersPerCourseGroup; memberSlot++)
                {
                    var entity = new CourseGradeEntry
                    {
                        Id = ++id,
                        CourseGradeComponentId = componentId,
                        CourseGroupMemberId = firstMember + memberSlot,
                        EarnedPoints = Math.Round((decimal)(fake.NextDouble() * 25.0), 2),
                        RecordedByLecturerId = (course + componentSlot) % profile.Lecturers + 1,
                        RecordedAt = recordedAt
                    };
                    fake.Stamp(entity, recordedAt);
                    yield return entity;
                }
            }
        }
    }

    private static IEnumerable<CourseFinalGrade> FinalGrades(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;
        var id = 0;

        for (var course = 1; course <= profile.Courses; course++)
        {
            var courseGroup = DataLayout.PrimaryCourseGroupOfCourse(course);
            var firstMember = DataLayout.FirstMemberOfCourseGroup(courseGroup);
            var issuedAt = context.Layout.CourseStartDate(course, fake.Now).AddMonths(4);

            for (var memberSlot = 0; memberSlot < VolumeProfile.MembersPerCourseGroup; memberSlot++)
            {
                var (value, label) = GradeFor((course + memberSlot) % 10);

                var entity = new CourseFinalGrade
                {
                    Id = ++id,
                    CourseId = course,
                    CourseGroupMemberId = firstMember + memberSlot,
                    FinalGradeValue = value,
                    GradeLabel = label,
                    IssuedAt = issuedAt,
                    IssuedByLecturerId = course % profile.Lecturers + 1
                };
                fake.Stamp(entity, issuedAt);
                yield return entity;
            }
        }
    }

    private static (decimal Value, string Label) GradeFor(int seed) => seed switch
    {
        0 => (2.0m, "ndst"),
        1 or 2 => (3.0m, "dst"),
        3 or 4 => (3.5m, "dst plus"),
        5 or 6 => (4.0m, "db"),
        7 or 8 => (4.5m, "db plus"),
        _ => (5.0m, "bdb")
    };

    private static IEnumerable<CourseTaskSubmission> TaskSubmissions(GeneratorContext context)
    {
        var profile = context.Profile;
        var layout = context.Layout;
        var fake = context.Fake;
        var taskLimit = Math.Min(profile.TasksWithSubmissions, layout.TotalDeliveries * VolumeProfile.TasksPerDelivery);
        var id = 0;

        for (var task = 1; task <= taskLimit; task++)
        {
            var delivery = (task - 1) / VolumeProfile.TasksPerDelivery + 1;
            var course = layout.CourseOfDelivery(delivery);
            var courseGroup = DataLayout.PrimaryCourseGroupOfCourse(course);
            var firstMember = DataLayout.FirstMemberOfCourseGroup(courseGroup);
            var dueDate = layout.CourseStartDate(course, fake.Now).AddMonths(2);

            for (var memberSlot = 0; memberSlot < VolumeProfile.MembersPerCourseGroup; memberSlot++)
            {
                var isLate = (task + memberSlot) % 7 == 0;
                var isGraded = (task + memberSlot) % 5 != 0;
                var submittedAt = dueDate.AddDays(isLate ? fake.Next(1, 10) : -fake.Next(0, 10));

                var entity = new CourseTaskSubmission
                {
                    Id = ++id,
                    CourseTaskId = task,
                    CourseGroupMemberId = firstMember + memberSlot,
                    TextContent = fake.Text(10, 120),
                    SubmittedAt = submittedAt,
                    IsLate = isLate,
                    EarnedPoints = isGraded ? Math.Round((decimal)(fake.NextDouble() * 20.0), 2) : null,
                    Feedback = isGraded ? fake.Text(3, 25) : string.Empty,
                    IsPassed = isGraded ? (task + memberSlot) % 9 != 0 : null,
                    GradedAt = isGraded ? submittedAt.AddDays(fake.Next(1, 21)) : null,
                    GradedByLecturerId = isGraded ? task % profile.Lecturers + 1 : null
                };
                fake.Stamp(entity, submittedAt);
                yield return entity;
            }
        }
    }

    private static IEnumerable<CourseTaskSubmissionAttachment> SubmissionAttachments(GeneratorContext context)
    {
        var profile = context.Profile;
        var layout = context.Layout;
        var fake = context.Fake;
        var taskLimit = Math.Min(profile.TasksWithSubmissions, layout.TotalDeliveries * VolumeProfile.TasksPerDelivery);
        var submissions = (long)taskLimit * VolumeProfile.MembersPerCourseGroup;
        var id = 0;

        for (long submission = 1; submission <= submissions; submission++)
        {
            // Kazde oddanie ma jeden zalacznik, a co czwarte dwa - stad srednia 1,25.
            var attachments = submission % 4 == 0 ? 2 : 1;

            for (var slot = 0; slot < attachments; slot++)
            {
                var entity = new CourseTaskSubmissionAttachment
                {
                    Id = ++id,
                    CourseTaskSubmissionId = (int)submission,
                    AttachmentFileName = $"oddanie-{submission}-{slot + 1}.pdf",
                    AttachmentUrl = $"/uploads/submissions/oddanie-{submission}-{slot + 1}.pdf",
                    UploadedAt = fake.PastDate(context.YearsBack)
                };
                fake.Stamp(entity, entity.UploadedAt);
                yield return entity;
            }
        }
    }
}
