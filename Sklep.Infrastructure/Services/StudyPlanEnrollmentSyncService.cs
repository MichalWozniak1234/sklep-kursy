using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Helpers;
using Sklep.Interfaces.Services;

namespace Sklep.Infrastructure.Services;

public class StudyPlanEnrollmentSyncService : IStudyPlanEnrollmentSyncService
{
    private readonly SklepDbContext _context;
    private readonly ICourseGroupAssignmentService _courseGroupAssignmentService;

    public StudyPlanEnrollmentSyncService(
        SklepDbContext context,
        ICourseGroupAssignmentService courseGroupAssignmentService)
    {
        _context = context;
        _courseGroupAssignmentService = courseGroupAssignmentService;
    }

    public async Task SyncStudentPrimaryPlanAsync(int studentProfileId)
    {
        var assignment = await _context.StudentStudyPlans
            .AsNoTracking()
            .Include(item => item.StudyPlan)
            .Where(item =>
                item.StudentProfileId == studentProfileId &&
                item.IsPrimary &&
                item.StudyPlan != null &&
                item.StudyPlan.Type == StudyPlanType.DegreeProgram)
            .OrderByDescending(item => item.AssignedAt)
            .FirstOrDefaultAsync();

        if (assignment is null)
        {
            return;
        }

        await SyncAssignmentAsync(assignment.Id, studentProfileId, assignment.StudyPlanId);
    }

    public async Task SyncStudentStudyPlanAsync(int studentProfileId, int studyPlanId)
    {
        var assignmentId = await _context.StudentStudyPlans
            .AsNoTracking()
            .Where(item => item.StudentProfileId == studentProfileId && item.StudyPlanId == studyPlanId)
            .Select(item => (int?)item.Id)
            .FirstOrDefaultAsync();

        if (assignmentId is null)
        {
            return;
        }

        await SyncAssignmentAsync(assignmentId.Value, studentProfileId, studyPlanId);
    }

    public async Task SyncStudyPlanStudentsAsync(int studyPlanId)
    {
        var assignments = await _context.StudentStudyPlans
            .AsNoTracking()
            .Where(item => item.StudyPlanId == studyPlanId)
            .Select(item => new { item.Id, item.StudentProfileId, item.StudyPlanId })
            .ToListAsync();

        foreach (var assignment in assignments)
        {
            await SyncAssignmentAsync(assignment.Id, assignment.StudentProfileId, assignment.StudyPlanId);
        }
    }

    public async Task UnlockShopPlansForEnrollmentAsync(int enrollmentId)
    {
        var enrollment = await _context.Enrollments
            .AsNoTracking()
            .Where(item => item.Id == enrollmentId)
            .Select(item => new
            {
                item.Id,
                item.CourseId,
                item.UserId,
                item.Status
            })
            .FirstOrDefaultAsync();

        if (enrollment is null ||
            (enrollment.Status != EnrollmentStatus.Active && enrollment.Status != EnrollmentStatus.Completed))
        {
            return;
        }

        var studentProfileId = await _context.StudentProfiles
            .AsNoTracking()
            .Where(student =>
                !student.IsDeleted &&
                (student.UserId == enrollment.UserId || student.PortalCustomerUserId == enrollment.UserId))
            .Select(student => (int?)student.Id)
            .FirstOrDefaultAsync();

        if (!studentProfileId.HasValue)
        {
            return;
        }

        var planIds = await _context.StudyPlanUnlockRules
            .AsNoTracking()
            .Where(rule => rule.CourseId == enrollment.CourseId)
            .Select(rule => rule.StudyPlanId)
            .Distinct()
            .ToListAsync();

        foreach (var planId in planIds)
        {
            var exists = await _context.StudentStudyPlans
                .AnyAsync(item =>
                    item.StudentProfileId == studentProfileId.Value &&
                    item.StudyPlanId == planId);

            if (exists)
            {
                continue;
            }

            _context.StudentStudyPlans.Add(new StudentStudyPlan
            {
                StudentProfileId = studentProfileId.Value,
                StudyPlanId = planId,
                Source = StudentStudyPlanSource.Purchase,
                AssignedAt = DateTime.UtcNow,
                IsPrimary = false
            });
        }

        await _context.SaveChangesAsync();
    }

    private async Task SyncAssignmentAsync(int assignmentId, int studentProfileId, int studyPlanId)
    {
        var student = await _context.StudentProfiles
            .AsNoTracking()
            .Where(item => item.Id == studentProfileId)
            .Select(item => new
            {
                item.Id,
                item.UserId,
                item.CurrentSemesterNumber
            })
            .FirstOrDefaultAsync();

        if (student is null || string.IsNullOrWhiteSpace(student.UserId))
        {
            return;
        }

        var planType = await _context.StudyPlans
            .AsNoTracking()
            .Where(plan => plan.Id == studyPlanId)
            .Select(plan => plan.Type)
            .FirstOrDefaultAsync();

        if (planType != StudyPlanType.DegreeProgram)
        {
            return;
        }

        var semesterNumber = Math.Max(1, student.CurrentSemesterNumber);
        var planItems = await _context.StudyPlanItems
            .AsNoTracking()
            .Where(item =>
                item.StudyPlanSemester != null &&
                item.StudyPlanSemester.StudyPlanId == studyPlanId &&
                item.StudyPlanSemester.SemesterNumber == semesterNumber)
            .Select(item => new
            {
                item.SubjectId,
                item.CourseId
            })
            .ToListAsync();

        if (planItems.Count == 0)
        {
            return;
        }

        var planInfo = await _context.StudyPlans
            .AsNoTracking()
            .Where(plan => plan.Id == studyPlanId)
            .Select(plan => new { plan.StudyYearsStart, plan.FirstSemesterType })
            .FirstOrDefaultAsync();

        if (planInfo?.StudyYearsStart is null)
        {
            return;
        }

        var academicSemesterId = await ResolveAcademicSemesterIdForPlanAsync(
            planInfo.StudyYearsStart.Value,
            semesterNumber,
            planInfo.FirstSemesterType);
        var createdEnrollmentIds = new List<int>();

        foreach (var planItem in planItems)
        {
            var courseId = planItem.CourseId ?? await ResolveCourseIdForSubjectAsync(planItem.SubjectId, academicSemesterId);
            if (!courseId.HasValue)
            {
                continue;
            }

            var hasEnrollment = await _context.Enrollments
                .AnyAsync(enrollment =>
                    !enrollment.IsDeleted &&
                    enrollment.UserId == student.UserId &&
                    enrollment.CourseId == courseId.Value &&
                    (enrollment.Status == EnrollmentStatus.Active || enrollment.Status == EnrollmentStatus.Completed));

            if (hasEnrollment)
            {
                continue;
            }

            var enrollment = new Enrollment
            {
                UserId = student.UserId,
                CourseId = courseId.Value,
                Source = EnrollmentSource.StudyPlan,
                StudentStudyPlanId = assignmentId,
                Status = EnrollmentStatus.Active,
                ActivatedAt = DateTime.UtcNow
            };

            _context.Enrollments.Add(enrollment);
            await _context.SaveChangesAsync();
            createdEnrollmentIds.Add(enrollment.Id);
        }

        foreach (var enrollmentId in createdEnrollmentIds)
        {
            await _courseGroupAssignmentService.AssignEnrollmentToCourseGroupAsync(enrollmentId);
        }
    }

    private async Task<int?> ResolveAcademicSemesterIdForPlanAsync(
        int studyYearsStart,
        int programSemesterNumber,
        SemesterType firstSemesterType = SemesterType.Winter)
    {
        var target = StudyPlanSemesterCalendarMapper.Map(
            studyYearsStart,
            programSemesterNumber,
            firstSemesterType);
        return await _context.Semesters
            .AsNoTracking()
            .Where(semester =>
                !semester.IsDeleted &&
                semester.AcademicYearStart == target.AcademicYearStart &&
                semester.AcademicYearEnd == target.AcademicYearEnd &&
                semester.Type == target.Type)
            .OrderByDescending(semester => semester.StartDate)
            .Select(semester => (int?)semester.Id)
            .FirstOrDefaultAsync();
    }

    private async Task<int?> GetCurrentAcademicSemesterIdAsync()
    {
        var utcNow = DateTime.UtcNow;
        return await _context.Semesters
            .AsNoTracking()
            .Where(semester => !semester.IsDeleted && semester.StartDate <= utcNow && semester.EndDate >= utcNow)
            .OrderByDescending(semester => semester.StartDate)
            .Select(semester => (int?)semester.Id)
            .FirstOrDefaultAsync();
    }

    private async Task<int?> ResolveCourseIdForSubjectAsync(int subjectId, int? semesterId)
    {
        if (!semesterId.HasValue)
        {
            return null;
        }

        return await _context.Courses
            .AsNoTracking()
            .Where(course =>
                !course.IsDeleted &&
                course.IsActive &&
                course.SubjectId == subjectId &&
                course.SemesterId == semesterId.Value)
            .OrderByDescending(course => course.Id)
            .Select(course => (int?)course.Id)
            .FirstOrDefaultAsync();
    }
}
