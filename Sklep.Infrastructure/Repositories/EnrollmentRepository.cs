using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Enrollments;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Enrollments;
using Sklep.Models.Syllabus;

namespace Sklep.Infrastructure.Repositories;

public class EnrollmentRepository : BaseRepository, IEnrollmentRepository
{
    private readonly ICourseGroupAssignmentService _courseGroupAssignmentService;

    public EnrollmentRepository(
        SklepDbContext context,
        ICourseGroupAssignmentService courseGroupAssignmentService) : base(context)
    {
        _courseGroupAssignmentService = courseGroupAssignmentService;
    }

    public async Task<PagedResult<EnrollmentListItemDto>> GetEnrollmentListAsync(EnrollmentListQuery query)
    {
        query.Normalize();

        try
        {
            var filtered = ApplyEnrollmentListFilters(Context.Enrollments.AsNoTracking(), query);
            var totalCount = await filtered.CountAsync();
            var pageRows = await ApplyEnrollmentListSort(filtered, query)
                .Skip(query.Skip)
                .Take(query.PageSize)
                .Select(enrollment => new EnrollmentProjection
                {
                    Id = enrollment.Id,
                    BuyerProfileId = enrollment.User != null && enrollment.User.BuyerProfile != null
                        ? enrollment.User.BuyerProfile.Id
                        : 0,
                    BuyerFirstName = enrollment.User != null && enrollment.User.StudentProfile != null
                        ? enrollment.User.StudentProfile.FirstName
                        : enrollment.User != null && enrollment.User.BuyerProfile != null
                            ? enrollment.User.BuyerProfile.FirstName
                            : string.Empty,
                    BuyerMiddleName = enrollment.User != null && enrollment.User.StudentProfile != null
                        ? enrollment.User.StudentProfile.MiddleName
                        : enrollment.User != null && enrollment.User.BuyerProfile != null
                            ? enrollment.User.BuyerProfile.MiddleName
                            : string.Empty,
                    BuyerLastName = enrollment.User != null && enrollment.User.StudentProfile != null
                        ? enrollment.User.StudentProfile.LastName
                        : enrollment.User != null && enrollment.User.BuyerProfile != null
                            ? enrollment.User.BuyerProfile.LastName
                            : string.Empty,
                    BuyerEmail = enrollment.User != null ? enrollment.User.Email ?? string.Empty : string.Empty,
                    SubjectId = enrollment.Course != null ? enrollment.Course.SubjectId : 0,
                    SubjectCode = enrollment.Course != null && enrollment.Course.Subject != null
                        ? enrollment.Course.Subject.Code
                        : string.Empty,
                    SubjectTitle = enrollment.Course != null && enrollment.Course.Subject != null
                        ? enrollment.Course.Subject.Title
                        : string.Empty,
                    SemesterName = enrollment.Course != null && enrollment.Course.Semester != null
                        ? enrollment.Course.Semester.Name
                        : string.Empty,
                    OrderNumber = enrollment.OrderItem != null && enrollment.OrderItem.Order != null
                        ? enrollment.OrderItem.Order.OrderNumber
                        : string.Empty,
                    Status = enrollment.Status
                })
                .ToListAsync();

            var items = pageRows.Select(MapEnrollmentListItemDto).ToList();
            return PagedResult<EnrollmentListItemDto>.Create(items, query.Page, query.PageSize, totalCount);
        }
        catch (Exception exception) when (IsSqlTimeout(exception))
        {
            throw new InvalidOperationException(
                "Wyszukiwanie zapisów trwa zbyt długo. Wpisz co najmniej 3 znaki nazwiska, numeru albumu, e-maila albo numeru zamówienia (ORD-...).",
                exception);
        }
    }

    /// <summary>
    /// Filtry składane jako podzapytania (EXISTS / IN SELECT), bez zaciągania tysięcy ID do pamięci
    /// i bez LIKE na JOIN-ach przez całą tabelę Enrollments — to wcześniej kończyło się timeoutem 30 s
    /// i zatykało pulę połączeń SQL, więc inne zakładki też czekały.
    /// </summary>
    private IQueryable<Enrollment> ApplyEnrollmentListFilters(
        IQueryable<Enrollment> enrollments,
        EnrollmentListQuery query)
    {
        if (query.Status is int status)
        {
            enrollments = enrollments.Where(enrollment => enrollment.Status == (EnrollmentStatus)status);
        }

        if (query.SubjectId.HasValue || !string.IsNullOrWhiteSpace(query.SemesterName))
        {
            var courses = Context.Courses.AsNoTracking();

            if (query.SubjectId is int selectedSubjectId)
            {
                courses = courses.Where(course => course.SubjectId == selectedSubjectId);
            }

            if (!string.IsNullOrWhiteSpace(query.SemesterName))
            {
                var semesterName = query.SemesterName.Trim();
                courses = courses.Where(course => course.Semester != null && course.Semester.Name == semesterName);
            }

            var courseIds = courses.Select(course => course.Id);
            enrollments = enrollments.Where(enrollment => courseIds.Contains(enrollment.CourseId));
        }

        if (query.BuyerProfileId is int buyerProfileId)
        {
            var buyerUserIds = Context.BuyerProfiles
                .AsNoTracking()
                .Where(profile => profile.Id == buyerProfileId)
                .Select(profile => profile.UserId);

            enrollments = enrollments.Where(enrollment => buyerUserIds.Contains(enrollment.UserId));
        }

        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length < 3)
        {
            return enrollments;
        }

        if (LooksLikeOrderNumber(search))
        {
            var orderIds = Context.Orders
                .AsNoTracking()
                .Where(order => order.OrderNumber.Contains(search))
                .Select(order => order.Id);

            var orderItemIds = Context.OrderItems
                .AsNoTracking()
                .Where(item => orderIds.Contains(item.OrderId))
                .Select(item => item.Id);

            return enrollments.Where(enrollment =>
                enrollment.OrderItemId.HasValue && orderItemIds.Contains(enrollment.OrderItemId.Value));
        }

        var matchedUserIds = MatchingPersonUserIds(search);
        var matchedCourseIds = Context.Courses
            .AsNoTracking()
            .Where(course =>
                course.Subject != null &&
                (course.Subject.Code.StartsWith(search) || course.Subject.Title.Contains(search)))
            .Select(course => course.Id);

        return enrollments.Where(enrollment =>
            matchedUserIds.Contains(enrollment.UserId) ||
            matchedCourseIds.Contains(enrollment.CourseId));
    }

    private IQueryable<string> MatchingPersonUserIds(string search)
    {
        var tokens = search.Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        var normalizedLogin = search.ToUpperInvariant();

        IQueryable<string> studentUserIds;
        if (tokens.Length >= 2)
        {
            var firstToken = tokens[0];
            var lastToken = tokens[^1];
            studentUserIds = Context.StudentProfiles
                .AsNoTracking()
                .Where(profile =>
                    (profile.FirstName.StartsWith(firstToken) && profile.LastName.StartsWith(lastToken)) ||
                    (profile.FirstName.StartsWith(lastToken) && profile.LastName.StartsWith(firstToken)) ||
                    profile.StudentNumber.Contains(search) ||
                    profile.ContactEmail.Contains(search))
                .Select(profile => profile.UserId);
        }
        else
        {
            studentUserIds = Context.StudentProfiles
                .AsNoTracking()
                .Where(profile =>
                    profile.LastName.StartsWith(search) ||
                    profile.FirstName.StartsWith(search) ||
                    profile.StudentNumber.Contains(search) ||
                    profile.ContactEmail.Contains(search))
                .Select(profile => profile.UserId);
        }

        var buyerUserIds = Context.BuyerProfiles
            .AsNoTracking()
            .Where(profile =>
                profile.LastName.StartsWith(search) ||
                profile.FirstName.StartsWith(search) ||
                profile.ContactEmail.Contains(search))
            .Select(profile => profile.UserId);

        var loginUserIds = Context.Users
            .AsNoTracking()
            .Where(user =>
                (user.NormalizedUserName != null && user.NormalizedUserName.StartsWith(normalizedLogin)) ||
                (user.NormalizedEmail != null && user.NormalizedEmail.StartsWith(normalizedLogin)))
            .Select(user => user.Id);

        return studentUserIds.Union(buyerUserIds).Union(loginUserIds);
    }

    private static bool LooksLikeOrderNumber(string search) =>
        search.StartsWith("ORD", StringComparison.OrdinalIgnoreCase) ||
        search.StartsWith("ZAM", StringComparison.OrdinalIgnoreCase);

    private static bool IsSqlTimeout(Exception exception)
    {
        for (var current = exception; current is not null; current = current.InnerException)
        {
            if (current is TimeoutException)
            {
                return true;
            }

            if (current.GetType().Name == "SqlException" &&
                current.Message.Contains("Timeout", StringComparison.OrdinalIgnoreCase))
            {
                return true;
            }
        }

        return false;
    }

    private static IQueryable<Enrollment> ApplyEnrollmentListSort(
        IQueryable<Enrollment> enrollments,
        EnrollmentListQuery query)
    {
        var descending = !string.Equals(query.SortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        return query.SortKey.ToLowerInvariant() switch
        {
            "buyerfullname" => descending
                ? enrollments
                    .OrderByDescending(enrollment => enrollment.User != null && enrollment.User.StudentProfile != null
                        ? enrollment.User.StudentProfile.LastName
                        : enrollment.User != null && enrollment.User.BuyerProfile != null
                            ? enrollment.User.BuyerProfile.LastName
                            : string.Empty)
                    .ThenByDescending(enrollment => enrollment.User != null && enrollment.User.StudentProfile != null
                        ? enrollment.User.StudentProfile.FirstName
                        : enrollment.User != null && enrollment.User.BuyerProfile != null
                            ? enrollment.User.BuyerProfile.FirstName
                            : string.Empty)
                : enrollments
                    .OrderBy(enrollment => enrollment.User != null && enrollment.User.StudentProfile != null
                        ? enrollment.User.StudentProfile.LastName
                        : enrollment.User != null && enrollment.User.BuyerProfile != null
                            ? enrollment.User.BuyerProfile.LastName
                            : string.Empty)
                    .ThenBy(enrollment => enrollment.User != null && enrollment.User.StudentProfile != null
                        ? enrollment.User.StudentProfile.FirstName
                        : enrollment.User != null && enrollment.User.BuyerProfile != null
                            ? enrollment.User.BuyerProfile.FirstName
                            : string.Empty),
            "subjectcode" => descending
                ? enrollments.OrderByDescending(enrollment =>
                    enrollment.Course != null && enrollment.Course.Subject != null
                        ? enrollment.Course.Subject.Code
                        : string.Empty)
                : enrollments.OrderBy(enrollment =>
                    enrollment.Course != null && enrollment.Course.Subject != null
                        ? enrollment.Course.Subject.Code
                        : string.Empty),
            "subjecttitle" => descending
                ? enrollments.OrderByDescending(enrollment =>
                    enrollment.Course != null && enrollment.Course.Subject != null
                        ? enrollment.Course.Subject.Title
                        : string.Empty)
                : enrollments.OrderBy(enrollment =>
                    enrollment.Course != null && enrollment.Course.Subject != null
                        ? enrollment.Course.Subject.Title
                        : string.Empty),
            "semestername" => descending
                ? enrollments.OrderByDescending(enrollment =>
                    enrollment.Course != null && enrollment.Course.Semester != null
                        ? enrollment.Course.Semester.Name
                        : string.Empty)
                : enrollments.OrderBy(enrollment =>
                    enrollment.Course != null && enrollment.Course.Semester != null
                        ? enrollment.Course.Semester.Name
                        : string.Empty),
            "statuslabel" => descending
                ? enrollments.OrderByDescending(enrollment => enrollment.Status)
                : enrollments.OrderBy(enrollment => enrollment.Status),
            _ => descending
                ? enrollments.OrderByDescending(enrollment => enrollment.Id)
                : enrollments.OrderBy(enrollment => enrollment.Id)
        };
    }

    public async Task<IList<MyEnrollmentCourseListItemDto>> GetMyCoursesForStudentUserAsync(
        string studentUserId,
        HashSet<int>? studyPlanCourseIds = null,
        int? academicSemesterId = null,
        bool shopOnly = false)
    {
        var courses = await LoadMyCoursesForStudentUserAsync(studentUserId);

        if (shopOnly)
        {
            // Sklep + przypisania do grup kursu. Kursy z planu studiów są w osobnej ścieżce.
            courses = courses
                .Where(course =>
                    course.Source == (int)EnrollmentSource.Purchased ||
                    course.IsFromCourseGroup)
                .ToList();
        }

        if (academicSemesterId.HasValue)
        {
            courses = courses
                .Where(course => course.SemesterId == academicSemesterId.Value)
                .ToList();
        }

        if (studyPlanCourseIds is not null)
        {
            // Kursy z programu planu mają być widoczne po przypisaniu do planu,
            // nawet bez osobnego Enrollment / grupy kursu.
            var matched = courses
                .Where(course => studyPlanCourseIds.Contains(course.CourseId))
                .ToList();
            var missingCourseIds = studyPlanCourseIds
                .Where(courseId => matched.All(course => course.CourseId != courseId))
                .ToList();

            if (missingCourseIds.Count > 0)
            {
                var planCourses = await Context.Courses
                    .AsNoTracking()
                    .Where(course => !course.IsDeleted && missingCourseIds.Contains(course.Id))
                    .Select(course => new MyEnrollmentCourseListItemDto
                    {
                        EnrollmentId = 0,
                        CourseId = course.Id,
                        SubjectId = course.SubjectId,
                        Title = course.Subject != null ? course.Subject.Title : string.Empty,
                        Code = course.Code,
                        CategoryName = course.Subject != null && course.Subject.Category != null
                            ? course.Subject.Category.Name
                            : string.Empty,
                        ImageUrl = course.ImageUrl,
                        DurationMinutes = course.TotalDurationMinutes,
                        Status = (int)EnrollmentStatus.Active,
                        StatusLabel = "Plan studiów",
                        ProgressPercentage = 0,
                        ActivatedAt = course.CreateDatetimeAt,
                        SemesterId = course.SemesterId,
                        CourseStatus = (int)course.Status,
                        Source = (int)EnrollmentSource.StudyPlan,
                        IsFromCourseGroup = false
                    })
                    .ToListAsync();

                matched.AddRange(planCourses);
            }

            courses = matched
                .OrderByDescending(course => course.ActivatedAt)
                .ToList();
        }

        await AttachCourseDeliveriesAsync(courses);
        return courses;
    }

    private async Task AttachCourseDeliveriesAsync(IList<MyEnrollmentCourseListItemDto> courses)
    {
        if (courses.Count == 0)
        {
            return;
        }

        var courseIds = courses.Select(course => course.CourseId).Distinct().ToList();
        var deliveries = await Context.CourseDeliveries
            .AsNoTracking()
            .Where(delivery => !delivery.IsDeleted && courseIds.Contains(delivery.CourseId))
            .OrderBy(delivery => delivery.SortOrder)
            .Select(delivery => new
            {
                delivery.CourseId,
                delivery.Id,
                FormName = delivery.CourseDeliveryForm == null
                    ? string.Empty
                    : delivery.CourseDeliveryForm.Name,
                delivery.DurationMinutes,
                delivery.SortOrder
            })
            .ToListAsync();

        var deliveriesByCourseId = deliveries
            .GroupBy(delivery => delivery.CourseId)
            .ToDictionary(
                group => group.Key,
                group => group
                    .Select(delivery => new MyEnrollmentCourseDeliveryDto
                    {
                        Id = delivery.Id,
                        FormName = delivery.FormName,
                        DurationMinutes = delivery.DurationMinutes,
                        SortOrder = delivery.SortOrder,
                        Lecturers = new List<MyEnrollmentCourseDeliveryLecturerDto>()
                    })
                    .ToList());

        foreach (var course in courses)
        {
            course.Deliveries = deliveriesByCourseId.TryGetValue(course.CourseId, out var courseDeliveries)
                ? courseDeliveries
                : new List<MyEnrollmentCourseDeliveryDto>();
        }
    }

    public async Task<IList<MyAcademicSemesterListItemDto>> GetShopAcademicSemestersForStudentUserAsync(
        string studentUserId)
    {
        var studentContext = await GetStudentPortalContextAsync(studentUserId);
        if (studentContext is null)
        {
            return Array.Empty<MyAcademicSemesterListItemDto>();
        }

        var purchasedSemesterIds = await Context.Enrollments
            .AsNoTracking()
            .Where(enrollment =>
                !enrollment.IsDeleted &&
                enrollment.Source == EnrollmentSource.Purchased &&
                studentContext.OwnerUserIds.Contains(enrollment.UserId) &&
                (enrollment.Status == EnrollmentStatus.Active ||
                 enrollment.Status == EnrollmentStatus.Completed) &&
                enrollment.Course != null &&
                enrollment.Course.SemesterId > 0)
            .Select(enrollment => enrollment.Course!.SemesterId)
            .Distinct()
            .ToListAsync();

        var groupSemesterIds = await Context.CourseGroupMembers
            .AsNoTracking()
            .Where(member =>
                !member.IsDeleted &&
                member.IsActive &&
                member.CourseGroup != null &&
                !member.CourseGroup.IsDeleted &&
                member.CourseGroup.IsActive &&
                member.CourseGroup.Course != null &&
                !member.CourseGroup.Course.IsDeleted &&
                member.CourseGroup.Course.SemesterId > 0 &&
                (member.StudentProfileId == studentContext.StudentProfileId ||
                 studentContext.OwnerUserIds.Contains(member.UserId)))
            .Select(member => member.CourseGroup!.Course!.SemesterId)
            .Distinct()
            .ToListAsync();

        var semesterIds = purchasedSemesterIds
            .Concat(groupSemesterIds)
            .Distinct()
            .ToList();

        if (semesterIds.Count == 0)
        {
            return Array.Empty<MyAcademicSemesterListItemDto>();
        }

        var utcNow = DateTime.UtcNow;
        return await Context.Semesters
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
    }

    public async Task<IList<MyAcademicSemesterListItemDto>> GetMyAcademicSemestersForStudentUserAsync(
        string studentUserId)
    {
        _ = studentUserId;
        var utcNow = DateTime.UtcNow;
        return await Context.Semesters
            .AsNoTracking()
            .Where(semester => !semester.IsDeleted)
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
    }

    private async Task<IList<MyEnrollmentCourseListItemDto>> LoadMyCoursesForStudentUserAsync(string studentUserId)
    {
        var studentContext = await GetStudentPortalContextAsync(studentUserId);
        if (studentContext is null)
        {
            return Array.Empty<MyEnrollmentCourseListItemDto>();
        }

        var enrollments = await Context.Enrollments
            .AsNoTracking()
            .Where(enrollment =>
                !enrollment.IsDeleted &&
                studentContext.OwnerUserIds.Contains(enrollment.UserId) &&
                (enrollment.Status == EnrollmentStatus.Active ||
                 enrollment.Status == EnrollmentStatus.Completed))
            .OrderByDescending(enrollment => enrollment.ActivatedAt)
            .Select(enrollment => new MyEnrollmentCourseListItemDto
            {
                EnrollmentId = enrollment.Id,
                CourseId = enrollment.CourseId,
                SubjectId = enrollment.Course == null ? 0 : enrollment.Course.SubjectId,
                Title = enrollment.Course != null && enrollment.Course.Subject != null
                    ? enrollment.Course.Subject.Title
                    : string.Empty,
                Code = enrollment.Course == null ? string.Empty : enrollment.Course.Code,
                CategoryName = enrollment.Course != null &&
                               enrollment.Course.Subject != null &&
                               enrollment.Course.Subject.Category != null
                    ? enrollment.Course.Subject.Category.Name
                    : string.Empty,
                ImageUrl = enrollment.Course == null ? null : enrollment.Course.ImageUrl,
                DurationMinutes = enrollment.Course == null ? 0 : enrollment.Course.TotalDurationMinutes,
                Status = (int)enrollment.Status,
                StatusLabel = enrollment.Status == EnrollmentStatus.Completed
                    ? "Ukończony"
                    : enrollment.Status == EnrollmentStatus.Active
                        ? "Aktywny"
                        : "Nieznany",
                ActivatedAt = enrollment.ActivatedAt,
                ProgressPercentage = enrollment.ProgressPercentage,
                SemesterId = enrollment.Course == null ? null : enrollment.Course.SemesterId,
                CourseStatus = enrollment.Course == null ? 0 : (int)enrollment.Course.Status,
                Source = (int)enrollment.Source
            })
            .ToListAsync();

        var enrolledCourseIds = enrollments
            .Select(enrollment => enrollment.CourseId)
            .ToHashSet();

        var groupMemberships = await Context.CourseGroupMembers
            .AsNoTracking()
            .Where(member =>
                !member.IsDeleted &&
                member.IsActive &&
                member.CourseGroup != null &&
                !member.CourseGroup.IsDeleted &&
                member.CourseGroup.IsActive &&
                (member.StudentProfileId == studentContext.StudentProfileId ||
                 studentContext.OwnerUserIds.Contains(member.UserId)))
            .Select(member => new
            {
                member.CourseGroup!.CourseId,
                member.EnrollmentId,
                member.CreateDatetimeAt
            })
            .ToListAsync();

        var groupCourseIds = groupMemberships
            .Where(member => !enrolledCourseIds.Contains(member.CourseId))
            .Select(member => member.CourseId)
            .Distinct()
            .ToList();

        if (groupCourseIds.Count == 0)
        {
            return enrollments;
        }

        var membershipByCourseId = groupMemberships
            .Where(member => groupCourseIds.Contains(member.CourseId))
            .GroupBy(member => member.CourseId)
            .ToDictionary(
                group => group.Key,
                group => group.OrderByDescending(member => member.CreateDatetimeAt).First());

        var groupCourses = await Context.Courses
            .AsNoTracking()
            .Where(course => !course.IsDeleted && groupCourseIds.Contains(course.Id))
            .Select(course => new MyEnrollmentCourseListItemDto
            {
                CourseId = course.Id,
                SubjectId = course.SubjectId,
                Title = course.Subject != null ? course.Subject.Title : string.Empty,
                Code = course.Code,
                CategoryName = course.Subject != null && course.Subject.Category != null
                    ? course.Subject.Category.Name
                    : string.Empty,
                ImageUrl = course.ImageUrl,
                DurationMinutes = course.TotalDurationMinutes,
                Status = (int)EnrollmentStatus.Active,
                StatusLabel = "Przypisany do grupy",
                ProgressPercentage = 0,
                SemesterId = course.SemesterId,
                CourseStatus = (int)course.Status,
                Source = (int)EnrollmentSource.StudyPlan,
                IsFromCourseGroup = true
            })
            .ToListAsync();

        foreach (var groupCourse in groupCourses)
        {
            if (!membershipByCourseId.TryGetValue(groupCourse.CourseId, out var membership))
            {
                continue;
            }

            groupCourse.EnrollmentId = membership.EnrollmentId ?? 0;
            groupCourse.ActivatedAt = membership.CreateDatetimeAt;
        }

        return enrollments
            .Concat(groupCourses)
            .OrderByDescending(course => course.ActivatedAt)
            .ToList();
    }

    public async Task<MyEnrollmentCourseDetailDto?> GetMyCourseDetailForStudentUserAsync(
        string studentUserId,
        int courseId)
    {
        var studentContext = await GetStudentPortalContextAsync(studentUserId);
        if (studentContext is null)
        {
            return null;
        }

        var enrollment = await Context.Enrollments
            .AsNoTracking()
            .Where(item =>
                !item.IsDeleted &&
                item.CourseId == courseId &&
                studentContext.OwnerUserIds.Contains(item.UserId) &&
                (item.Status == EnrollmentStatus.Active || item.Status == EnrollmentStatus.Completed))
            .Select(item => new
            {
                item.Id,
                item.CourseId,
                item.Status,
                item.ActivatedAt,
                item.ProgressPercentage,
                Course = item.Course == null
                    ? null
                    : new
                    {
                        item.Course.Code,
                        item.Course.TotalDurationMinutes,
                        item.Course.IsCertified,
                        item.Course.IsTranscriptAvailable,
                        SubjectTitle = item.Course.Subject == null ? string.Empty : item.Course.Subject.Title,
                        SubjectDescription = item.Course.Subject == null ? string.Empty : item.Course.Subject.Description,
                        CategoryName = item.Course.Subject == null || item.Course.Subject.Category == null
                            ? string.Empty
                            : item.Course.Subject.Category.Name,
                        SemesterName = item.Course.Semester == null ? string.Empty : item.Course.Semester.Name,
                        Deliveries = item.Course.Deliveries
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
                    }
            })
            .FirstOrDefaultAsync();

        if (enrollment?.Course is not null)
        {
            return new MyEnrollmentCourseDetailDto
            {
                EnrollmentId = enrollment.Id,
                CourseId = enrollment.CourseId,
                Title = enrollment.Course.SubjectTitle,
                Code = enrollment.Course.Code,
                SubjectTitle = enrollment.Course.SubjectTitle,
                SemesterName = enrollment.Course.SemesterName,
                CategoryName = enrollment.Course.CategoryName,
                Description = enrollment.Course.SubjectDescription,
                DurationMinutes = enrollment.Course.TotalDurationMinutes,
                Status = (int)enrollment.Status,
                StatusLabel = enrollment.Status == EnrollmentStatus.Completed
                    ? "Ukończony"
                    : enrollment.Status == EnrollmentStatus.Active
                        ? "Aktywny"
                        : "Nieznany",
                ActivatedAt = enrollment.ActivatedAt,
                ProgressPercentage = enrollment.ProgressPercentage,
                IsCertified = enrollment.Course.IsCertified,
                IsTranscriptAvailable = enrollment.Course.IsTranscriptAvailable,
                HasSyllabus = await CourseHasVisibleSyllabusAsync(enrollment.CourseId),
                Deliveries = enrollment.Course.Deliveries
                    .Select(delivery => new MyEnrollmentCourseDeliveryDto
                    {
                        Id = delivery.Id,
                        FormName = delivery.FormName,
                        DurationMinutes = delivery.DurationMinutes,
                        SortOrder = delivery.SortOrder,
                        Lecturers = delivery.Lecturers
                            .Select(lecturer => new MyEnrollmentCourseDeliveryLecturerDto
                            {
                                LecturerId = lecturer.LecturerId,
                                LecturerFullName = lecturer.LecturerFullName
                            })
                            .ToList()
                    })
                    .ToList()
            };
        }

        var hasGroupAccess = await Context.CourseGroupMembers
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

        if (!hasGroupAccess)
        {
            return null;
        }

        var groupMembership = await Context.CourseGroupMembers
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
            .OrderByDescending(member => member.CreateDatetimeAt)
            .Select(member => new
            {
                member.EnrollmentId,
                member.CreateDatetimeAt
            })
            .FirstOrDefaultAsync();

        var course = await Context.Courses
            .AsNoTracking()
            .Where(item => !item.IsDeleted && item.Id == courseId)
            .Select(item => new
            {
                item.Id,
                item.Code,
                item.TotalDurationMinutes,
                item.IsCertified,
                item.IsTranscriptAvailable,
                SubjectTitle = item.Subject == null ? string.Empty : item.Subject.Title,
                SubjectDescription = item.Subject == null ? string.Empty : item.Subject.Description,
                CategoryName = item.Subject == null || item.Subject.Category == null
                    ? string.Empty
                    : item.Subject.Category.Name,
                SemesterName = item.Semester == null ? string.Empty : item.Semester.Name,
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

        return new MyEnrollmentCourseDetailDto
        {
            EnrollmentId = groupMembership?.EnrollmentId ?? 0,
            CourseId = course.Id,
            Title = course.SubjectTitle,
            Code = course.Code,
            SubjectTitle = course.SubjectTitle,
            SemesterName = course.SemesterName,
            CategoryName = course.CategoryName,
            Description = course.SubjectDescription,
            DurationMinutes = course.TotalDurationMinutes,
            Status = (int)EnrollmentStatus.Active,
            StatusLabel = "Przypisany do grupy",
            ActivatedAt = groupMembership?.CreateDatetimeAt ?? DateTime.UtcNow,
            ProgressPercentage = 0,
            IsCertified = course.IsCertified,
            IsTranscriptAvailable = course.IsTranscriptAvailable,
            HasSyllabus = await CourseHasVisibleSyllabusAsync(course.Id),
            Deliveries = course.Deliveries
                .Select(delivery => new MyEnrollmentCourseDeliveryDto
                {
                    Id = delivery.Id,
                    FormName = delivery.FormName,
                    DurationMinutes = delivery.DurationMinutes,
                    SortOrder = delivery.SortOrder,
                    Lecturers = delivery.Lecturers
                        .Select(lecturer => new MyEnrollmentCourseDeliveryLecturerDto
                        {
                            LecturerId = lecturer.LecturerId,
                            LecturerFullName = lecturer.LecturerFullName
                        })
                        .ToList()
                })
                .ToList()
        };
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

    private async Task<IList<string>> GetEnrollmentOwnerUserIdsAsync(string studentUserId)
    {
        var studentContext = await GetStudentPortalContextAsync(studentUserId);
        return studentContext?.OwnerUserIds ?? Array.Empty<string>();
    }

    private sealed class StudentPortalContext
    {
        public int StudentProfileId { get; init; }
        public IList<string> OwnerUserIds { get; init; } = Array.Empty<string>();
    }

    public async Task<EnrollmentFormDto?> GetEnrollmentFormByIdAsync(int id)
    {
        var enrollment = await Context.Enrollments
            .AsNoTracking()
            .Where(enrollment => enrollment.Id == id)
            .Select(enrollment => new EnrollmentProjection
            {
                Id = enrollment.Id,
                BuyerProfileId = enrollment.User != null && enrollment.User.BuyerProfile != null
                    ? enrollment.User.BuyerProfile.Id
                    : 0,
                BuyerFirstName = enrollment.User != null && enrollment.User.BuyerProfile != null
                    ? enrollment.User.BuyerProfile.FirstName
                    : string.Empty,
                BuyerMiddleName = enrollment.User != null && enrollment.User.BuyerProfile != null
                    ? enrollment.User.BuyerProfile.MiddleName
                    : string.Empty,
                BuyerLastName = enrollment.User != null && enrollment.User.BuyerProfile != null
                    ? enrollment.User.BuyerProfile.LastName
                    : string.Empty,
                BuyerEmail = enrollment.User != null ? enrollment.User.Email ?? string.Empty : string.Empty,
                SubjectCode = enrollment.Course != null && enrollment.Course.Subject != null
                    ? enrollment.Course.Subject.Code
                    : string.Empty,
                SubjectTitle = enrollment.Course != null && enrollment.Course.Subject != null
                    ? enrollment.Course.Subject.Title
                    : string.Empty,
                SemesterName = enrollment.Course != null && enrollment.Course.Semester != null
                    ? enrollment.Course.Semester.Name
                    : string.Empty,
                OrderNumber = enrollment.OrderItem != null && enrollment.OrderItem.Order != null
                    ? enrollment.OrderItem.Order.OrderNumber
                    : string.Empty,
                Status = enrollment.Status,
                ActivatedAt = enrollment.ActivatedAt,
                CompletedAt = enrollment.CompletedAt,
                ExpiresAt = enrollment.ExpiresAt,
                CreateDatetimeAt = enrollment.CreateDatetimeAt
            })
            .FirstOrDefaultAsync();

        return enrollment is null ? null : MapEnrollmentFormDto(enrollment);
    }

    public async Task UpdateStatusAsync(UpdateEnrollmentStatusRequest request)
    {
        var enrollment = await Context.Enrollments
            .FirstOrDefaultAsync(item => item.Id == request.Id);

        if (enrollment is null)
        {
            return;
        }

        if (!Enum.IsDefined(typeof(EnrollmentStatus), request.Status))
        {
            throw new InvalidOperationException("Wybrany status zapisu jest nieprawidłowy.");
        }

        var status = (EnrollmentStatus)request.Status;
        enrollment.Status = status;
        enrollment.CompletedAt =
            status == EnrollmentStatus.Completed ? request.CompletedAt ?? DateTime.UtcNow : request.CompletedAt;
        enrollment.ExpiresAt =
            status == EnrollmentStatus.Expired ? request.ExpiresAt ?? DateTime.UtcNow : request.ExpiresAt;

        if (status != EnrollmentStatus.Completed && request.CompletedAt is null)
        {
            enrollment.CompletedAt = null;
        }

        if (status != EnrollmentStatus.Expired && request.ExpiresAt is null)
        {
            enrollment.ExpiresAt = null;
        }

        await Context.SaveChangesAsync();

        if (status is EnrollmentStatus.Active or EnrollmentStatus.Completed)
        {
            await _courseGroupAssignmentService.AssignEnrollmentToCourseGroupAsync(enrollment.Id);
        }
    }

    private static EnrollmentListItemDto MapEnrollmentListItemDto(EnrollmentProjection enrollment)
    {
        return new EnrollmentListItemDto
        {
            Id = enrollment.Id,
            BuyerProfileId = enrollment.BuyerProfileId,
            BuyerFullName = BuildBuyerFullName(enrollment),
            BuyerEmail = enrollment.BuyerEmail,
            SubjectId = enrollment.SubjectId,
            SubjectCode = enrollment.SubjectCode,
            SubjectTitle = enrollment.SubjectTitle,
            SemesterName = enrollment.SemesterName,
            OrderNumber = enrollment.OrderNumber,
            Status = (int)enrollment.Status,
            StatusLabel = GetEnrollmentStatusLabel(enrollment.Status)
        };
    }

    private static EnrollmentFormDto MapEnrollmentFormDto(EnrollmentProjection enrollment)
    {
        return new EnrollmentFormDto
        {
            Id = enrollment.Id,
            BuyerProfileId = enrollment.BuyerProfileId,
            BuyerFullName = BuildBuyerFullName(enrollment),
            BuyerEmail = enrollment.BuyerEmail,
            SubjectCode = enrollment.SubjectCode,
            SubjectTitle = enrollment.SubjectTitle,
            SemesterName = enrollment.SemesterName,
            OrderNumber = enrollment.OrderNumber,
            Status = (int)enrollment.Status,
            StatusLabel = GetEnrollmentStatusLabel(enrollment.Status),
            ActivatedAt = enrollment.ActivatedAt,
            CompletedAt = enrollment.CompletedAt,
            ExpiresAt = enrollment.ExpiresAt,
            CreateDatetimeAt = enrollment.CreateDatetimeAt
        };
    }

    // private static EnrollmentDto MapEnrollmentDto(Enrollment enrollment)
    // {
    //     return new EnrollmentDto
    //     {
    //         Id = enrollment.Id,
    //         UserId = enrollment.UserId,
    //         BuyerProfileId = enrollment.User?.BuyerProfile?.Id ?? 0,
    //         BuyerFullName = BuildBuyerFullName(enrollment.User?.BuyerProfile),
    //         BuyerEmail = enrollment.User?.Email ?? string.Empty,
    //         CourseId = enrollment.CourseId,
    //         CourseCode = enrollment.Course?.Code ?? string.Empty,
    //         SubjectId = enrollment.Course?.SubjectId ?? 0,
    //         SubjectCode = enrollment.Course?.Subject?.Code ?? string.Empty,
    //         SubjectTitle = enrollment.Course?.Subject?.Title ?? string.Empty,
    //         SemesterName = enrollment.Course?.Semester?.Name ?? string.Empty,
    //         OrderItemId = enrollment.OrderItemId,
    //         OrderNumber = enrollment.OrderItem?.Order?.OrderNumber ?? string.Empty,
    //         Status = (int)enrollment.Status,
    //         StatusLabel = GetEnrollmentStatusLabel(enrollment.Status),
    //         ProgressPercentage = enrollment.ProgressPercentage,
    //         ActivatedAt = enrollment.ActivatedAt,
    //         CompletedAt = enrollment.CompletedAt,
    //         ExpiresAt = enrollment.ExpiresAt,
    //         CreateDatetimeAt = enrollment.CreateDatetimeAt
    //     };
    // }

    private static string BuildBuyerFullName(EnrollmentProjection enrollment)
    {
        return string.Join(
            " ",
            new[] { enrollment.BuyerFirstName, enrollment.BuyerMiddleName, enrollment.BuyerLastName }
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value.Trim()));
    }

    private static string GetEnrollmentStatusLabel(EnrollmentStatus status)
    {
        return status switch
        {
            EnrollmentStatus.Active => "Aktywny",
            EnrollmentStatus.Completed => "Ukończony",
            EnrollmentStatus.Blocked => "Zablokowany",
            EnrollmentStatus.Expired => "Wygasły",
            EnrollmentStatus.Cancelled => "Anulowany",
            _ => "Nieznany"
        };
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

    private sealed class EnrollmentProjection
    {
        public int Id { get; set; }
        public int BuyerProfileId { get; set; }
        public string BuyerFirstName { get; set; } = string.Empty;
        public string BuyerMiddleName { get; set; } = string.Empty;
        public string BuyerLastName { get; set; } = string.Empty;
        public string BuyerEmail { get; set; } = string.Empty;
        public int SubjectId { get; set; }
        public string SubjectCode { get; set; } = string.Empty;
        public string SubjectTitle { get; set; } = string.Empty;
        public string SemesterName { get; set; } = string.Empty;
        public string OrderNumber { get; set; } = string.Empty;
        public EnrollmentStatus Status { get; set; }
        public DateTime ActivatedAt { get; set; }
        public DateTime? CompletedAt { get; set; }
        public DateTime? ExpiresAt { get; set; }
        public DateTime CreateDatetimeAt { get; set; }
    }
}
