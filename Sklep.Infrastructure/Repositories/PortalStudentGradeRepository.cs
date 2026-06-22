using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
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
                (studentContext.OwnerUserIds.Contains(member.UserId) ||
                 member.StudentProfileId == studentContext.StudentProfileId ||
                 (member.Enrollment != null &&
                  !member.Enrollment.IsDeleted &&
                  studentContext.OwnerUserIds.Contains(member.Enrollment.UserId))));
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
                component.ComponentType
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
                    : null
            })
            .ToList();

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
                (studentContext.OwnerUserIds.Contains(member.UserId) ||
                 member.StudentProfileId == studentContext.StudentProfileId ||
                 (member.Enrollment != null &&
                  !member.Enrollment.IsDeleted &&
                  studentContext.OwnerUserIds.Contains(member.Enrollment.UserId))))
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
