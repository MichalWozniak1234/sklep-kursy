using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models;
using Sklep.Models.DTO.Enrollments;
using Sklep.Models.DTO.LecturerCourses;
using Sklep.Models.Syllabus;

namespace Sklep.Infrastructure.Repositories;

public class PortalLecturerCourseRepository : BaseRepository, IPortalLecturerCourseRepository
{
    private static readonly CourseStatus[] ExcludedCourseStatuses =
    [
        CourseStatus.Draft,
        CourseStatus.Cancelled,
        CourseStatus.Archived
    ];

    public PortalLecturerCourseRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<MyLecturerCourseListItemDto>> GetMyCoursesForLecturerUserAsync(
        string userId,
        int? semesterId = null)
    {
        var lecturerId = await GetLecturerIdByUserIdAsync(userId);
        if (lecturerId is null)
        {
            return Array.Empty<MyLecturerCourseListItemDto>();
        }

        var courses = await BuildLecturerCoursesQuery(lecturerId.Value, semesterId)
            .OrderByDescending(course => course.StartDate)
            .Select(course => new
            {
                course.Id,
                course.Code,
                course.TotalDurationMinutes,
                course.ImageUrl,
                course.MainLecturerId,
                course.SemesterId,
                Title = course.Subject == null ? string.Empty : course.Subject.Title,
                CategoryName = course.Subject == null || course.Subject.Category == null
                    ? string.Empty
                    : course.Subject.Category.Name,
                SemesterName = course.Semester == null ? string.Empty : course.Semester.Name
            })
            .ToListAsync();

        if (courses.Count == 0)
        {
            return Array.Empty<MyLecturerCourseListItemDto>();
        }

        var courseIds = courses.Select(course => course.Id).ToList();
        var enrollmentCounts = await Context.Enrollments
            .AsNoTracking()
            .Where(enrollment =>
                !enrollment.IsDeleted &&
                courseIds.Contains(enrollment.CourseId) &&
                (enrollment.Status == EnrollmentStatus.Active ||
                 enrollment.Status == EnrollmentStatus.Completed))
            .GroupBy(enrollment => enrollment.CourseId)
            .Select(group => new { CourseId = group.Key, Count = group.Count() })
            .ToDictionaryAsync(item => item.CourseId, item => item.Count);

        return courses
            .Select(course => new MyLecturerCourseListItemDto
            {
                CourseId = course.Id,
                Title = course.Title,
                Code = course.Code,
                CategoryName = course.CategoryName,
                ImageUrl = course.ImageUrl,
                DurationMinutes = course.TotalDurationMinutes,
                SemesterId = course.SemesterId,
                SemesterName = course.SemesterName,
                EnrolledStudentsCount = enrollmentCounts.TryGetValue(course.Id, out var count) ? count : 0,
                TeachingRoleLabel = course.MainLecturerId == lecturerId
                    ? "Prowadzący główny"
                    : "Prowadzący formy"
            })
            .ToList();
    }

    public async Task<int> CountMyActiveCoursesForLecturerUserAsync(string userId)
    {
        var lecturerId = await GetLecturerIdByUserIdAsync(userId);
        if (lecturerId is null)
        {
            return 0;
        }

        var context = await GetCoursesContextForLecturerUserAsync(userId);
        return await BuildLecturerCoursesQuery(lecturerId.Value, context.DefaultSemesterId)
            .CountAsync();
    }

    public async Task<LecturerCoursesContextDto> GetCoursesContextForLecturerUserAsync(string userId)
    {
        var lecturerId = await GetLecturerIdByUserIdAsync(userId);
        if (lecturerId is null)
        {
            return new LecturerCoursesContextDto();
        }

        var semesterIds = await Context.Courses
            .AsNoTracking()
            .Where(course =>
                !course.IsDeleted &&
                !ExcludedCourseStatuses.Contains(course.Status) &&
                course.SemesterId > 0 &&
                (course.MainLecturerId == lecturerId ||
                 course.Deliveries.Any(delivery =>
                     !delivery.IsDeleted &&
                     delivery.Lecturers.Any(lecturer =>
                         !lecturer.IsDeleted &&
                         lecturer.LecturerId == lecturerId))))
            .Select(course => course.SemesterId)
            .Distinct()
            .ToListAsync();

        if (semesterIds.Count == 0)
        {
            return new LecturerCoursesContextDto();
        }

        var utcNow = DateTime.UtcNow;
        var academicSemesters = await Context.Semesters
            .AsNoTracking()
            .Where(semester => !semester.IsDeleted && semesterIds.Contains(semester.Id))
            .OrderByDescending(semester => semester.StartDate)
            .Select(semester => new MyAcademicSemesterListItemDto
            {
                Id = semester.Id,
                Name = semester.Name,
                Type = (int)semester.Type,
                AcademicYearStart = semester.AcademicYearStart,
                AcademicYearEnd = semester.AcademicYearEnd,
                IsCurrent = semester.StartDate <= utcNow && semester.EndDate >= utcNow,
                StartDate = semester.StartDate,
                EndDate = semester.EndDate
            })
            .ToListAsync();

        return new LecturerCoursesContextDto
        {
            AcademicSemesters = academicSemesters,
            DefaultSemesterId = AcademicSemesterDefaults.ResolveDefaultId(academicSemesters)
        };
    }

    public async Task<MyLecturerCourseDetailDto?> GetMyCourseDetailForLecturerUserAsync(
        string userId,
        int courseId)
    {
        var lecturerId = await GetLecturerIdByUserIdAsync(userId);
        if (lecturerId is null)
        {
            return null;
        }

        var course = await Context.Courses
            .AsNoTracking()
            .Where(item =>
                !item.IsDeleted &&
                item.Id == courseId &&
                !ExcludedCourseStatuses.Contains(item.Status) &&
                (item.MainLecturerId == lecturerId ||
                 item.Deliveries.Any(delivery =>
                     !delivery.IsDeleted &&
                     delivery.Lecturers.Any(lecturer =>
                         !lecturer.IsDeleted &&
                         lecturer.LecturerId == lecturerId))))
            .Select(item => new
            {
                item.Id,
                item.Code,
                item.TotalDurationMinutes,
                item.MainLecturerId,
                item.IsCertified,
                item.IsTranscriptAvailable,
                SubjectTitle = item.Subject == null ? string.Empty : item.Subject.Title,
                SubjectDescription = item.Subject == null ? string.Empty : item.Subject.Description,
                CategoryName = item.Subject == null || item.Subject.Category == null
                    ? string.Empty
                    : item.Subject.Category.Name,
                SemesterName = item.Semester == null ? string.Empty : item.Semester.Name,
                EnrolledStudentsCount = item.Enrollments.Count(enrollment =>
                    !enrollment.IsDeleted &&
                    (enrollment.Status == EnrollmentStatus.Active ||
                     enrollment.Status == EnrollmentStatus.Completed)),
                Deliveries = item.Deliveries
                    .Where(delivery => !delivery.IsDeleted)
                    .OrderBy(delivery => delivery.SortOrder)
                    .Select(delivery => new
                    {
                        delivery.Id,
                        delivery.DurationMinutes,
                        delivery.SortOrder,
                        FormName = delivery.CourseDeliveryForm == null
                            ? string.Empty
                            : delivery.CourseDeliveryForm.Name,
                        IsAssignedToCurrentLecturer = delivery.Lecturers.Any(lecturer =>
                            !lecturer.IsDeleted &&
                            lecturer.LecturerId == lecturerId),
                        Lecturers = delivery.Lecturers
                            .Where(lecturer => !lecturer.IsDeleted)
                            .OrderBy(lecturer => lecturer.SortOrder)
                            .Select(lecturer => new
                            {
                                lecturer.LecturerId,
                                LecturerFullName = lecturer.Lecturer == null
                                    ? string.Empty
                                    : $"{lecturer.Lecturer.FirstName} {lecturer.Lecturer.LastName}".Trim()
                            })
                            .ToList()
                    })
                    .ToList()
            })
            .FirstOrDefaultAsync();

        if (course is null)
        {
            return null;
        }

        var hasSyllabus = await CourseHasVisibleSyllabusAsync(course.Id);

        return new MyLecturerCourseDetailDto
        {
            CourseId = course.Id,
            Title = course.SubjectTitle,
            Code = course.Code,
            SubjectTitle = course.SubjectTitle,
            SemesterName = course.SemesterName,
            CategoryName = course.CategoryName,
            Description = course.SubjectDescription,
            DurationMinutes = course.TotalDurationMinutes,
            EnrolledStudentsCount = course.EnrolledStudentsCount,
            IsCertified = course.IsCertified,
            IsTranscriptAvailable = course.IsTranscriptAvailable,
            HasSyllabus = hasSyllabus,
            TeachingRoleLabel = course.MainLecturerId == lecturerId
                ? "Prowadzący główny"
                : "Prowadzący formy",
            IsMainLecturer = course.MainLecturerId == lecturerId,
            Deliveries = course.Deliveries
                .Select(delivery => new MyLecturerCourseDeliveryDto
                {
                    Id = delivery.Id,
                    FormName = delivery.FormName,
                    DurationMinutes = delivery.DurationMinutes,
                    SortOrder = delivery.SortOrder,
                    IsAssignedToCurrentLecturer = delivery.IsAssignedToCurrentLecturer,
                    Lecturers = delivery.Lecturers
                        .Select(lecturer => new MyLecturerCourseDeliveryLecturerDto
                        {
                            LecturerId = lecturer.LecturerId,
                            LecturerFullName = lecturer.LecturerFullName
                        })
                        .ToList()
                })
                .ToList()
        };
    }

    private async Task<int?> GetLecturerIdByUserIdAsync(string userId)
    {
        return await Context.Workers
            .AsNoTracking()
            .Where(worker =>
                !worker.IsDeleted &&
                worker.UserId == userId &&
                worker.LecturerProfile != null &&
                !worker.LecturerProfile.IsDeleted)
            .Select(worker => (int?)worker.LecturerProfile!.Id)
            .FirstOrDefaultAsync();
    }

    private IQueryable<Course> BuildLecturerCoursesQuery(int lecturerId, int? semesterId)
    {
        var query = Context.Courses
            .AsNoTracking()
            .Where(course =>
                !course.IsDeleted &&
                !ExcludedCourseStatuses.Contains(course.Status) &&
                (course.MainLecturerId == lecturerId ||
                 course.Deliveries.Any(delivery =>
                     !delivery.IsDeleted &&
                     delivery.Lecturers.Any(lecturer =>
                         !lecturer.IsDeleted &&
                         lecturer.LecturerId == lecturerId))));

        if (semesterId.HasValue)
        {
            query = query.Where(course => course.SemesterId == semesterId.Value);
        }

        return query;
    }

    private async Task<bool> CourseHasVisibleSyllabusAsync(int courseId)
    {
        var sections = await Context.CourseSyllabusSections
            .AsNoTracking()
            .Where(section =>
                section.CourseSyllabus != null &&
                section.CourseSyllabus.CourseId == courseId &&
                section.SectionDefinition != null &&
                section.SectionDefinition.IsEnabled)
            .Select(section => new
            {
                Kind = section.SectionDefinition!.Kind,
                section.ContentJson
            })
            .ToListAsync();

        return sections.Any(section =>
            SyllabusContentRules.HasMeaningfulContent(section.Kind, section.ContentJson));
    }
}
