using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Interfaces.Services;

namespace Sklep.Infrastructure.Services;

public class CourseGroupAssignmentService : ICourseGroupAssignmentService
{
    private readonly SklepDbContext _context;

    public CourseGroupAssignmentService(SklepDbContext context)
    {
        _context = context;
    }

    public async Task AssignEnrollmentToCourseGroupAsync(int enrollmentId)
    {
        var enrollment = await _context.Enrollments
            .AsNoTracking()
            .Where(item => item.Id == enrollmentId &&
                           (item.Status == EnrollmentStatus.Active ||
                            item.Status == EnrollmentStatus.Completed))
            .Select(item => new
            {
                item.Id,
                item.UserId,
                item.CourseId
            })
            .FirstOrDefaultAsync();

        if (enrollment is null)
        {
            return;
        }

        var studentProfile = await _context.StudentProfiles
            .AsNoTracking()
            .Where(student =>
                !student.IsDeleted &&
                (student.UserId == enrollment.UserId ||
                 student.PortalCustomerUserId == enrollment.UserId))
            .Select(student => new
            {
                student.Id,
                student.UserId
            })
            .FirstOrDefaultAsync();
        var targetUserId = studentProfile?.UserId ?? enrollment.UserId;

        var existingByEnrollment = await _context.CourseGroupMembers
            .IgnoreQueryFilters()
            .Include(member => member.CourseGroup)
            .FirstOrDefaultAsync(member => member.EnrollmentId == enrollment.Id);

        if (existingByEnrollment is not null)
        {
            if (existingByEnrollment.ExcludedFromEnrollmentSync ||
                existingByEnrollment.CourseGroup?.CourseId != enrollment.CourseId)
            {
                return;
            }

            ApplyEnrollment(existingByEnrollment, targetUserId, studentProfile?.Id, enrollment.Id);
            await _context.SaveChangesAsync();
            return;
        }

        var existingByPerson = studentProfile is not null
            ? await _context.CourseGroupMembers
                .IgnoreQueryFilters()
                .Include(member => member.CourseGroup)
                .Where(member => member.CourseGroup != null &&
                                 member.CourseGroup.CourseId == enrollment.CourseId &&
                                 member.StudentProfileId == studentProfile.Id)
                .OrderBy(member => member.IsDeleted)
                .ThenBy(member => member.CourseGroupId)
                .FirstOrDefaultAsync()
            : await _context.CourseGroupMembers
                .IgnoreQueryFilters()
                .Include(member => member.CourseGroup)
                .Where(member => member.CourseGroup != null &&
                                 member.CourseGroup.CourseId == enrollment.CourseId &&
                                 member.StudentProfileId == null &&
                                 member.UserId == enrollment.UserId)
                .OrderBy(member => member.IsDeleted)
                .ThenBy(member => member.CourseGroupId)
                .FirstOrDefaultAsync();

        if (existingByPerson is not null)
        {
            if (existingByPerson.Source == CourseGroupMemberSource.StudentGroup && existingByPerson.IsDeleted)
            {
                existingByPerson = null;
            }
        }

        if (existingByPerson is not null)
        {
            if (existingByPerson.ExcludedFromEnrollmentSync)
            {
                return;
            }

            ApplyEnrollment(existingByPerson, targetUserId, studentProfile?.Id, enrollment.Id);
            await _context.SaveChangesAsync();
            return;
        }

        var targetGroupId = await PickLeastLoadedCourseGroupIdAsync(enrollment.CourseId);
        if (targetGroupId is null)
        {
            return;
        }

        _context.CourseGroupMembers.Add(new CourseGroupMember
        {
            CourseGroupId = targetGroupId.Value,
            StudentProfileId = studentProfile?.Id,
            UserId = targetUserId,
            EnrollmentId = enrollment.Id,
            IsActive = true,
            ImportedFromStudentGroup = false,
            ExcludedFromStudentGroupSync = false,
            ExcludedFromEnrollmentSync = false,
            Source = CourseGroupMemberSource.Enrollment
        });

        await _context.SaveChangesAsync();
    }

    public async Task AssignEnrollmentsForCourseAsync(int courseId)
    {
        var enrollmentIds = await _context.Enrollments
            .AsNoTracking()
            .Where(enrollment => enrollment.CourseId == courseId &&
                                 (enrollment.Status == EnrollmentStatus.Active ||
                                  enrollment.Status == EnrollmentStatus.Completed))
            .OrderBy(enrollment => enrollment.ActivatedAt)
            .Select(enrollment => enrollment.Id)
            .ToListAsync();

        foreach (var enrollmentId in enrollmentIds)
        {
            await AssignEnrollmentToCourseGroupAsync(enrollmentId);
        }
    }

    private async Task<int?> PickLeastLoadedCourseGroupIdAsync(int courseId)
    {
        var candidateGroupIds = await _context.CourseGroups
            .AsNoTracking()
            .Where(group => group.CourseId == courseId && group.IsActive)
            .Select(group => group.Id)
            .ToListAsync();

        if (candidateGroupIds.Count == 0)
        {
            return null;
        }

        if (candidateGroupIds.Count == 1)
        {
            return candidateGroupIds[0];
        }

        var memberCounts = await _context.CourseGroupMembers
            .AsNoTracking()
            .Where(member => candidateGroupIds.Contains(member.CourseGroupId) && member.IsActive)
            .GroupBy(member => member.CourseGroupId)
            .Select(group => new
            {
                CourseGroupId = group.Key,
                Count = group.Count()
            })
            .ToListAsync();

        var countByGroupId = memberCounts.ToDictionary(item => item.CourseGroupId, item => item.Count);
        return candidateGroupIds
            .OrderBy(id => countByGroupId.GetValueOrDefault(id))
            .ThenBy(id => id)
            .First();
    }

    private static void ApplyEnrollment(
        CourseGroupMember member,
        string userId,
        int? studentProfileId,
        int enrollmentId)
    {
        member.UserId = userId;
        member.StudentProfileId = studentProfileId;
        member.EnrollmentId = enrollmentId;
        member.IsActive = true;
        member.IsDeleted = false;
        member.ExcludedFromEnrollmentSync = false;

        if (!member.ImportedFromStudentGroup)
        {
            member.Source = CourseGroupMemberSource.Enrollment;
        }
    }
}
