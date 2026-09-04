using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.DataGenerator.Support;

namespace Sklep.DataGenerator.Phases;

/// <summary>
/// Grupy dziekanskie, grupy kursowe, przypisania planow studiow i zapisy na kursy.
/// To srodek ciezkosci relacyjny calego zestawu - stad kilka milionow wierszy.
/// </summary>
internal static class GroupPhase
{
    public static void Run(GeneratorContext context)
    {
        context.Writer.Write(StudentGroups(context), "StudentGroups");
        context.Writer.Write(StudentGroupMembers(context), "StudentGroupMembers");
        context.Writer.Write(StudentStudyPlans(context), "StudentStudyPlans");
        context.Writer.Write(CourseGroups(context), "CourseGroups");
        context.Writer.Write(CourseGroupStudentGroups(context), "CourseGroupStudentGroups");
        context.Writer.Write(Enrollments(context), "Enrollments");
        context.Writer.Write(CourseGroupMembers(context), "CourseGroupMembers");
    }

    private static IEnumerable<StudentGroup> StudentGroups(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;

        return DictionaryPhase.Sequence(profile.StudentGroups, index =>
        {
            var entity = new StudentGroup
            {
                Id = index,
                Code = $"GR-{index:D6}",
                Name = $"Grupa {index}",
                IsActive = index % 9 != 0,
                CurrentSemesterNumber = index % VolumeProfile.SemestersPerStudyPlan + 1,
                Notes = fake.Text(0, 12),
                StudyPlanId = (index - 1) % profile.StudyPlans + 1,
                FromSemesterNumber = 1,
                SpecializationId = (index - 1) % profile.Specializations + 1
            };
            fake.Stamp(entity, fake.PastDate(context.YearsBack));
            return entity;
        });
    }

    private static IEnumerable<StudentGroupMember> StudentGroupMembers(GeneratorContext context)
    {
        var profile = context.Profile;
        var layout = context.Layout;
        var fake = context.Fake;
        var id = 0;

        for (var student = 1; student <= profile.Students; student++)
        {
            var joined = fake.PastDate(context.YearsBack);

            yield return Build(
                ++id,
                layout.StudentGroupOfStudent(student),
                student,
                layout.StudentUserId(student),
                joined,
                isDeleted: false,
                isActive: true);

            // Co piaty student ma dodatkowo historyczne, miekko usuniete czlonkostwo
            // w innej grupie. Indeks unikalny jest filtrowany po IsDeleted = 0,
            // wiec takie wiersze nie koliduja, a testuja filtry soft-delete.
            if (student % 5 != 0)
            {
                continue;
            }

            var previousGroup = layout.StudentGroupOfStudent(student) % profile.StudentGroups + 1;

            yield return Build(
                ++id,
                previousGroup,
                student,
                layout.StudentUserId(student),
                joined.AddYears(-1),
                isDeleted: true,
                isActive: false);
        }

        StudentGroupMember Build(
            int memberId,
            int studentGroupId,
            int studentProfileId,
            string userId,
            DateTime joinedAt,
            bool isDeleted,
            bool isActive)
        {
            var entity = new StudentGroupMember
            {
                Id = memberId,
                StudentGroupId = studentGroupId,
                StudentProfileId = studentProfileId,
                UserId = userId,
                IsActive = isActive,
                JoinedAt = joinedAt,
                LeftAt = isActive ? null : joinedAt.AddMonths(10),
                Notes = string.Empty
            };
            fake.Stamp(entity, joinedAt, isDeleted);
            return entity;
        }
    }

    private static IEnumerable<StudentStudyPlan> StudentStudyPlans(GeneratorContext context)
    {
        var profile = context.Profile;
        var layout = context.Layout;
        var fake = context.Fake;

        return DictionaryPhase.Sequence(profile.Students, student =>
        {
            var entity = new StudentStudyPlan
            {
                Id = student,
                StudentProfileId = student,
                StudyPlanId = (student - 1) % profile.StudyPlans + 1,
                StudentGroupId = layout.StudentGroupOfStudent(student),
                IsPrimary = true,
                Source = StudentStudyPlanSource.Group,
                AssignedAt = fake.PastDate(context.YearsBack)
            };
            fake.Stamp(entity, fake.PastDate(context.YearsBack));
            return entity;
        });
    }

    private static IEnumerable<CourseGroup> CourseGroups(GeneratorContext context)
    {
        var fake = context.Fake;
        var id = 0;

        for (var course = 1; course <= context.Profile.Courses; course++)
        {
            for (var slot = 0; slot < VolumeProfile.CourseGroupsPerCourse; slot++)
            {
                var entity = new CourseGroup
                {
                    Id = ++id,
                    CourseId = course,
                    Name = $"Grupa {slot + 1}",
                    IsActive = slot == 0 || course % 4 != 0
                };
                fake.Stamp(entity, fake.PastDate(context.YearsBack));
                yield return entity;
            }
        }
    }

    private static IEnumerable<CourseGroupStudentGroup> CourseGroupStudentGroups(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;

        return DictionaryPhase.Sequence(profile.CourseGroups, courseGroupId =>
        {
            var entity = new CourseGroupStudentGroup
            {
                Id = courseGroupId,
                CourseGroupId = courseGroupId,
                StudentGroupId = (courseGroupId - 1) % profile.StudentGroups + 1
            };
            fake.Stamp(entity, fake.PastDate(context.YearsBack));
            return entity;
        });
    }

    private static IEnumerable<Enrollment> Enrollments(GeneratorContext context)
    {
        var profile = context.Profile;
        var layout = context.Layout;
        var fake = context.Fake;
        var purchasedLimit = Math.Min(profile.Enrollments, layout.TotalOrderItems);

        return DictionaryPhase.Sequence(profile.Enrollments, enrollmentId =>
        {
            var isPurchased = enrollmentId <= purchasedLimit;
            var activatedAt = fake.PastDate(context.YearsBack);
            var status = StatusFor(enrollmentId);

            int courseId;
            string userId;
            int? orderItemId;
            int? studentStudyPlanId;

            if (isPurchased)
            {
                // Zapis kupiony - uzytkownik i kurs musza sie zgadzac z pozycja zamowienia.
                orderItemId = enrollmentId;
                studentStudyPlanId = null;
                courseId = layout.CourseOfOrderItem(enrollmentId);
                userId = layout.CustomerUserId(
                    layout.CustomerOfOrder(DataLayout.OrderOfOrderItem(enrollmentId)));
            }
            else
            {
                var student = layout.StudentOfEnrollment(enrollmentId);
                orderItemId = null;
                studentStudyPlanId = student;
                courseId = layout.CourseOfEnrollment(enrollmentId);
                userId = layout.StudentUserId(student);
            }

            var entity = new Enrollment
            {
                Id = enrollmentId,
                UserId = userId,
                CourseId = courseId,
                OrderItemId = orderItemId,
                Source = isPurchased ? EnrollmentSource.Purchased : EnrollmentSource.StudyPlan,
                StudentStudyPlanId = studentStudyPlanId,
                Status = status,
                ProgressPercentage = status == EnrollmentStatus.Completed
                    ? 100m
                    : Math.Round((decimal)fake.NextDouble() * 100m, 2),
                ActivatedAt = activatedAt,
                CompletedAt = status == EnrollmentStatus.Completed
                    ? activatedAt.AddDays(fake.Next(30, 200))
                    : null,
                ExpiresAt = status == EnrollmentStatus.Expired
                    ? activatedAt.AddDays(fake.Next(200, 500))
                    : null
            };
            fake.Stamp(entity, activatedAt, isDeleted: fake.Chance(0.02));
            return entity;
        });
    }

    private static EnrollmentStatus StatusFor(int enrollmentId) => (enrollmentId % 10) switch
    {
        0 or 1 or 2 or 3 or 4 => EnrollmentStatus.Completed,
        5 or 6 or 7 => EnrollmentStatus.Active,
        8 => EnrollmentStatus.Expired,
        _ => EnrollmentStatus.Cancelled
    };

    private static IEnumerable<CourseGroupMember> CourseGroupMembers(GeneratorContext context)
    {
        var profile = context.Profile;
        var layout = context.Layout;
        var fake = context.Fake;

        for (var courseGroup = 1; courseGroup <= profile.CourseGroups; courseGroup++)
        {
            var firstMemberId = DataLayout.FirstMemberOfCourseGroup(courseGroup);

            for (var slot = 0; slot < VolumeProfile.MembersPerCourseGroup; slot++)
            {
                var student = layout.StudentOfCourseGroupSlot(courseGroup, slot);
                var created = fake.PastDate(context.YearsBack);

                var entity = new CourseGroupMember
                {
                    Id = firstMemberId + slot,
                    CourseGroupId = courseGroup,
                    StudentProfileId = student,
                    UserId = layout.StudentUserId(student),
                    // EnrollmentId zostaje puste: indeks unikalny dopuszcza tylko jednego
                    // czlonka na zapis, a przy 3 mln czlonkow i 2,5 mln zapisow nie da sie
                    // utrzymac spojnosci uzytkownika i kursu bez dodatkowych przeliczen.
                    EnrollmentId = null,
                    IsActive = slot % 25 != 0,
                    Source = CourseGroupMemberSource.StudentGroup,
                    ImportedFromStudentGroup = true,
                    ExcludedFromStudentGroupSync = false,
                    ExcludedFromEnrollmentSync = false
                };
                fake.Stamp(entity, created);
                yield return entity;
            }
        }
    }
}
