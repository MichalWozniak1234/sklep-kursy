using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Infrastructure.Helpers;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Enrollments;

namespace Sklep.Infrastructure.Repositories;

public class PortalStudyPlanRepository : BaseRepository, IPortalStudyPlanRepository
{
    public PortalStudyPlanRepository(SklepDbContext context) : base(context)
    {
    }

    public async Task<IList<MyStudyPlanListItemDto>> GetMyStudyPlansAsync(string userId)
    {
        var studentProfileId = await ResolveStudentProfileIdAsync(userId);
        if (studentProfileId is null)
        {
            return Array.Empty<MyStudyPlanListItemDto>();
        }

        var assignedPlans = await Context.StudentStudyPlans
            .AsNoTracking()
            .Where(assignment => assignment.StudentProfileId == studentProfileId.Value)
            .Select(assignment => new MyStudyPlanListItemDto
            {
                Id = assignment.StudyPlanId,
                Type = (int)assignment.StudyPlan!.Type,
                Name = assignment.StudyPlan.Name,
                Code = assignment.StudyPlan.Code,
                BadgeLabel = assignment.StudyPlan.BadgeLabel,
                IsPrimary = assignment.IsPrimary,
                Source = (int)assignment.Source
            })
            .ToListAsync();

        var assignedPlanIds = assignedPlans.Select(plan => plan.Id).ToHashSet();
        var unlockedCourseIds = await GetActiveEnrollmentCourseIdsAsync(userId, studentProfileId.Value);

        if (unlockedCourseIds.Count == 0)
        {
            await ApplyStudyPlanDisplayLabelsAsync(assignedPlans);
            return assignedPlans;
        }

        var shopPlans = await Context.StudyPlanUnlockRules
            .AsNoTracking()
            .Where(rule => unlockedCourseIds.Contains(rule.CourseId))
            .Select(rule => rule.StudyPlan!)
            .Where(plan => plan.Type == StudyPlanType.ShopBundle && plan.IsActive)
            .Distinct()
            .Select(plan => new MyStudyPlanListItemDto
            {
                Id = plan.Id,
                Type = (int)plan.Type,
                Name = plan.Name,
                Code = plan.Code,
                BadgeLabel = string.IsNullOrWhiteSpace(plan.BadgeLabel) ? "po wykupie kursu" : plan.BadgeLabel,
                IsPrimary = false,
                Source = (int)StudentStudyPlanSource.Purchase
            })
            .ToListAsync();

        foreach (var shopPlan in shopPlans.Where(plan => !assignedPlanIds.Contains(plan.Id)))
        {
            assignedPlans.Add(shopPlan);
        }

        var orderedPlans = assignedPlans
            .OrderByDescending(plan => plan.IsPrimary)
            .ThenBy(plan => plan.Name)
            .ToList();

        await ApplyStudyPlanDisplayLabelsAsync(orderedPlans);
        return orderedPlans;
    }

    public async Task<int> CountMyStudyPlansAsync(string userId)
    {
        var studentProfileId = await ResolveStudentProfileIdAsync(userId);
        if (studentProfileId is null)
        {
            return 0;
        }

        var assignedCount = await Context.StudentStudyPlans
            .AsNoTracking()
            .CountAsync(assignment => assignment.StudentProfileId == studentProfileId.Value);

        var unlockedCourseIds = await GetActiveEnrollmentCourseIdsAsync(userId, studentProfileId.Value);
        if (unlockedCourseIds.Count == 0)
        {
            return assignedCount;
        }

        var assignedPlanIds = await Context.StudentStudyPlans
            .AsNoTracking()
            .Where(assignment => assignment.StudentProfileId == studentProfileId.Value)
            .Select(assignment => assignment.StudyPlanId)
            .ToListAsync();

        var assignedPlanIdSet = assignedPlanIds.ToHashSet();
        var shopPlanIds = await Context.StudyPlanUnlockRules
            .AsNoTracking()
            .Where(rule => unlockedCourseIds.Contains(rule.CourseId))
            .Select(rule => rule.StudyPlan!)
            .Where(plan => plan.Type == StudyPlanType.ShopBundle && plan.IsActive)
            .Select(plan => plan.Id)
            .Distinct()
            .ToListAsync();

        return assignedCount + shopPlanIds.Count(planId => !assignedPlanIdSet.Contains(planId));
    }

    public async Task<HashSet<int>> GetAccessibleCourseIdsForPlanAsync(
        string userId,
        int planId,
        int programSemesterNumber)
    {
        if (!await HasPlanAccessAsync(userId, planId))
        {
            return new HashSet<int>();
        }

        var planInfo = await Context.StudyPlans
            .AsNoTracking()
            .Where(plan => plan.Id == planId)
            .Select(plan => new { plan.StudyYearsStart, plan.FirstSemesterType })
            .FirstOrDefaultAsync();

        if (planInfo?.StudyYearsStart is null)
        {
            return new HashSet<int>();
        }

        var academicSemesterId = await ResolveAcademicSemesterIdAsync(
            planInfo.StudyYearsStart.Value,
            programSemesterNumber,
            planInfo.FirstSemesterType);

        var items = await Context.StudyPlanItems
            .AsNoTracking()
            .Where(item =>
                item.StudyPlanSemester != null &&
                item.StudyPlanSemester.StudyPlanId == planId &&
                item.StudyPlanSemester.SemesterNumber == programSemesterNumber)
            .Select(item => new
            {
                item.CourseId,
                item.SubjectId
            })
            .ToListAsync();

        var courseIds = new HashSet<int>();
        foreach (var item in items)
        {
            if (item.CourseId.HasValue)
            {
                courseIds.Add(item.CourseId.Value);
                continue;
            }

            if (!academicSemesterId.HasValue)
            {
                continue;
            }

            var resolvedCourseId = await ResolveCourseIdForSubjectAsync(item.SubjectId, academicSemesterId);
            if (resolvedCourseId.HasValue)
            {
                courseIds.Add(resolvedCourseId.Value);
            }
        }

        return courseIds;
    }

    public async Task<HashSet<int>> GetAllAccessibleCourseIdsForPlanAsync(string userId, int planId)
    {
        var programSemesters = await GetProgramSemestersForPlanAsync(userId, planId);
        if (programSemesters.Count == 0)
        {
            return new HashSet<int>();
        }

        var courseIds = new HashSet<int>();
        foreach (var programSemester in programSemesters)
        {
            var semesterCourseIds = await GetAccessibleCourseIdsForPlanAsync(
                userId,
                planId,
                programSemester.SemesterNumber);
            courseIds.UnionWith(semesterCourseIds);
        }

        return courseIds;
    }

    public async Task<HashSet<int>> GetAccessibleSubjectIdsForPlanAsync(string userId, int planId)
    {
        if (!await HasPlanAccessAsync(userId, planId))
        {
            return new HashSet<int>();
        }

        var subjectIds = await Context.StudyPlanItems
            .AsNoTracking()
            .Where(item =>
                !item.IsDeleted &&
                item.StudyPlanSemester != null &&
                !item.StudyPlanSemester.IsDeleted &&
                item.StudyPlanSemester.StudyPlanId == planId &&
                item.SubjectId > 0)
            .Select(item => item.SubjectId)
            .Distinct()
            .ToListAsync();

        return subjectIds.ToHashSet();
    }

    public async Task<IList<MyProgramSemesterListItemDto>> GetProgramSemestersForPlanAsync(string userId, int planId)
    {
        if (!await HasPlanAccessAsync(userId, planId))
        {
            return Array.Empty<MyProgramSemesterListItemDto>();
        }

        var plan = await Context.StudyPlans
            .AsNoTracking()
            .Where(item => item.Id == planId)
            .Select(item => new
            {
                item.StudyYearsStart,
                item.FirstSemesterType,
                Semesters = item.Semesters
                    .OrderBy(semester => semester.SemesterNumber)
                    .Select(semester => new
                    {
                        semester.SemesterNumber,
                        semester.Name
                    })
                    .ToList()
            })
            .FirstOrDefaultAsync();

        if (plan is null || plan.StudyYearsStart is null)
        {
            return Array.Empty<MyProgramSemesterListItemDto>();
        }

        var result = new List<MyProgramSemesterListItemDto>();
        foreach (var semester in plan.Semesters)
        {
            var calendarTarget = StudyPlanSemesterCalendarMapper.Map(
                plan.StudyYearsStart.Value,
                semester.SemesterNumber,
                plan.FirstSemesterType);
            var academicSemesterId = await ResolveAcademicSemesterIdAsync(
                plan.StudyYearsStart.Value,
                semester.SemesterNumber,
                plan.FirstSemesterType);
            string? academicSemesterLabel = null;
            if (academicSemesterId.HasValue)
            {
                academicSemesterLabel = await Context.Semesters
                    .AsNoTracking()
                    .Where(item => item.Id == academicSemesterId.Value)
                    .Select(item => item.Name)
                    .FirstOrDefaultAsync();
            }

            result.Add(new MyProgramSemesterListItemDto
            {
                SemesterNumber = semester.SemesterNumber,
                Label = string.IsNullOrWhiteSpace(semester.Name)
                    ? $"Semestr {semester.SemesterNumber}"
                    : semester.Name!,
                AcademicSemesterId = academicSemesterId,
                AcademicSemesterLabel = academicSemesterLabel,
                AcademicYearStart = calendarTarget.AcademicYearStart,
                AcademicYearEnd = calendarTarget.AcademicYearEnd,
                AcademicSemesterType = (int)calendarTarget.Type
            });
        }

        return result.OrderByDescending(item => item.SemesterNumber).ToList();
    }

    public async Task<int?> GetDefaultProgramSemesterNumberAsync(string userId)
    {
        var studentProfile = await GetStudentProfileAsync(userId);
        if (studentProfile is null || studentProfile.CurrentSemesterNumber <= 0)
        {
            return null;
        }

        return studentProfile.CurrentSemesterNumber;
    }

    public async Task<(string FieldOfStudy, string Specializations)> GetMyStudyPlanCardContextAsync(string userId, int planId)
    {
        if (!await HasPlanAccessAsync(userId, planId))
        {
            return (string.Empty, string.Empty);
        }

        var context = await Context.StudyPlans
            .AsNoTracking()
            .Where(plan => plan.Id == planId)
            .Select(plan => new
            {
                FieldOfStudy = plan.FieldOfStudy != null ? plan.FieldOfStudy.Name : string.Empty,
                Specializations = string.Join(
                    ", ",
                    plan.StudyPlanSpecializations
                        .Where(link => link.Specialization != null)
                        .Select(link => link.Specialization!.Name))
            })
            .FirstOrDefaultAsync();

        return context is null
            ? (string.Empty, string.Empty)
            : (context.FieldOfStudy, context.Specializations);
    }

    public async Task<MyStudyPlanDetailDto?> GetMyStudyPlanDetailAsync(string userId, int planId)
    {
        if (!await HasPlanAccessAsync(userId, planId))
        {
            return null;
        }

        var studentProfile = await GetStudentProfileAsync(userId);
        var detail = await Context.StudyPlans
            .AsNoTracking()
            .Where(plan => plan.Id == planId)
            .Select(plan => new MyStudyPlanDetailDto
            {
                Id = plan.Id,
                Type = (int)plan.Type,
                Name = plan.Name,
                Code = plan.Code,
                BadgeLabel = plan.BadgeLabel,
                UniversityName = plan.University != null ? plan.University.Name : string.Empty,
                SemesterCount = plan.SemesterCount,
                FieldOfStudy = plan.FieldOfStudy != null ? plan.FieldOfStudy.Name : string.Empty,
                StudyForm = plan.DeliveryMode != null ? plan.DeliveryMode.Name : string.Empty,
                StudyType = plan.StudyType != null ? plan.StudyType.Name : string.Empty,
                Language = plan.StudyLanguage != null ? plan.StudyLanguage.Name : string.Empty,
                StudyYearsStart = plan.StudyYearsStart,
                StudyYearsEnd = plan.StudyYearsEnd,
                FacultyName = plan.Faculty != null ? plan.Faculty.Name : string.Empty,
                Specializations = string.Join(
                    "\n",
                    plan.StudyPlanSpecializations
                        .Where(link => link.Specialization != null)
                        .Select(link => link.Specialization!.Name)),
                AdvisorFullName = plan.AdvisorWorker == null
                    ? string.Empty
                    : $"{plan.AdvisorWorker.FirstName} {plan.AdvisorWorker.LastName}".Trim(),
                Semesters = plan.Semesters
                    .OrderBy(semester => semester.SemesterNumber)
                    .Select(semester => new MyStudyPlanSemesterSummaryDto
                    {
                        SemesterNumber = semester.SemesterNumber,
                        Label = string.IsNullOrWhiteSpace(semester.Name)
                            ? $"Semestr {semester.SemesterNumber}"
                            : semester.Name!,
                        ItemsCount = semester.Items.Count
                    })
                    .ToList()
            })
            .FirstOrDefaultAsync();

        if (detail is null)
        {
            return null;
        }

        detail.CurrentStudentYear = studentProfile?.CurrentSemesterNumber;
        return detail;
    }

    public async Task<MyStudyPlanSemesterDetailDto?> GetMyStudyPlanSemesterAsync(
        string userId,
        int planId,
        int semesterNumber)
    {
        if (!await HasPlanAccessAsync(userId, planId))
        {
            return null;
        }

        var studentProfileId = await ResolveStudentProfileIdAsync(userId);
        var enrollmentCourseIds = studentProfileId.HasValue
            ? await GetActiveEnrollmentCourseIdsAsync(userId, studentProfileId.Value)
            : new HashSet<int>();

        var semesterEntity = await Context.StudyPlanSemesters
            .AsNoTracking()
            .Where(item => item.StudyPlanId == planId && item.SemesterNumber == semesterNumber)
            .Select(item => new
            {
                item.SemesterNumber,
                item.Name,
                Items = item.Items
                    .OrderBy(planItem => planItem.SortOrder)
                    .Select(planItem => new
                    {
                        planItem.Id,
                        planItem.SubjectId,
                        SubjectCode = planItem.Subject != null ? planItem.Subject.Code : string.Empty,
                        SubjectTitle = planItem.Subject != null ? planItem.Subject.Title : string.Empty,
                        planItem.CourseId,
                        planItem.Language,
                        Ects = planItem.EctsOverride ?? (planItem.Subject != null ? planItem.Subject.Ects : null),
                        Hours = planItem.Hours
                            .Select(hour => new MyStudyPlanItemHourDto
                            {
                                FormName = hour.CourseDeliveryForm != null
                                    ? hour.CourseDeliveryForm.Name
                                    : string.Empty,
                                Hours = hour.Hours
                            })
                            .ToList()
                    })
                    .ToList()
            })
            .FirstOrDefaultAsync();

        if (semesterEntity is null)
        {
            return null;
        }

        var currentSemesterId = await GetCurrentAcademicSemesterIdAsync();
        var items = new List<MyStudyPlanItemDto>();

        foreach (var rawItem in semesterEntity.Items)
        {
            var resolvedCourseId = rawItem.CourseId ?? await ResolveCourseIdForSubjectAsync(rawItem.SubjectId, currentSemesterId);
            items.Add(new MyStudyPlanItemDto
            {
                Id = rawItem.Id,
                SubjectId = rawItem.SubjectId,
                Title = rawItem.SubjectTitle,
                Code = rawItem.SubjectCode,
                Ects = rawItem.Ects,
                Language = rawItem.Language,
                CourseId = resolvedCourseId,
                EnrollmentStatus = ResolveEnrollmentStatus(resolvedCourseId, enrollmentCourseIds),
                HoursBreakdown = rawItem.Hours
            });
        }

        return new MyStudyPlanSemesterDetailDto
        {
            PlanId = planId,
            SemesterNumber = semesterEntity.SemesterNumber,
            Label = string.IsNullOrWhiteSpace(semesterEntity.Name)
                ? $"Semestr {semesterEntity.SemesterNumber}"
                : semesterEntity.Name!,
            Items = items
        };
    }

    private async Task<bool> HasPlanAccessAsync(string userId, int planId)
    {
        var studentProfileId = await ResolveStudentProfileIdAsync(userId);
        if (studentProfileId is null)
        {
            return false;
        }

        var isAssigned = await Context.StudentStudyPlans
            .AsNoTracking()
            .AnyAsync(assignment =>
                assignment.StudentProfileId == studentProfileId.Value &&
                assignment.StudyPlanId == planId);

        if (isAssigned)
        {
            return true;
        }

        var enrollmentCourseIds = await GetActiveEnrollmentCourseIdsAsync(userId, studentProfileId.Value);
        return await Context.StudyPlanUnlockRules
            .AsNoTracking()
            .AnyAsync(rule =>
                rule.StudyPlanId == planId &&
                enrollmentCourseIds.Contains(rule.CourseId));
    }

    private async Task<int?> ResolveStudentProfileIdAsync(string userId)
    {
        return await Context.StudentProfiles
            .AsNoTracking()
            .Where(student =>
                !student.IsDeleted &&
                (student.UserId == userId || student.PortalCustomerUserId == userId))
            .Select(student => (int?)student.Id)
            .FirstOrDefaultAsync();
    }

    private async Task<StudentProfileProjection?> GetStudentProfileAsync(string userId)
    {
        return await Context.StudentProfiles
            .AsNoTracking()
            .Where(student =>
                !student.IsDeleted &&
                (student.UserId == userId || student.PortalCustomerUserId == userId))
            .Select(student => new StudentProfileProjection
            {
                Id = student.Id,
                CurrentSemesterNumber = student.CurrentSemesterNumber
            })
            .FirstOrDefaultAsync();
    }

    private async Task<HashSet<int>> GetActiveEnrollmentCourseIdsAsync(string userId, int studentProfileId)
    {
        var studentUserId = await Context.StudentProfiles
            .AsNoTracking()
            .Where(student => student.Id == studentProfileId)
            .Select(student => student.UserId)
            .FirstOrDefaultAsync();

        var userIds = new HashSet<string>(StringComparer.Ordinal);
        if (!string.IsNullOrWhiteSpace(userId))
        {
            userIds.Add(userId);
        }

        if (!string.IsNullOrWhiteSpace(studentUserId))
        {
            userIds.Add(studentUserId);
        }

        var courseIds = await Context.Enrollments
            .AsNoTracking()
            .Where(enrollment =>
                !enrollment.IsDeleted &&
                userIds.Contains(enrollment.UserId) &&
                (enrollment.Status == EnrollmentStatus.Active || enrollment.Status == EnrollmentStatus.Completed))
            .Select(enrollment => enrollment.CourseId)
            .ToListAsync();

        return courseIds.ToHashSet();
    }

    private async Task<int?> ResolveAcademicSemesterIdAsync(
        int studyYearsStart,
        int programSemesterNumber,
        SemesterType firstSemesterType = SemesterType.Winter)
    {
        var target = StudyPlanSemesterCalendarMapper.Map(
            studyYearsStart,
            programSemesterNumber,
            firstSemesterType);
        return await Context.Semesters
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
        return await Context.Semesters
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

        return await Context.Courses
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

    private static string ResolveEnrollmentStatus(int? courseId, HashSet<int> enrollmentCourseIds)
    {
        if (!courseId.HasValue)
        {
            return "Unavailable";
        }

        return enrollmentCourseIds.Contains(courseId.Value) ? "Active" : "NotEnrolled";
    }

    private async Task ApplyStudyPlanDisplayLabelsAsync(IList<MyStudyPlanListItemDto> plans)
    {
        if (plans.Count == 0)
        {
            return;
        }

        var planIds = plans.Select(plan => plan.Id).ToList();
        var labelSources = await Context.StudyPlans
            .AsNoTracking()
            .Where(plan => planIds.Contains(plan.Id))
            .Select(plan => new
            {
                plan.Id,
                plan.Name,
                FieldOfStudy = plan.FieldOfStudy != null ? plan.FieldOfStudy.Name : string.Empty,
                StudyForm = plan.DeliveryMode != null ? plan.DeliveryMode.Name : string.Empty,
                StudyType = plan.StudyType != null ? plan.StudyType.Name : string.Empty,
                Specializations = plan.StudyPlanSpecializations
                    .Where(link => link.Specialization != null)
                    .Select(link => link.Specialization!.Name)
                    .ToList()
            })
            .ToListAsync();

        var labelsById = labelSources.ToDictionary(
            source => source.Id,
            source => BuildStudyPlanDisplayLabel(
                source.Name,
                source.FieldOfStudy,
                source.StudyForm,
                source.StudyType,
                source.Specializations));

        foreach (var plan in plans)
        {
            plan.DisplayLabel = labelsById.TryGetValue(plan.Id, out var label)
                ? label
                : plan.Name;
        }
    }

    private static string BuildStudyPlanDisplayLabel(
        string name,
        string fieldOfStudy,
        string studyForm,
        string studyType,
        IList<string> specializations)
    {
        var parts = new List<string>();
        if (!string.IsNullOrWhiteSpace(fieldOfStudy))
        {
            parts.Add(fieldOfStudy.Trim());
        }

        if (!string.IsNullOrWhiteSpace(studyForm))
        {
            parts.Add(studyForm.Trim());
        }

        if (!string.IsNullOrWhiteSpace(studyType))
        {
            parts.Add(studyType.Trim());
        }

        if (specializations.Count > 0)
        {
            parts.Add(string.Join(", ", specializations.Where(value => !string.IsNullOrWhiteSpace(value)).Select(value => value.Trim())));
        }

        return parts.Count > 0 ? string.Join(" / ", parts) : name;
    }

    private sealed class StudentProfileProjection
    {
        public int Id { get; init; }
        public int CurrentSemesterNumber { get; init; }
    }
}
