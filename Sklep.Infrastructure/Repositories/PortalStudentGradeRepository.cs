using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Infrastructure.Services;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Enrollments;
using Sklep.Models.Helpers;

namespace Sklep.Infrastructure.Repositories;

public class PortalStudentGradeRepository : BaseRepository, IPortalStudentGradeRepository
{
    public PortalStudentGradeRepository(SklepDbContext context) : base(context) { }

    public async Task<bool> StudentHasAccessToCourseAsync(string studentUserId, int courseId)
    {
        var studentContext = await GetStudentPortalContextAsync(studentUserId);
        if (studentContext is null)
        {
            return false;
        }

        var hasEnrollment = await Context.Enrollments
            .AsNoTracking()
            .AnyAsync(enrollment =>
                !enrollment.IsDeleted &&
                enrollment.CourseId == courseId &&
                studentContext.OwnerUserIds.Contains(enrollment.UserId) &&
                (enrollment.Status == EnrollmentStatus.Active ||
                 enrollment.Status == EnrollmentStatus.Completed));

        if (hasEnrollment)
        {
            return true;
        }

        return await Context.CourseGroupMembers
            .AsNoTracking()
            .AnyAsync(member =>
                !member.IsDeleted &&
                member.IsActive &&
                member.CourseGroup != null &&
                !member.CourseGroup.IsDeleted &&
                member.CourseGroup.IsActive &&
                member.CourseGroup.CourseId == courseId &&
                (member.StudentProfileId == studentContext.StudentProfileId ||
                 studentContext.OwnerUserIds.Contains(member.UserId)));
    }

    public async Task<MyEnrollmentGradesDto?> GetGradesForStudentUserAsync(
        string studentUserId,
        int courseId,
        int deliveryId)
    {
        if (!await StudentHasAccessToCourseAsync(studentUserId, courseId))
        {
            return null;
        }

        var deliveryInfo = await Context.CourseDeliveries
            .AsNoTracking()
            .Where(delivery =>
                !delivery.IsDeleted &&
                delivery.Id == deliveryId &&
                delivery.CourseId == courseId)
            .Select(delivery => new
            {
                delivery.Id,
                FormName = delivery.CourseDeliveryForm != null
                    ? delivery.CourseDeliveryForm.Name
                    : string.Empty,
                SubjectEcts = delivery.Course != null && delivery.Course.Subject != null
                    ? delivery.Course.Subject.Ects
                    : null
            })
            .FirstOrDefaultAsync();

        if (deliveryInfo is null)
        {
            return null;
        }

        var courseGroupMemberId = await GetCourseGroupMemberIdAsync(studentUserId, courseId);
        var components = await Context.CourseGradeComponents
            .AsNoTracking()
            .Where(component =>
                !component.IsDeleted &&
                component.CourseId == courseId &&
                component.CourseDeliveryId == deliveryId)
            .OrderBy(component => component.SortOrder)
            .Select(component => new
            {
                component.Id,
                component.Title,
                component.MaxPoints,
                component.ComponentType,
                component.CourseTaskId
            })
            .ToListAsync();

        var componentIds = components.Select(component => component.Id).ToList();
        var entriesByComponentId = courseGroupMemberId is null || componentIds.Count == 0
            ? new Dictionary<int, decimal>()
            : await Context.CourseGradeEntries
                .AsNoTracking()
                .Where(entry =>
                    !entry.IsDeleted &&
                    entry.CourseGroupMemberId == courseGroupMemberId.Value &&
                    componentIds.Contains(entry.CourseGradeComponentId))
                .ToDictionaryAsync(entry => entry.CourseGradeComponentId, entry => entry.EarnedPoints);

        var componentDtos = components
            .Select(component => new MyEnrollmentGradeComponentDto
            {
                Id = component.Id,
                Title = component.Title,
                MaxPoints = component.MaxPoints,
                ComponentType = (int)component.ComponentType,
                MyEarnedPoints = entriesByComponentId.TryGetValue(component.Id, out var earned)
                    ? earned
                    : null,
                IsFromTask = component.CourseTaskId != null
            })
            .ToList();

        if (courseGroupMemberId.HasValue)
        {
            var componentTaskIds = components.ToDictionary(
                component => component.Id,
                component => component.CourseTaskId);
            var taskGrades = await CourseGradeJournalMerge.LoadGradedTaskSubmissionsAsync(
                Context,
                courseId,
                deliveryId,
                courseGroupMemberId.Value);
            CourseGradeJournalMerge.MergeTaskGradesIntoStudentComponents(
                componentDtos,
                componentTaskIds,
                taskGrades);
        }

        var scorePairs = componentDtos
            .Where(component => component.MyEarnedPoints.HasValue)
            .Select(component => (component.MyEarnedPoints!.Value, component.MaxPoints));

        var (totalEarned, totalMax, percentage, finalGrade) =
            FinalGradeCalculator.CalculateSummary(scorePairs);

        return new MyEnrollmentGradesDto
        {
            CourseId = courseId,
            CourseDeliveryId = deliveryInfo.Id,
            FormName = deliveryInfo.FormName,
            Components = componentDtos,
            Summary = new MyEnrollmentGradeSummaryDto
            {
                TotalEarned = totalEarned,
                TotalMax = totalMax,
                Percentage = percentage,
                FinalGrade = finalGrade,
                SubjectEcts = deliveryInfo.SubjectEcts
            }
        };
    }

    public async Task<MyEnrollmentGradeStatsDto> GetGradeStatsForStudentUserAsync(
        string studentUserId,
        int courseId,
        int deliveryId)
    {
        var grades = await GetGradesForStudentUserAsync(studentUserId, courseId, deliveryId);
        if (grades is null)
        {
            return new MyEnrollmentGradeStatsDto();
        }

        return new MyEnrollmentGradeStatsDto
        {
            ComponentsCount = grades.Components.Count,
            TotalEarned = grades.Summary.TotalEarned,
            TotalMax = grades.Summary.TotalMax,
            Percentage = grades.Summary.Percentage,
            FinalGrade = grades.Summary.FinalGrade,
            SubjectEcts = grades.Summary.SubjectEcts
        };
    }

    public async Task<IList<MyEnrollmentFinalGradeListItemDto>> GetFinalGradesForStudentUserAsync(
        string studentUserId,
        IReadOnlySet<int>? courseIdsFilter = null)
    {
        var studentContext = await GetStudentPortalContextAsync(studentUserId);
        if (studentContext is null)
        {
            return Array.Empty<MyEnrollmentFinalGradeListItemDto>();
        }

        var enrolledCourseIds = await Context.Enrollments
            .AsNoTracking()
            .Where(enrollment =>
                !enrollment.IsDeleted &&
                studentContext.OwnerUserIds.Contains(enrollment.UserId) &&
                (enrollment.Status == EnrollmentStatus.Active ||
                 enrollment.Status == EnrollmentStatus.Completed))
            .Select(enrollment => enrollment.CourseId)
            .Distinct()
            .ToListAsync();

        var groupCourseIds = await Context.CourseGroupMembers
            .AsNoTracking()
            .Where(member =>
                !member.IsDeleted &&
                member.IsActive &&
                member.CourseGroup != null &&
                !member.CourseGroup.IsDeleted &&
                member.CourseGroup.IsActive &&
                (member.StudentProfileId == studentContext.StudentProfileId ||
                 studentContext.OwnerUserIds.Contains(member.UserId)))
            .Select(member => member.CourseGroup!.CourseId)
            .Distinct()
            .ToListAsync();

        HashSet<int> courseIds;
        if (courseIdsFilter is not null)
        {
            courseIds = courseIdsFilter.ToHashSet();
        }
        else
        {
            courseIds = enrolledCourseIds
                .Concat(groupCourseIds)
                .ToHashSet();
        }

        if (courseIds.Count == 0)
        {
            return Array.Empty<MyEnrollmentFinalGradeListItemDto>();
        }

        var memberByCourseId = new Dictionary<int, int>();
        foreach (var courseId in courseIds)
        {
            var memberId = await GetCourseGroupMemberIdAsync(studentUserId, courseId);
            if (memberId.HasValue)
            {
                memberByCourseId[courseId] = memberId.Value;
            }
        }

        var memberIds = memberByCourseId.Values.ToList();
        var finalGradesByMemberId = memberIds.Count == 0
            ? new Dictionary<int, CourseFinalGrade>()
            : await Context.CourseFinalGrades
                .AsNoTracking()
                .Where(grade =>
                    !grade.IsDeleted &&
                    memberIds.Contains(grade.CourseGroupMemberId))
                .ToDictionaryAsync(grade => grade.CourseGroupMemberId);

        var courses = await Context.Courses
            .AsNoTracking()
            .Where(course => !course.IsDeleted && courseIds.Contains(course.Id))
            .Select(course => new
            {
                course.Id,
                CourseTitle = course.Subject != null ? course.Subject.Title : string.Empty,
                course.Code,
                SemesterName = course.Semester != null ? course.Semester.Name : string.Empty,
                SubjectEcts = course.Subject != null ? course.Subject.Ects : null,
                MainLecturerTitleName = course.MainLecturer != null && course.MainLecturer.LecturerTitle != null
                    ? course.MainLecturer.LecturerTitle.Name
                    : null,
                MainLecturerFirstName = course.MainLecturer != null ? course.MainLecturer.FirstName : null,
                MainLecturerLastName = course.MainLecturer != null ? course.MainLecturer.LastName : null
            })
            .OrderByDescending(course => course.SemesterName)
            .ThenBy(course => course.CourseTitle)
            .ToListAsync();

        return courses
            .Select(course =>
            {
                CourseFinalGrade? finalGrade = null;
                if (memberByCourseId.TryGetValue(course.Id, out var memberId))
                {
                    finalGradesByMemberId.TryGetValue(memberId, out finalGrade);
                }

                return new MyEnrollmentFinalGradeListItemDto
                {
                    CourseId = course.Id,
                    CourseTitle = course.CourseTitle,
                    CourseCode = course.Code,
                    SemesterName = course.SemesterName,
                    SubjectEcts = course.SubjectEcts,
                    MainLecturerFullName = BuildLecturerFullName(
                        course.MainLecturerTitleName,
                        course.MainLecturerFirstName,
                        course.MainLecturerLastName),
                    FinalGradeValue = finalGrade?.FinalGradeValue,
                    GradeLabel = finalGrade?.GradeLabel ?? string.Empty,
                    GradeDisplay = finalGrade is null
                        ? string.Empty
                        : FinalGradeCalculator.FormatGradeDisplay(finalGrade.FinalGradeValue),
                    IssuedAt = finalGrade?.IssuedAt,
                    IsIssued = finalGrade is not null
                };
            })
            .ToList();
    }

    public async Task<int> CountIssuedFinalGradesForStudentUserAsync(string studentUserId)
    {
        var studentContext = await GetStudentPortalContextAsync(studentUserId);
        if (studentContext is null)
        {
            return 0;
        }

        var memberIds = await Context.CourseGroupMembers
            .AsNoTracking()
            .Where(member =>
                !member.IsDeleted &&
                member.IsActive &&
                member.CourseGroup != null &&
                !member.CourseGroup.IsDeleted &&
                member.CourseGroup.IsActive &&
                (member.StudentProfileId == studentContext.StudentProfileId ||
                 studentContext.OwnerUserIds.Contains(member.UserId)))
            .Select(member => member.Id)
            .ToListAsync();

        if (memberIds.Count == 0)
        {
            return 0;
        }

        return await Context.CourseFinalGrades
            .AsNoTracking()
            .CountAsync(grade =>
                !grade.IsDeleted &&
                memberIds.Contains(grade.CourseGroupMemberId));
    }

    private static string BuildLecturerFullName(string? title, string? firstName, string? lastName)
    {
        var parts = new[] { title, firstName, lastName }
            .Where(part => !string.IsNullOrWhiteSpace(part))
            .Select(part => part!.Trim());
        return string.Join(" ", parts);
    }

    private async Task<int?> GetCourseGroupMemberIdAsync(string studentUserId, int courseId)
    {
        var studentContext = await GetStudentPortalContextAsync(studentUserId);
        if (studentContext is null)
        {
            return null;
        }

        return await Context.CourseGroupMembers
            .AsNoTracking()
            .Where(member =>
                !member.IsDeleted &&
                member.IsActive &&
                member.CourseGroup != null &&
                !member.CourseGroup.IsDeleted &&
                member.CourseGroup.IsActive &&
                member.CourseGroup.CourseId == courseId &&
                (member.StudentProfileId == studentContext.StudentProfileId ||
                 studentContext.OwnerUserIds.Contains(member.UserId)))
            .OrderByDescending(member => member.EnrollmentId != null)
            .Select(member => (int?)member.Id)
            .FirstOrDefaultAsync();
    }

    private async Task<StudentPortalContext?> GetStudentPortalContextAsync(string studentUserId)
    {
        var studentProfile = await Context.StudentProfiles
            .AsNoTracking()
            .Where(profile =>
                !profile.IsDeleted &&
                (profile.UserId == studentUserId || profile.PortalCustomerUserId == studentUserId))
            .Select(profile => new
            {
                profile.Id,
                profile.UserId,
                profile.PortalCustomerUserId
            })
            .FirstOrDefaultAsync();

        if (studentProfile is null)
        {
            return null;
        }

        return new StudentPortalContext
        {
            StudentProfileId = studentProfile.Id,
            OwnerUserIds = new[] { studentProfile.UserId, studentProfile.PortalCustomerUserId }
                .Where(userId => !string.IsNullOrWhiteSpace(userId))
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToList()
        };
    }

    private sealed class StudentPortalContext
    {
        public int StudentProfileId { get; init; }
        public IList<string> OwnerUserIds { get; init; } = Array.Empty<string>();
    }
}
