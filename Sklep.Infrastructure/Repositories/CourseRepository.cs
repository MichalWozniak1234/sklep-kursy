using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models;
using Sklep.Models.DTO.Course;
using Sklep.Models.DTO.CourseImages;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Course;

namespace Sklep.Infrastructure.Repositories;

public class CourseRepository : BaseRepository, ICourseRepository
{
    public CourseRepository(SklepDbContext context) : base(context) { }

    public async Task<PagedResult<CourseListItemDto>> GetCourseListAsync(CourseListQuery query)
    {
        query.Normalize();

        var filtered = ApplyCourseListFilters(Context.Courses.AsNoTracking(), query);
        var totalCount = await filtered.CountAsync();
        var pageCourses = await ApplyCourseListSort(filtered, query)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .Select(course => new
            {
                course.Id,
                course.SubjectId,
                SubjectCode = course.Subject == null ? string.Empty : course.Subject.Code,
                SubjectTitle = course.Subject == null ? string.Empty : course.Subject.Title,
                course.SemesterId,
                course.Code,
                SemesterName = course.Semester == null ? string.Empty : course.Semester.Name,
                MainLecturerTitleName = course.MainLecturer == null
                    ? null
                    : course.MainLecturer.LecturerTitle == null
                        ? null
                        : course.MainLecturer.LecturerTitle.Name,
                MainLecturerFirstName = course.MainLecturer == null ? null : course.MainLecturer.FirstName,
                MainLecturerLastName = course.MainLecturer == null ? null : course.MainLecturer.LastName,
                course.IsPromoted,
                course.Price,
                course.IsActive,
                course.Status
            })
            .ToListAsync();

        var items = pageCourses
            .Select(course => new CourseListItemDto
            {
                Id = course.Id,
                SubjectId = course.SubjectId,
                SubjectCode = course.SubjectCode,
                SubjectTitle = course.SubjectTitle,
                SemesterId = course.SemesterId,
                Code = course.Code,
                SemesterName = course.SemesterName,
                MainLecturerFullName = BuildLecturerFullName(
                    course.MainLecturerTitleName,
                    course.MainLecturerFirstName,
                    course.MainLecturerLastName),
                IsPromoted = course.IsPromoted,
                Price = course.Price,
                IsActive = course.IsActive,
                Status = (int)course.Status,
                StatusLabel = GetCourseStatusLabel(course.Status)
            })
            .ToList();

        return PagedResult<CourseListItemDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    public async Task<IList<CourseListItemDto>> GetCourseLookupListAsync()
    {
        var courses = await Context.Courses
            .AsNoTracking()
            .Where(course => !course.IsDeleted)
            .OrderBy(course => course.Code)
            .Select(course => new
            {
                course.Id,
                course.SubjectId,
                SubjectCode = course.Subject == null ? string.Empty : course.Subject.Code,
                SubjectTitle = course.Subject == null ? string.Empty : course.Subject.Title,
                course.SemesterId,
                course.Code,
                SemesterName = course.Semester == null ? string.Empty : course.Semester.Name,
                MainLecturerTitleName = course.MainLecturer == null
                    ? null
                    : course.MainLecturer.LecturerTitle == null
                        ? null
                        : course.MainLecturer.LecturerTitle.Name,
                MainLecturerFirstName = course.MainLecturer == null ? null : course.MainLecturer.FirstName,
                MainLecturerLastName = course.MainLecturer == null ? null : course.MainLecturer.LastName,
                course.IsPromoted,
                course.Price,
                course.IsActive,
                course.Status
            })
            .ToListAsync();

        return courses
            .Select(course => new CourseListItemDto
            {
                Id = course.Id,
                SubjectId = course.SubjectId,
                SubjectCode = course.SubjectCode,
                SubjectTitle = course.SubjectTitle,
                SemesterId = course.SemesterId,
                Code = course.Code,
                SemesterName = course.SemesterName,
                MainLecturerFullName = BuildLecturerFullName(
                    course.MainLecturerTitleName,
                    course.MainLecturerFirstName,
                    course.MainLecturerLastName),
                IsPromoted = course.IsPromoted,
                Price = course.Price,
                IsActive = course.IsActive,
                Status = (int)course.Status,
                StatusLabel = GetCourseStatusLabel(course.Status)
            })
            .ToList();
    }

    private static IQueryable<Course> ApplyCourseListFilters(IQueryable<Course> courses, CourseListQuery query)
    {
        if (query.SubjectId is int subjectId && subjectId > 0)
        {
            courses = courses.Where(course => course.SubjectId == subjectId);
        }

        if (query.SemesterId is int semesterId && semesterId > 0)
        {
            courses = courses.Where(course => course.SemesterId == semesterId);
        }

        if (query.Status is int status)
        {
            var courseStatus = (CourseStatus)status;
            courses = courses.Where(course => course.Status == courseStatus);
        }

        if (query.IsActive is bool isActive)
        {
            courses = courses.Where(course => course.IsActive == isActive);
        }

        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length < 3)
        {
            return courses;
        }

        var matchingStatuses = Enum.GetValues<CourseStatus>()
            .Where(status => GetCourseStatusLabel(status).StartsWith(search, StringComparison.OrdinalIgnoreCase))
            .ToArray();

        return courses.Where(course =>
            course.Code.StartsWith(search) ||
            matchingStatuses.Contains(course.Status) ||
            (course.Subject != null && (
                course.Subject.Code.StartsWith(search) ||
                course.Subject.Title.StartsWith(search))) ||
            (course.Semester != null && course.Semester.Name.StartsWith(search)) ||
            (course.MainLecturer != null && (
                course.MainLecturer.LastName.StartsWith(search) ||
                course.MainLecturer.FirstName.StartsWith(search))));
    }

    private static IQueryable<Course> ApplyCourseListSort(IQueryable<Course> courses, CourseListQuery query)
    {
        var descending = !string.Equals(query.SortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        return query.SortKey.ToLowerInvariant() switch
        {
            "code" => descending
                ? courses.OrderByDescending(course => course.Code)
                : courses.OrderBy(course => course.Code),
            "subjecttitle" => descending
                ? courses
                    .OrderByDescending(course => course.Subject == null ? string.Empty : course.Subject.Code)
                    .ThenByDescending(course => course.Subject == null ? string.Empty : course.Subject.Title)
                : courses
                    .OrderBy(course => course.Subject == null ? string.Empty : course.Subject.Code)
                    .ThenBy(course => course.Subject == null ? string.Empty : course.Subject.Title),
            "semestername" => descending
                ? courses.OrderByDescending(course => course.Semester == null ? string.Empty : course.Semester.Name)
                : courses.OrderBy(course => course.Semester == null ? string.Empty : course.Semester.Name),
            "statuslabel" => descending
                ? courses.OrderByDescending(course => course.Status)
                : courses.OrderBy(course => course.Status),
            "mainlecturerfullname" => descending
                ? courses
                    .OrderByDescending(course =>
                        course.MainLecturer == null ? string.Empty : course.MainLecturer.LastName)
                    .ThenByDescending(course =>
                        course.MainLecturer == null ? string.Empty : course.MainLecturer.FirstName)
                : courses
                    .OrderBy(course =>
                        course.MainLecturer == null ? string.Empty : course.MainLecturer.LastName)
                    .ThenBy(course =>
                        course.MainLecturer == null ? string.Empty : course.MainLecturer.FirstName),
            "ispromoted" => descending
                ? courses.OrderByDescending(course => course.IsPromoted)
                : courses.OrderBy(course => course.IsPromoted),
            "price" => descending
                ? courses.OrderByDescending(course => course.Price)
                : courses.OrderBy(course => course.Price),
            "isactive" => descending
                ? courses.OrderByDescending(course => course.IsActive)
                : courses.OrderBy(course => course.IsActive),
            _ => descending
                ? courses.OrderByDescending(course => course.Id)
                : courses.OrderBy(course => course.Id)
        };
    }

    public async Task<IList<CoursePickerDto>> GetCoursePickerItemsAsync()
    {
        var courses = await Context.Courses
            .AsNoTracking()
            .Where(course => !course.IsDeleted)
            .OrderByDescending(course => course.Id)
            .Select(course => new
            {
                course.Id,
                course.Code,
                SubjectCode = course.Subject == null ? string.Empty : course.Subject.Code,
                SubjectTitle = course.Subject == null ? string.Empty : course.Subject.Title,
                SemesterName = course.Semester == null ? string.Empty : course.Semester.Name,
                MainLecturerTitleName = course.MainLecturer == null
                    ? null
                    : course.MainLecturer.LecturerTitle == null
                        ? null
                        : course.MainLecturer.LecturerTitle.Name,
                MainLecturerFirstName = course.MainLecturer == null ? null : course.MainLecturer.FirstName,
                MainLecturerLastName = course.MainLecturer == null ? null : course.MainLecturer.LastName,
                course.Price,
                course.Capacity,
                course.IsActive,
                course.Status,
                OccupiedSeats = course.OrderItems
                    .Where(item =>
                        !item.IsDeleted &&
                        item.Order != null &&
                        !item.Order.IsDeleted &&
                        (item.Order.Status == OrderStatus.Paid ||
                         item.Order.Status == OrderStatus.Completed))
                    .Sum(item => (int?)item.Quantity) ?? 0
            })
            .ToListAsync();

        return courses
            .Select(course =>
            {
                var availableSeats = Math.Max(course.Capacity - course.OccupiedSeats, 0);
                var isAvailableForOrder =
                    course.IsActive &&
                    course.Status != CourseStatus.Archived &&
                    course.Status != CourseStatus.Cancelled &&
                    availableSeats > 0;

                return new CoursePickerDto
                {
                    Id = course.Id,
                    Code = course.Code,
                    SubjectCode = course.SubjectCode,
                    SubjectTitle = course.SubjectTitle,
                    SemesterName = course.SemesterName,
                    MainLecturerFullName = BuildLecturerFullName(
                        course.MainLecturerTitleName,
                        course.MainLecturerFirstName,
                        course.MainLecturerLastName),
                    Price = course.Price,
                    AvailableSeats = availableSeats,
                    IsAvailableForOrder = isAvailableForOrder,
                    Status = (int)course.Status,
                    StatusLabel = GetCourseStatusLabel(course.Status)
                };
            })
            .ToList();
    }

    public async Task<CourseFormDto?> GetCourseFormByIdAsync(int id)
    {
        var course = await Context.Courses
            .AsNoTracking()
            .Where(course => course.Id == id && !course.IsDeleted)
            .Select(course => new
            {
                course.Id,
                course.SubjectId,
                SubjectCode = course.Subject == null ? string.Empty : course.Subject.Code,
                SubjectTitle = course.Subject == null ? string.Empty : course.Subject.Title,
                course.SemesterId,
                course.Code,
                SemesterName = course.Semester == null ? string.Empty : course.Semester.Name,
                course.MainLecturerId,
                MainLecturerTitleName = course.MainLecturer == null
                    ? null
                    : course.MainLecturer.LecturerTitle == null
                        ? null
                        : course.MainLecturer.LecturerTitle.Name,
                MainLecturerFirstName = course.MainLecturer == null ? null : course.MainLecturer.FirstName,
                MainLecturerLastName = course.MainLecturer == null ? null : course.MainLecturer.LastName,
                course.IsPromoted,
                course.Price,
                course.Capacity,
                course.EnrollmentStartAt,
                course.EnrollmentEndAt,
                course.DefaultDeliveryModeId,
                DefaultDeliveryModeName = course.DefaultDeliveryMode == null
                    ? string.Empty
                    : course.DefaultDeliveryMode.Name,
                course.DefaultLocation,
                course.ImageUrl,
                course.StartDate,
                course.EndDate,
                course.IsActive,
                course.Status,
                course.IsCertified,
                course.IsTranscriptAvailable,
                course.IsSubsidized,
                course.TotalDurationMinutes,
                MeetingCount = course.Meetings.Count(item => !item.IsDeleted),
                OrderItemCount = course.OrderItems.Count(item => !item.IsDeleted),
                EnrollmentCount = course.Enrollments.Count(item => !item.IsDeleted),
                OccupiedSeats = course.OrderItems
                    .Where(item =>
                        !item.IsDeleted &&
                        item.Order != null &&
                        !item.Order.IsDeleted &&
                        (item.Order.Status == OrderStatus.Paid ||
                         item.Order.Status == OrderStatus.Completed))
                    .Sum(item => (int?)item.Quantity) ?? 0
            })
            .FirstOrDefaultAsync();

        if (course is null)
        {
            return null;
        }

        var deliveries = await Context.CourseDeliveries
            .AsNoTracking()
            .Where(delivery => delivery.CourseId == course.Id && !delivery.IsDeleted)
            .OrderBy(delivery => delivery.SortOrder)
            .Select(delivery => new CourseDeliveryDto
            {
                Id = delivery.Id,
                SubjectDeliveryId = delivery.SubjectDeliveryId,
                CourseDeliveryFormId = delivery.CourseDeliveryFormId,
                CourseDeliveryFormName = delivery.CourseDeliveryForm == null
                    ? string.Empty
                    : delivery.CourseDeliveryForm.Name,
                Lecturers = new List<CourseDeliveryLecturerDto>(),
                DurationMinutes = delivery.DurationMinutes,
                SortOrder = delivery.SortOrder
            })
            .ToListAsync();

        var deliveryIds = deliveries.Select(delivery => delivery.Id).ToList();

        if (deliveryIds.Count > 0)
        {
            var deliveryLecturers = await Context.CourseDeliveryLecturers
                .AsNoTracking()
                .Where(lecturer => deliveryIds.Contains(lecturer.CourseDeliveryId) && !lecturer.IsDeleted)
                .OrderBy(lecturer => lecturer.SortOrder)
                .Select(lecturer => new
                {
                    lecturer.CourseDeliveryId,
                    Lecturer = new CourseDeliveryLecturerDto
                    {
                        Id = lecturer.Id,
                        LecturerId = lecturer.LecturerId,
                        SortOrder = lecturer.SortOrder
                    },
                    LecturerTitleName = lecturer.Lecturer == null
                        ? null
                        : lecturer.Lecturer.LecturerTitle == null
                            ? null
                            : lecturer.Lecturer.LecturerTitle.Name,
                    LecturerFirstName = lecturer.Lecturer == null ? null : lecturer.Lecturer.FirstName,
                    LecturerLastName = lecturer.Lecturer == null ? null : lecturer.Lecturer.LastName
                })
                .ToListAsync();

            var lecturersByDeliveryId = deliveryLecturers
                .GroupBy(item => item.CourseDeliveryId)
                .ToDictionary(
                    group => group.Key,
                    group => group
                        .Select(item =>
                        {
                            item.Lecturer.LecturerFullName = BuildLecturerFullName(
                                item.LecturerTitleName,
                                item.LecturerFirstName,
                                item.LecturerLastName);

                            return item.Lecturer;
                        })
                        .ToList());

            foreach (var delivery in deliveries)
            {
                if (lecturersByDeliveryId.TryGetValue(delivery.Id, out var lecturers))
                {
                    delivery.Lecturers = lecturers;
                }
            }
        }

        var availableSeats = Math.Max(course.Capacity - course.OccupiedSeats, 0);

        return new CourseFormDto
        {
            Id = course.Id,
            SubjectId = course.SubjectId,
            SubjectCode = course.SubjectCode,
            SubjectTitle = course.SubjectTitle,
            SemesterId = course.SemesterId,
            Code = course.Code,
            SemesterName = course.SemesterName,
            MainLecturerId = course.MainLecturerId,
            MainLecturerFullName = BuildLecturerFullName(
                course.MainLecturerTitleName,
                course.MainLecturerFirstName,
                course.MainLecturerLastName),
            IsPromoted = course.IsPromoted,
            Price = course.Price,
            Capacity = course.Capacity,
            EnrollmentStartAt = course.EnrollmentStartAt,
            EnrollmentEndAt = course.EnrollmentEndAt,
            DefaultDeliveryModeId = course.DefaultDeliveryModeId,
            DefaultDeliveryModeName = course.DefaultDeliveryModeName,
            DefaultLocation = course.DefaultLocation,
            ImageUrl = course.ImageUrl,
            StartDate = course.StartDate,
            EndDate = course.EndDate,
            IsActive = course.IsActive,
            Status = (int)course.Status,
            StatusLabel = GetCourseStatusLabel(course.Status),
            IsCertified = course.IsCertified,
            IsTranscriptAvailable = course.IsTranscriptAvailable,
            IsSubsidized = course.IsSubsidized,
            TotalDurationMinutes = course.TotalDurationMinutes,
            Deliveries = deliveries,
            MeetingCount = course.MeetingCount,
            OrderItemCount = course.OrderItemCount,
            EnrollmentCount = course.EnrollmentCount,
            OccupiedSeats = course.OccupiedSeats,
            AvailableSeats = availableSeats,
            IsSoldOut = availableSeats <= 0
        };
    }

    public async Task<CourseFormDto> CreateCourseAsync(CreateCourseRequest request)
    {
        var subjectDeliveries = await ValidateRequest(request);

        var course = new Course
        {
            SubjectId = request.SubjectId,
            SemesterId = request.SemesterId,
            MainLecturerId = request.MainLecturerId,
            Code = request.Code.Trim(),
            IsActive = request.IsActive,
            Status = (CourseStatus)request.Status,
            IsPromoted = request.IsPromoted,
            Price = request.Price,
            Capacity = request.Capacity,
            EnrollmentStartAt = request.EnrollmentStartAt,
            EnrollmentEndAt = request.EnrollmentEndAt,
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            IsCertified = request.IsCertified,
            IsTranscriptAvailable = request.IsTranscriptAvailable,
            IsSubsidized = request.IsSubsidized,
            DefaultLocation = request.DefaultLocation.Trim(),
            DefaultDeliveryModeId = request.DefaultDeliveryModeId,
            ImageUrl = NormalizeImageUrl(request.ImageUrl)
        };

        CreateDeliveriesFromSubject(course, request.Deliveries, subjectDeliveries);
        course.TotalDurationMinutes = course.Deliveries.Sum(item => item.DurationMinutes);

        Context.Courses.Add(course);
        await Context.SaveChangesAsync();

        return await GetCourseFormByIdAsync(course.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac utworzonego kursu.");
    }

    public async Task<CourseFormDto?> UpdateCourseAsync(UpdateCourseRequest request)
    {
        var course = await Context.Courses
            .Include(item => item.Deliveries)
                .ThenInclude(delivery => delivery.Lecturers)
            .Include(item => item.Meetings)
            .Include(item => item.OrderItems)
            .Include(item => item.Enrollments)
            .FirstOrDefaultAsync(item => item.Id == request.Id);

        if (course is null)
        {
            return null;
        }

        var subjectDeliveries = await ValidateRequest(request, course);
        var subjectChanged = course.SubjectId != request.SubjectId;

        course.SubjectId = request.SubjectId;
        course.SemesterId = request.SemesterId;
        course.MainLecturerId = request.MainLecturerId;
        course.Code = request.Code.Trim();
        course.IsActive = request.IsActive;
        course.Status = (CourseStatus)request.Status;
        course.IsPromoted = request.IsPromoted;
        course.Price = request.Price;
        course.Capacity = request.Capacity;
        course.EnrollmentStartAt = request.EnrollmentStartAt;
        course.EnrollmentEndAt = request.EnrollmentEndAt;
        course.StartDate = request.StartDate;
        course.EndDate = request.EndDate;
        course.IsCertified = request.IsCertified;
        course.IsTranscriptAvailable = request.IsTranscriptAvailable;
        course.IsSubsidized = request.IsSubsidized;
        course.DefaultLocation = request.DefaultLocation.Trim();
        course.DefaultDeliveryModeId = request.DefaultDeliveryModeId;
        course.ImageUrl = NormalizeImageUrl(request.ImageUrl);

        if (subjectChanged)
        {
            ReplaceDeliveriesFromSubject(course, request.Deliveries, subjectDeliveries);
        }
        else
        {
            UpdateExistingDeliveries(course, request.Deliveries);
        }

        course.TotalDurationMinutes = course.Deliveries
            .Where(item => !item.IsDeleted)
            .Sum(item => item.DurationMinutes);

        await Context.SaveChangesAsync();

        return await GetCourseFormByIdAsync(course.Id);
    }

    public async Task DeleteCourseAsync(int id)
    {
        var course = await Context.Courses
            .Include(item => item.OrderItems)
            .Include(item => item.Enrollments)
            .Include(item => item.Meetings)
            .Include(item => item.Deliveries)
                .ThenInclude(delivery => delivery.Lecturers)
            .FirstOrDefaultAsync(item => item.Id == id);

        if (course is null)
        {
            return;
        }

        if (course.OrderItems.Any(item => !item.IsDeleted))
        {
            throw new InvalidOperationException(
                "Nie mozna usunac kursu, ktory posiada pozycje zamowien.");
        }

        if (course.Enrollments.Any(item => !item.IsDeleted))
        {
            throw new InvalidOperationException(
                "Nie mozna usunac kursu, ktory posiada aktywne zapisy.");
        }

        course.IsDeleted = true;

        foreach (var delivery in course.Deliveries.Where(item => !item.IsDeleted))
        {
            delivery.IsDeleted = true;
            foreach (var lecturer in delivery.Lecturers.Where(item => !item.IsDeleted))
            {
                lecturer.IsDeleted = true;
            }
        }

        foreach (var meeting in course.Meetings.Where(item => !item.IsDeleted))
        {
            meeting.IsDeleted = true;
        }

        await Context.SaveChangesAsync();
    }

    public async Task<bool> IsCodeUniqueAsync(string code, int? excludeCourseId)
    {
        var trimmedCode = code.Trim();

        if (string.IsNullOrEmpty(trimmedCode))
        {
            return true;
        }

        var exists = await Context.Courses
            .AnyAsync(item =>
                item.Code == trimmedCode &&
                !item.IsDeleted &&
                (!excludeCourseId.HasValue || item.Id != excludeCourseId.Value));

        return !exists;
    }

    public async Task<PagedResult<PublicCourseListItemDto>> GetPublicCourseListAsync(PublicCourseListQuery query)
    {
        query.Normalize();

        var courses = Context.Courses
            .AsNoTracking()
            .Where(course =>
                !course.IsDeleted &&
                course.IsActive &&
                (course.Status == CourseStatus.Published ||
                 course.Status == CourseStatus.EnrollmentOpen) &&
                course.Subject != null &&
                !course.Subject.IsDeleted &&
                course.Subject.Category != null &&
                !course.Subject.Category.IsDeleted &&
                course.Subject.Category.IsVisibleOnPortal);

        if (query.CategoryId is int categoryId && categoryId > 0)
        {
            courses = courses.Where(course =>
                course.Subject != null &&
                course.Subject.CategoryId == categoryId);
        }

        if (query.Promoted == true)
        {
            courses = courses.Where(course => course.IsPromoted);
        }

        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length >= 2)
        {
            courses = courses.Where(course =>
                (course.Subject != null && course.Subject.Title.Contains(search)) ||
                (course.Subject != null &&
                 course.Subject.Category != null &&
                 course.Subject.Category.Name.Contains(search)));
        }

        var totalCount = await courses.CountAsync();
        var items = await courses
            .OrderByDescending(course => course.IsPromoted)
            .ThenByDescending(course => course.Id)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .Select(course => new PublicCourseListItemDto
            {
                Id = course.Id,
                Title = course.Subject == null ? string.Empty : course.Subject.Title,
                CategoryId = course.Subject == null ? 0 : course.Subject.CategoryId,
                CategoryName = course.Subject == null || course.Subject.Category == null
                    ? string.Empty
                    : course.Subject.Category.Name,
                Price = course.Price,
                DurationMinutes = course.TotalDurationMinutes,
                ImageUrl = course.ImageUrl,
                IsPromoted = course.IsPromoted
            })
            .ToListAsync();

        return PagedResult<PublicCourseListItemDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    public async Task<PublicCourseDetailDto?> GetPublicCourseByIdAsync(int id)
    {
        var course = await BuildPublicCourseQuery()
            .Where(course => course.Id == id)
            .Select(course => new
            {
                course.Id,
                Title = course.Subject == null ? string.Empty : course.Subject.Title,
                Description = course.Subject == null ? string.Empty : course.Subject.Description,
                CategoryId = course.Subject == null ? 0 : course.Subject.CategoryId,
                CategoryName = course.Subject == null || course.Subject.Category == null
                    ? string.Empty
                    : course.Subject.Category.Name,
                CategoryIcon = course.Subject == null || course.Subject.Category == null
                    ? string.Empty
                    : course.Subject.Category.Icon,
                course.Price,
                DurationMinutes = course.TotalDurationMinutes,
                course.ImageUrl,
                course.IsPromoted,
                course.Code,
                course.Status,
                course.StartDate,
                course.EndDate,
                course.EnrollmentStartAt,
                course.EnrollmentEndAt,
                course.IsCertified,
                course.IsTranscriptAvailable,
                course.IsSubsidized
            })
            .FirstOrDefaultAsync();

        if (course is null)
        {
            return null;
        }

        return new PublicCourseDetailDto
        {
            Id = course.Id,
            Title = course.Title,
            Description = course.Description,
            CategoryId = course.CategoryId,
            CategoryName = course.CategoryName,
            CategoryIcon = course.CategoryIcon,
            Price = course.Price,
            DurationMinutes = course.DurationMinutes,
            ImageUrl = course.ImageUrl,
            IsPromoted = course.IsPromoted,
            Code = course.Code,
            StatusLabel = GetCourseStatusLabel(course.Status),
            StartDate = course.StartDate,
            EndDate = course.EndDate,
            EnrollmentStartAt = course.EnrollmentStartAt,
            EnrollmentEndAt = course.EnrollmentEndAt,
            IsCertified = course.IsCertified,
            IsTranscriptAvailable = course.IsTranscriptAvailable,
            IsSubsidized = course.IsSubsidized
        };
    }

    public async Task<IList<PublicCourseScheduleItemDto>> GetPublicCourseScheduleByIdAsync(int id)
    {
        var courseExists = await BuildPublicCourseQuery()
            .AnyAsync(course => course.Id == id);

        if (!courseExists)
        {
            return Array.Empty<PublicCourseScheduleItemDto>();
        }

        var meetings = await Context.CourseMeetings
            .AsNoTracking()
            .Where(meeting =>
                !meeting.IsDeleted &&
                meeting.CourseId == id)
            .OrderBy(meeting => meeting.StartAt)
            .ThenBy(meeting => meeting.Id)
            .Select(meeting => new
            {
                Id = meeting.Id,
                CourseDeliveryId = meeting.CourseDeliveryId,
                FormName = meeting.CourseDelivery != null &&
                           meeting.CourseDelivery.CourseDeliveryForm != null
                    ? meeting.CourseDelivery.CourseDeliveryForm.Name
                    : string.Empty,
                StartAt = meeting.StartAt,
                EndAt = meeting.EndAt,
                RoomName = meeting.Room != null ? meeting.Room.Name : string.Empty,
                LecturerTitle = meeting.Lecturer != null && meeting.Lecturer.LecturerTitle != null
                    ? meeting.Lecturer.LecturerTitle.Name
                    : null,
                LecturerFirstName = meeting.Lecturer != null ? meeting.Lecturer.FirstName : null,
                LecturerLastName = meeting.Lecturer != null ? meeting.Lecturer.LastName : null,
                Status = (int)meeting.Status,
                StatusEnum = meeting.Status,
                Topic = meeting.Topic
            })
            .ToListAsync();

        return meetings
            .Select(meeting => new PublicCourseScheduleItemDto
            {
                Id = meeting.Id,
                CourseDeliveryId = meeting.CourseDeliveryId,
                FormName = meeting.FormName,
                StartAt = meeting.StartAt,
                EndAt = meeting.EndAt,
                RoomName = meeting.RoomName,
                LecturerFullName = BuildLecturerFullName(
                    meeting.LecturerTitle,
                    meeting.LecturerFirstName,
                    meeting.LecturerLastName),
                Status = meeting.Status,
                StatusLabel = GetCourseMeetingStatusLabel(meeting.StatusEnum),
                Topic = meeting.Topic
            })
            .ToList();
    }

    public async Task<bool> UpdateCourseImageUrlAsync(int id, string? imageUrl)
    {
        var course = await Context.Courses
            .FirstOrDefaultAsync(item => item.Id == id && !item.IsDeleted);

        if (course is null)
        {
            return false;
        }

        course.ImageUrl = imageUrl;
        await Context.SaveChangesAsync();
        return true;
    }

    public async Task<CourseImageGenerationContextDto?> GetCourseImageGenerationContextAsync(int id)
    {
        return await Context.Courses
            .AsNoTracking()
            .Where(course => course.Id == id && !course.IsDeleted)
            .Select(course => new CourseImageGenerationContextDto
            {
                CourseId = course.Id,
                CourseCode = course.Code,
                SubjectTitle = course.Subject == null ? string.Empty : course.Subject.Title,
                SubjectDescription = course.Subject == null ? string.Empty : course.Subject.Description,
                CategoryId = course.Subject == null ? 0 : course.Subject.CategoryId,
                CategoryName = course.Subject == null || course.Subject.Category == null
                    ? string.Empty
                    : course.Subject.Category.Name
            })
            .FirstOrDefaultAsync();
    }

    public async Task<CourseStatusSyncResultDto> SyncStatusesBySemesterAsync()
    {
        var now = DateTime.UtcNow;
        var semesters = await Context.Semesters
            .AsNoTracking()
            .Where(semester => !semester.IsDeleted)
            .Select(semester => new
            {
                semester.Id,
                semester.StartDate,
                semester.EndDate
            })
            .ToListAsync();

        var classification = CourseSemesterStatusSyncRules.Classify(
            semesters.Select(semester => new CourseSemesterWindow(
                semester.Id,
                semester.StartDate,
                semester.EndDate)),
            now);
        var completedCount = await ApplyStatusAsync(
            classification.CompletedSemesterIds,
            CourseStatus.Completed);
        var draftCount = await ApplyStatusAsync(
            classification.DraftSemesterIds,
            CourseStatus.Draft);

        if (completedCount > 0 || draftCount > 0)
        {
            await Context.SaveChangesAsync();
        }

        return new CourseStatusSyncResultDto
        {
            CompletedCount = completedCount,
            DraftCount = draftCount
        };
    }

    private async Task<int> ApplyStatusAsync(IReadOnlySet<int> semesterIds, CourseStatus status)
    {
        if (semesterIds.Count == 0)
        {
            return 0;
        }

        var ids = semesterIds.ToList();
        var courses = await Context.Courses
            .Where(course =>
                !course.IsDeleted &&
                ids.Contains(course.SemesterId) &&
                course.Status != status &&
                course.Status != CourseStatus.Cancelled &&
                course.Status != CourseStatus.Archived)
            .ToListAsync();

        foreach (var course in courses)
        {
            course.Status = status;
        }

        return courses.Count;
    }

    private async Task<List<SubjectDelivery>> ValidateRequest(CreateCourseRequest request, Course? existingCourse = null)
    {
        if (request.SubjectId <= 0)
        {
            throw new InvalidOperationException("Przedmiot jest wymagany.");
        }

        if (request.SemesterId <= 0)
        {
            throw new InvalidOperationException("Semestr jest wymagany.");
        }

        if (!Enum.IsDefined(typeof(CourseStatus), request.Status))
        {
            throw new InvalidOperationException("Wybrany status kursu jest nieprawidlowy.");
        }

        if (string.IsNullOrWhiteSpace(request.Code))
        {
            throw new InvalidOperationException("Kod kursu jest wymagany.");
        }

        if (request.Price < 0m)
        {
            throw new InvalidOperationException("Cena kursu nie moze byc ujemna.");
        }

        if (request.Capacity <= 0)
        {
            throw new InvalidOperationException("Limit miejsc musi byc wiekszy od zera.");
        }

        if (request.StartDate > request.EndDate)
        {
            throw new InvalidOperationException("Data rozpoczecia nie moze byc pozniejsza niz data zakonczenia.");
        }

        NormalizeImageUrl(request.ImageUrl);

        if (request.EnrollmentStartAt.HasValue &&
            request.EnrollmentEndAt.HasValue &&
            request.EnrollmentStartAt > request.EnrollmentEndAt)
        {
            throw new InvalidOperationException("Okno zapisow jest nieprawidlowe.");
        }

        if (request.Deliveries.Any(item => item.SubjectDeliveryId <= 0))
        {
            throw new InvalidOperationException("Jedna z form realizacji kursu jest nieprawidlowa.");
        }

        if (!request.DefaultDeliveryModeId.HasValue || request.DefaultDeliveryModeId.Value <= 0)
        {
            throw new InvalidOperationException("Domyslny tryb realizacji jest wymagany.");
        }

        if (!await Context.Subjects.AnyAsync(item => item.Id == request.SubjectId && !item.IsDeleted))
        {
            throw new InvalidOperationException("Wybrany przedmiot nie istnieje.");
        }

        if (!await Context.Semesters.AnyAsync(item => item.Id == request.SemesterId && !item.IsDeleted))
        {
            throw new InvalidOperationException("Wybrany semestr nie istnieje.");
        }

        if (!await Context.DeliveryModes.AnyAsync(item =>
                item.Id == request.DefaultDeliveryModeId.Value && !item.IsDeleted))
        {
            throw new InvalidOperationException("Wybrany domyslny tryb realizacji nie istnieje.");
        }

        if (request.Deliveries.Any(item =>
                item.Lecturers.Any(lecturer => lecturer.LecturerId <= 0)))
        {
            throw new InvalidOperationException("Jeden z przypisanych prowadzacych jest nieprawidlowy.");
        }

        var lecturerIds = request.Deliveries
            .SelectMany(item => item.Lecturers.Select(lecturer => lecturer.LecturerId))
            .Distinct()
            .ToList();

        if (request.Deliveries.Any(item =>
                item.Lecturers.Select(lecturer => lecturer.LecturerId).Distinct().Count() !=
                item.Lecturers.Count))
        {
            throw new InvalidOperationException("Ten sam prowadzacy nie moze byc przypisany dwa razy do jednej formy realizacji.");
        }

        if (lecturerIds.Count > 0)
        {
            var existingLecturerCount = await Context.Lecturers
                .CountAsync(item => lecturerIds.Contains(item.Id) && !item.IsDeleted);

            if (existingLecturerCount != lecturerIds.Count)
            {
                throw new InvalidOperationException("Jeden z wybranych prowadzacych nie istnieje.");
            }
        }

        if (request.MainLecturerId.HasValue && request.MainLecturerId.Value > 0)
        {
            var mainLecturerExists = await Context.Lecturers
                .AnyAsync(item => item.Id == request.MainLecturerId.Value && !item.IsDeleted);

            if (!mainLecturerExists)
            {
                throw new InvalidOperationException("Wybrany prowadzacy glowny nie istnieje.");
            }
        }

        var subjectDeliveries = await Context.SubjectDeliveries
            .Where(item => item.SubjectId == request.SubjectId && !item.IsDeleted)
            .OrderBy(item => item.SortOrder)
            .ToListAsync();

        if (request.Deliveries.Count > 0)
        {
            ValidateRequestedDeliveries(request, existingCourse, subjectDeliveries);
        }

        var courseCode = request.Code.Trim();
        var codeExists = await Context.Courses
            .AnyAsync(item =>
                item.Code == courseCode &&
                !item.IsDeleted &&
                (existingCourse == null || item.Id != existingCourse.Id));

        if (codeExists)
        {
            throw new InvalidOperationException("Kod kursu musi byc unikalny.");
        }

        if (existingCourse is not null &&
            existingCourse.SubjectId != request.SubjectId &&
            (existingCourse.Meetings.Any(item => !item.IsDeleted) ||
             existingCourse.OrderItems.Any(item => !item.IsDeleted) ||
             existingCourse.Enrollments.Any(item => !item.IsDeleted)))
        {
            throw new InvalidOperationException(
                "Nie mozna zmienic przedmiotu kursu, ktory posiada spotkania, pozycje zamowien lub zapisy.");
        }

        return subjectDeliveries;
    }

    private static void ValidateRequestedDeliveries(
        CreateCourseRequest request,
        Course? existingCourse,
        IReadOnlyCollection<SubjectDelivery> subjectDeliveries)
    {
        var requestedSubjectDeliveryIds = request.Deliveries
            .Select(item => item.SubjectDeliveryId)
            .Distinct()
            .ToList();

        if (requestedSubjectDeliveryIds.Count != request.Deliveries.Count)
        {
            throw new InvalidOperationException("Kazda forma realizacji kursu moze wystapic tylko raz.");
        }

        if (existingCourse is null || existingCourse.SubjectId != request.SubjectId)
        {
            var subjectDeliveryIds = subjectDeliveries
                .Select(item => item.Id)
                .OrderBy(item => item)
                .ToList();

            if (!requestedSubjectDeliveryIds.OrderBy(item => item).SequenceEqual(subjectDeliveryIds))
            {
                throw new InvalidOperationException(
                    "Kurs musi zawierac dokladnie te formy realizacji, ktore sa zdefiniowane na przedmiocie.");
            }

            return;
        }

        var activeCourseDeliveries = existingCourse.Deliveries
            .Where(item => !item.IsDeleted)
            .OrderBy(item => item.SortOrder)
            .ToList();

        if (request.Deliveries.Count != activeCourseDeliveries.Count)
        {
            throw new InvalidOperationException("Struktura form realizacji istniejacego kursu jest niespojna.");
        }

        var requestedDeliveryIds = request.Deliveries
            .Select(item => item.Id)
            .ToList();

        if (requestedDeliveryIds.Any(item => !item.HasValue))
        {
            throw new InvalidOperationException("Kazda forma realizacji kursu musi wskazywac istniejacy snapshot kursu.");
        }

        var activeDeliveryIds = activeCourseDeliveries
            .Select(item => item.Id)
            .OrderBy(item => item)
            .ToList();

        if (!requestedDeliveryIds.Select(item => item!.Value).OrderBy(item => item).SequenceEqual(activeDeliveryIds))
        {
            throw new InvalidOperationException("Przekazane formy realizacji nie odpowiadaja zapisanym formom kursu.");
        }

        foreach (var requestDelivery in request.Deliveries)
        {
            var existingDelivery = activeCourseDeliveries.First(item => item.Id == requestDelivery.Id!.Value);
            if (existingDelivery.SubjectDeliveryId != requestDelivery.SubjectDeliveryId)
            {
                throw new InvalidOperationException("Nie mozna zmieniac struktury form realizacji istniejacego kursu.");
            }
        }
    }

    private static void CreateDeliveriesFromSubject(
        Course course,
        IEnumerable<CourseDeliveryRequest> deliveries,
        IReadOnlyCollection<SubjectDelivery> subjectDeliveries)
    {
        foreach (var requestDelivery in deliveries.OrderBy(item => item.SortOrder))
        {
            var subjectDelivery = subjectDeliveries.First(item => item.Id == requestDelivery.SubjectDeliveryId);
            var courseDelivery = new CourseDelivery
            {
                SubjectDeliveryId = subjectDelivery.Id,
                CourseDeliveryFormId = subjectDelivery.CourseDeliveryFormId,
                DurationMinutes = subjectDelivery.DurationMinutes,
                SortOrder = subjectDelivery.SortOrder
            };

            SyncDeliveryLecturers(courseDelivery, requestDelivery.Lecturers);
            course.Deliveries.Add(courseDelivery);
        }
    }

    private static void ReplaceDeliveriesFromSubject(
        Course course,
        IEnumerable<CourseDeliveryRequest> deliveries,
        IReadOnlyCollection<SubjectDelivery> subjectDeliveries)
    {
        foreach (var delivery in course.Deliveries.Where(item => !item.IsDeleted))
        {
            delivery.IsDeleted = true;
            foreach (var lecturer in delivery.Lecturers.Where(item => !item.IsDeleted))
            {
                lecturer.IsDeleted = true;
            }
        }

        CreateDeliveriesFromSubject(course, deliveries, subjectDeliveries);
    }

    private static void UpdateExistingDeliveries(Course course, IEnumerable<CourseDeliveryRequest> deliveries)
    {
        var existingDeliveries = course.Deliveries
            .Where(item => !item.IsDeleted)
            .ToDictionary(item => item.Id);

        foreach (var requestDelivery in deliveries.OrderBy(item => item.SortOrder))
        {
            if (!requestDelivery.Id.HasValue)
            {
                continue;
            }

            var delivery = existingDeliveries[requestDelivery.Id.Value];
            delivery.SortOrder = requestDelivery.SortOrder;
            SyncDeliveryLecturers(delivery, requestDelivery.Lecturers);
        }
    }

    private static void SyncDeliveryLecturers(
        CourseDelivery delivery,
        IEnumerable<CourseDeliveryLecturerRequest> lecturerRequests)
    {
        foreach (var lecturer in delivery.Lecturers.Where(item => !item.IsDeleted))
        {
            lecturer.IsDeleted = true;
        }

        foreach (var lecturerRequest in lecturerRequests.OrderBy(item => item.SortOrder))
        {
            var existingLecturer = delivery.Lecturers.FirstOrDefault(item =>
                item.LecturerId == lecturerRequest.LecturerId);

            if (existingLecturer is null)
            {
                delivery.Lecturers.Add(new CourseDeliveryLecturer
                {
                    LecturerId = lecturerRequest.LecturerId,
                    SortOrder = lecturerRequest.SortOrder
                });
                continue;
            }

            existingLecturer.IsDeleted = false;
            existingLecturer.SortOrder = lecturerRequest.SortOrder;
        }
    }

    //private static CourseDto MapCourseDto(Course course)
    //{
    //    var occupiedSeats = course.OrderItems
    //        .Where(item =>
    //            item.Order != null &&
    //            !item.Order.IsDeleted &&
    //            (item.Order.Status == OrderStatus.Paid || item.Order.Status == OrderStatus.Completed))
    //        .Sum(item => item.Quantity);
    //    var availableSeats = Math.Max(course.Capacity - occupiedSeats, 0);

    //    return new CourseDto
    //    {
    //        Id = course.Id,
    //        SubjectId = course.SubjectId,
    //        SubjectCode = course.Subject?.Code ?? string.Empty,
    //        SubjectTitle = course.Subject?.Title ?? string.Empty,
    //        SemesterId = course.SemesterId,
    //        Code = course.Code,
    //        SemesterName = course.Semester?.Name ?? string.Empty,
    //        MainLecturerId = course.MainLecturerId,
    //        MainLecturerFullName = BuildLecturerFullName(course.MainLecturer),
    //        IsPromoted = course.IsPromoted,
    //        Price = course.Price,
    //        Capacity = course.Capacity,
    //        EnrollmentStartAt = course.EnrollmentStartAt,
    //        EnrollmentEndAt = course.EnrollmentEndAt,
    //        DefaultDeliveryMode = course.DefaultDeliveryMode,
    //        DefaultLocation = course.DefaultLocation,
    //        StartDate = course.StartDate,
    //        EndDate = course.EndDate,
    //        IsActive = course.IsActive,
    //        Status = (int)course.Status,
    //        StatusLabel = GetCourseStatusLabel(course.Status),
    //        IsCertified = course.IsCertified,
    //        IsTranscriptAvailable = course.IsTranscriptAvailable,
    //        IsSubsidized = course.IsSubsidized,
    //        TotalDurationMinutes = course.TotalDurationMinutes,
    //        Deliveries = course.Deliveries
    //            .OrderBy(item => item.SortOrder)
    //            .Select(item => new CourseDeliveryDto
    //            {
    //                Id = item.Id,
    //                SubjectDeliveryId = item.SubjectDeliveryId,
    //                CourseDeliveryFormId = item.CourseDeliveryFormId,
    //                CourseDeliveryFormName = item.CourseDeliveryForm?.Name ?? string.Empty,
    //                Lecturers = item.Lecturers
    //                    .Where(lecturer => !lecturer.IsDeleted)
    //                    .OrderBy(lecturer => lecturer.SortOrder)
    //                    .Select(lecturer => new CourseDeliveryLecturerDto
    //                    {
    //                        Id = lecturer.Id,
    //                        LecturerId = lecturer.LecturerId,
    //                        LecturerFullName = BuildLecturerFullName(lecturer.Lecturer),
    //                        SortOrder = lecturer.SortOrder
    //                    })
    //                    .ToList(),
    //                DurationMinutes = item.DurationMinutes,
    //                SortOrder = item.SortOrder
    //            })
    //            .ToList(),
    //        MeetingCount = course.Meetings.Count,
    //        OrderItemCount = course.OrderItems.Count,
    //        EnrollmentCount = course.Enrollments.Count,
    //        OccupiedSeats = occupiedSeats,
    //        AvailableSeats = availableSeats,
    //        IsSoldOut = availableSeats <= 0
    //    };
    //}

    private static string? NormalizeImageUrl(string? imageUrl)
    {
        if (string.IsNullOrWhiteSpace(imageUrl))
        {
            return null;
        }

        var trimmed = imageUrl.Trim();

        if (trimmed.StartsWith("/uploads/courses/", StringComparison.OrdinalIgnoreCase) ||
            trimmed.StartsWith("/uploads/course-image-library/", StringComparison.OrdinalIgnoreCase))
        {
            if (trimmed.Contains("..", StringComparison.Ordinal))
            {
                throw new InvalidOperationException("Adres URL zdjecia jest nieprawidlowy.");
            }

            return trimmed;
        }

        if (!Uri.TryCreate(trimmed, UriKind.Absolute, out var uri) ||
            (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps))
        {
            throw new InvalidOperationException("Adres URL zdjecia jest nieprawidlowy.");
        }

        return trimmed;
    }

    private static string BuildLecturerFullName(Lecturer? lecturer)
    {
        if (lecturer is null)
        {
            return string.Empty;
        }

        return string.Join(
            " ",
            new[] { lecturer.LecturerTitle?.Name, lecturer.FirstName, lecturer.LastName }
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value!.Trim()));
    }

    private static string BuildLecturerFullName(string? title, string? firstName, string? lastName)
    {
        return string.Join(
            " ",
            new[] { title, firstName, lastName }
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value!.Trim()));
    }

    private static string GetCourseStatusLabel(CourseStatus status)
    {
        return status switch
        {
            CourseStatus.Draft => "Szkic",
            CourseStatus.Published => "Opublikowane",
            CourseStatus.EnrollmentOpen => "Zapisy otwarte",
            CourseStatus.EnrollmentClosed => "Zapisy zamkniete",
            CourseStatus.InProgress => "W trakcie",
            CourseStatus.Completed => "Zakonczone",
            CourseStatus.Archived => "Archiwalne",
            CourseStatus.Cancelled => "Anulowane",
            _ => "Nieznany"
        };
    }

    private static string GetCourseMeetingStatusLabel(CourseMeetingStatus status)
    {
        return status switch
        {
            CourseMeetingStatus.Scheduled => "Zaplanowane",
            CourseMeetingStatus.Cancelled => "Odwołane",
            CourseMeetingStatus.Completed => "Zakończone",
            CourseMeetingStatus.Rescheduled => "Przełożone",
            _ => "Nieznany"
        };
    }

    private IQueryable<Course> BuildPublicCourseQuery()
    {
        return Context.Courses
            .AsNoTracking()
            .Where(course =>
                !course.IsDeleted &&
                course.IsActive &&
                (course.Status == CourseStatus.Published ||
                 course.Status == CourseStatus.EnrollmentOpen) &&
                course.Subject != null &&
                Context.Categories.Any(category =>
                    category.Id == course.Subject!.CategoryId &&
                    !category.IsDeleted &&
                    category.IsVisibleOnPortal));
    }
}
