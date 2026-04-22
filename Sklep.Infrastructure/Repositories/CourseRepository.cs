using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Course;
using Sklep.Models.Requests.Course;

namespace Sklep.Infrastructure.Repositories;

public class CourseRepository : BaseRepository, ICourseRepository
{
    public CourseRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<CourseDto>> GetAllAsync()
    {
        var courses = await GetBaseQuery()
            .OrderByDescending(course => course.Id)
            .ToListAsync();

        return courses.Select(MapCourseDto).ToList();
    }

    public async Task<CourseDto?> GetByIdAsync(int id)
    {
        var course = await GetBaseQuery()
            .FirstOrDefaultAsync(item => item.Id == id);

        return course is null ? null : MapCourseDto(course);
    }

    public async Task CreateAsync(CreateCourseRequest request)
    {
        await ValidateRequest(request);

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
            TotalDurationMinutes = request.Deliveries.Sum(item => item.DurationMinutes),
            DefaultLocation = request.DefaultLocation.Trim(),
            DefaultDeliveryMode = request.DefaultDeliveryMode.Trim()
        };

        ApplyDeliveries(course, request.Deliveries);

        Context.Courses.Add(course);
        await Context.SaveChangesAsync();
    }

    public async Task UpdateAsync(UpdateCourseRequest request)
    {
        await ValidateRequest(request, request.Id);

        var course = await Context.Courses
            .Include(item => item.Deliveries)
            .FirstOrDefaultAsync(item => item.Id == request.Id);

        if (course is null)
        {
            return;
        }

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
        course.TotalDurationMinutes = request.Deliveries.Sum(item => item.DurationMinutes);
        course.DefaultLocation = request.DefaultLocation.Trim();
        course.DefaultDeliveryMode = request.DefaultDeliveryMode.Trim();

        ApplyDeliveries(course, request.Deliveries);

        await Context.SaveChangesAsync();
    }

    public async Task DeleteAsync(int id)
    {
        var course = await Context.Courses
            .Include(item => item.OrderItems)
            .Include(item => item.Enrollments)
            .Include(item => item.Meetings)
            .Include(item => item.Deliveries)
            .FirstOrDefaultAsync(item => item.Id == id);

        if (course is null)
        {
            return;
        }

        if (course.OrderItems.Any(item => !item.IsDeleted))
        {
            throw new InvalidOperationException(
                "Nie moĹĽna usunÄ…Ä‡ kursu, ktĂłry posiada pozycje zamĂłwieĹ„.");
        }

        if (course.Enrollments.Any(item => !item.IsDeleted))
        {
            throw new InvalidOperationException(
                "Nie moĹĽna usunÄ…Ä‡ kursu, ktĂłry posiada aktywne zapisy.");
        }

        course.IsDeleted = true;

        foreach (var delivery in course.Deliveries.Where(item => !item.IsDeleted))
        {
            delivery.IsDeleted = true;
        }

        foreach (var meeting in course.Meetings.Where(item => !item.IsDeleted))
        {
            meeting.IsDeleted = true;
        }

        await Context.SaveChangesAsync();
    }

    private IQueryable<Course> GetBaseQuery()
    {
        return Context.Courses
            .AsNoTracking()
            .Include(course => course.Subject)
            .Include(course => course.Semester)
            .Include(course => course.MainLecturer)
            .Include(course => course.Deliveries.Where(item => !item.IsDeleted))
                .ThenInclude(delivery => delivery.CourseDeliveryForm)
            .Include(course => course.Deliveries.Where(item => !item.IsDeleted))
                .ThenInclude(delivery => delivery.Lecturer)
            .Include(course => course.Meetings.Where(item => !item.IsDeleted))
            .Include(course => course.OrderItems.Where(item => !item.IsDeleted))
            .Include(course => course.Enrollments.Where(item => !item.IsDeleted));
    }

    private async Task ValidateRequest(CreateCourseRequest request, int? courseId = null)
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
            throw new InvalidOperationException("Wybrany status kursu jest nieprawidĹ‚owy.");
        }

        if (string.IsNullOrWhiteSpace(request.Code))
        {
            throw new InvalidOperationException("Kod kursu jest wymagany.");
        }

        if (request.Price < 0m)
        {
            throw new InvalidOperationException("Cena kursu nie moĹĽe byÄ‡ ujemna.");
        }

        if (request.Capacity <= 0)
        {
            throw new InvalidOperationException("Limit miejsc musi byÄ‡ wiÄ™kszy od zera.");
        }

        if (request.StartDate > request.EndDate)
        {
            throw new InvalidOperationException("Data rozpoczÄ™cia nie moĹĽe byÄ‡ pĂłĹşniejsza niĹĽ data zakoĹ„czenia.");
        }

        if (request.EnrollmentStartAt.HasValue &&
            request.EnrollmentEndAt.HasValue &&
            request.EnrollmentStartAt > request.EnrollmentEndAt)
        {
            throw new InvalidOperationException("Okno zapisĂłw jest nieprawidĹ‚owe.");
        }

        if (request.Deliveries.Count == 0)
        {
            throw new InvalidOperationException("Dodaj przynajmniej jednÄ… formÄ™ realizacji.");
        }

        if (request.Deliveries.Any(item => item.DurationMinutes <= 0))
        {
            throw new InvalidOperationException("KaĹĽda forma realizacji musi mieÄ‡ dodatniÄ… liczbÄ™ minut.");
        }

        if (!await Context.Subjects.AnyAsync(item => item.Id == request.SubjectId && !item.IsDeleted))
        {
            throw new InvalidOperationException("Wybrany przedmiot nie istnieje.");
        }

        if (!await Context.Semesters.AnyAsync(item => item.Id == request.SemesterId && !item.IsDeleted))
        {
            throw new InvalidOperationException("Wybrany semestr nie istnieje.");
        }

        var deliveryFormIds = request.Deliveries.Select(item => item.CourseDeliveryFormId).Distinct().ToList();
        var existingDeliveryFormsCount = await Context.CourseDeliveryForms
            .CountAsync(item => deliveryFormIds.Contains(item.Id) && !item.IsDeleted);

        if (existingDeliveryFormsCount != deliveryFormIds.Count)
        {
            throw new InvalidOperationException("Jedna z wybranych form realizacji nie istnieje.");
        }

        var lecturerIds = request.Deliveries
            .Where(item => item.LecturerId.HasValue)
            .Select(item => item.LecturerId!.Value)
            .Distinct()
            .ToList();

        if (lecturerIds.Count > 0)
        {
            var existingLecturerCount = await Context.Lecturers
                .CountAsync(item => lecturerIds.Contains(item.Id) && !item.IsDeleted);

            if (existingLecturerCount != lecturerIds.Count)
            {
                throw new InvalidOperationException("Jeden z wybranych prowadzÄ…cych nie istnieje.");
            }
        }

        if (request.MainLecturerId.HasValue)
        {
            var mainLecturerExists = await Context.Lecturers
                .AnyAsync(item => item.Id == request.MainLecturerId.Value && !item.IsDeleted);

            if (!mainLecturerExists)
            {
                throw new InvalidOperationException("Wybrany prowadzÄ…cy gĹ‚Ăłwny nie istnieje.");
            }
        }

        var courseCode = request.Code.Trim();
        var codeExists = await Context.Courses
            .AnyAsync(item =>
                item.Code == courseCode &&
                !item.IsDeleted &&
                (!courseId.HasValue || item.Id != courseId.Value));

        if (codeExists)
        {
            throw new InvalidOperationException("Kod kursu musi byÄ‡ unikalny.");
        }
    }

    private static void ApplyDeliveries(Course course, IEnumerable<CourseDeliveryRequest> deliveries)
    {
        foreach (var delivery in course.Deliveries.Where(item => !item.IsDeleted))
        {
            delivery.IsDeleted = true;
        }

        var normalizedDeliveries = deliveries
            .OrderBy(item => item.SortOrder)
            .Select((item, index) => new CourseDelivery
            {
                CourseDeliveryFormId = item.CourseDeliveryFormId,
                LecturerId = item.LecturerId,
                DurationMinutes = item.DurationMinutes,
                SortOrder = index + 1
            })
            .ToList();

        for (var index = 0; index < normalizedDeliveries.Count; index++)
        {
            normalizedDeliveries[index].SortOrder = index + 1;
        }

        foreach (var delivery in normalizedDeliveries)
        {
            course.Deliveries.Add(delivery);
        }
    }

    private static CourseDto MapCourseDto(Course course)
    {
        return new CourseDto
        {
            Id = course.Id,
            SubjectId = course.SubjectId,
            SubjectCode = course.Subject?.Code ?? string.Empty,
            SubjectTitle = course.Subject?.Title ?? string.Empty,
            SemesterId = course.SemesterId,
            Code = course.Code,
            SemesterName = course.Semester?.Name ?? string.Empty,
            MainLecturerId = course.MainLecturerId,
            MainLecturerFullName = BuildLecturerFullName(course.MainLecturer),
            IsPromoted = course.IsPromoted,
            Price = course.Price,
            Capacity = course.Capacity,
            EnrollmentStartAt = course.EnrollmentStartAt,
            EnrollmentEndAt = course.EnrollmentEndAt,
            DefaultDeliveryMode = course.DefaultDeliveryMode,
            DefaultLocation = course.DefaultLocation,
            StartDate = course.StartDate,
            EndDate = course.EndDate,
            IsActive = course.IsActive,
            Status = (int)course.Status,
            StatusLabel = GetCourseStatusLabel(course.Status),
            IsCertified = course.IsCertified,
            IsTranscriptAvailable = course.IsTranscriptAvailable,
            IsSubsidized = course.IsSubsidized,
            TotalDurationMinutes = course.TotalDurationMinutes,
            Deliveries = course.Deliveries
                .OrderBy(item => item.SortOrder)
                .Select(item => new CourseDeliveryDto
                {
                    Id = item.Id,
                    CourseDeliveryFormId = item.CourseDeliveryFormId,
                    CourseDeliveryFormName = item.CourseDeliveryForm?.Name ?? string.Empty,
                    LecturerId = item.LecturerId,
                    LecturerFullName = BuildLecturerFullName(item.Lecturer),
                    DurationMinutes = item.DurationMinutes,
                    SortOrder = item.SortOrder
                })
                .ToList(),
            MeetingCount = course.Meetings.Count,
            OrderItemCount = course.OrderItems.Count,
            EnrollmentCount = course.Enrollments.Count
        };
    }

    private static string BuildLecturerFullName(Lecturer? lecturer)
    {
        if (lecturer is null)
        {
            return string.Empty;
        }

        return string.Join(
            " ",
            new[] { lecturer.TitlePrefix, lecturer.FirstName, lecturer.LastName }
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
            CourseStatus.EnrollmentClosed => "Zapisy zamkniÄ™te",
            CourseStatus.InProgress => "W trakcie",
            CourseStatus.Completed => "ZakoĹ„czone",
            CourseStatus.Archived => "Archiwalne",
            CourseStatus.Cancelled => "Anulowane",
            _ => "Nieznany"
        };
    }
}
