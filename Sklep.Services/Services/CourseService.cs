using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Course;
using Sklep.Models.Requests.Course;
using Sklep.Services.Abstrakcja;

namespace Sklep.Services.Services
{
    public class CourseService : BaseService, ICourseService
    {
        public CourseService(SklepDbContext context)
            : base(context)
        {
        }

        public async Task<IList<CourseDto>> GetAllCourses()
        {
            var courses = await GetBaseQuery()
                .OrderByDescending(course => course.Id)
                .ToListAsync();

            return courses.Select(MapCourseDto).ToList();
        }

        public async Task<CourseDto?> GetCourse(int id)
        {
            var course = await GetBaseQuery()
                .FirstOrDefaultAsync(item => item.Id == id);

            return course is null ? null : MapCourseDto(course);
        }

        public async Task CreateCourse(CreateCourseRequest request)
        {
            await ValidateRequest(request);

            var utcNow = DateTime.UtcNow;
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
                DefaultDeliveryMode = request.DefaultDeliveryMode.Trim(),
                CreateDatetimeAt = utcNow,
                IsDeleted = false
            };

            ApplyDeliveries(course, request.Deliveries, utcNow);

            _context.Courses.Add(course);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateCourse(UpdateCourseRequest request)
        {
            await ValidateRequest(request, request.Id);

            var course = await _context.Courses
                .Include(item => item.Deliveries)
                .FirstOrDefaultAsync(item => item.Id == request.Id && !item.IsDeleted);

            if (course is null)
            {
                return;
            }

            var utcNow = DateTime.UtcNow;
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
            course.EditDatetimeAt = utcNow;

            ApplyDeliveries(course, request.Deliveries, utcNow);

            await _context.SaveChangesAsync();
        }

        public async Task DeleteCourse(int id)
        {
            var course = await _context.Courses
                .Include(item => item.OrderItems)
                .Include(item => item.Enrollments)
                .Include(item => item.Meetings)
                .Include(item => item.Deliveries)
                .FirstOrDefaultAsync(item => item.Id == id && !item.IsDeleted);

            if (course is null)
            {
                return;
            }

            if (course.OrderItems.Any(item => !item.IsDeleted))
            {
                throw new InvalidOperationException(
                    "Nie można usunąć kursu, który posiada pozycje zamówień.");
            }

            if (course.Enrollments.Any(item => !item.IsDeleted))
            {
                throw new InvalidOperationException(
                    "Nie można usunąć kursu, który posiada aktywne zapisy.");
            }

            var utcNow = DateTime.UtcNow;
            course.IsDeleted = true;
            course.DeleteDatetimeAt = utcNow;

            foreach (var delivery in course.Deliveries.Where(item => !item.IsDeleted))
            {
                delivery.IsDeleted = true;
                delivery.DeleteDatetimeAt = utcNow;
                delivery.EditDatetimeAt = utcNow;
            }

            foreach (var meeting in course.Meetings.Where(item => !item.IsDeleted))
            {
                meeting.IsDeleted = true;
                meeting.DeleteDatetimeAt = utcNow;
                meeting.EditDatetimeAt = utcNow;
            }

            await _context.SaveChangesAsync();
        }

        private IQueryable<Course> GetBaseQuery()
        {
            return _context.Courses
                .AsNoTracking()
                .Where(course => !course.IsDeleted)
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
                throw new InvalidOperationException("Wybrany status kursu jest nieprawidłowy.");
            }

            if (string.IsNullOrWhiteSpace(request.Code))
            {
                throw new InvalidOperationException("Kod kursu jest wymagany.");
            }

            if (request.Price < 0m)
            {
                throw new InvalidOperationException("Cena kursu nie może być ujemna.");
            }

            if (request.Capacity <= 0)
            {
                throw new InvalidOperationException("Limit miejsc musi być większy od zera.");
            }

            if (request.StartDate > request.EndDate)
            {
                throw new InvalidOperationException("Data rozpoczęcia nie może być późniejsza niż data zakończenia.");
            }

            if (request.EnrollmentStartAt.HasValue &&
                request.EnrollmentEndAt.HasValue &&
                request.EnrollmentStartAt > request.EnrollmentEndAt)
            {
                throw new InvalidOperationException("Okno zapisów jest nieprawidłowe.");
            }

            if (request.Deliveries.Count == 0)
            {
                throw new InvalidOperationException("Dodaj przynajmniej jedną formę realizacji.");
            }

            if (request.Deliveries.Any(item => item.DurationMinutes <= 0))
            {
                throw new InvalidOperationException("Każda forma realizacji musi mieć dodatnią liczbę minut.");
            }

            if (!await _context.Subjects.AnyAsync(item => item.Id == request.SubjectId && !item.IsDeleted))
            {
                throw new InvalidOperationException("Wybrany przedmiot nie istnieje.");
            }

            if (!await _context.Semesters.AnyAsync(item => item.Id == request.SemesterId && !item.IsDeleted))
            {
                throw new InvalidOperationException("Wybrany semestr nie istnieje.");
            }

            var deliveryFormIds = request.Deliveries
                .Select(item => item.CourseDeliveryFormId)
                .Distinct()
                .ToList();

            var existingDeliveryFormsCount = await _context.CourseDeliveryForms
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
                var existingLecturerCount = await _context.Lecturers
                    .CountAsync(item => lecturerIds.Contains(item.Id) && !item.IsDeleted);

                if (existingLecturerCount != lecturerIds.Count)
                {
                    throw new InvalidOperationException("Jeden z wybranych prowadzących nie istnieje.");
                }
            }

            if (request.MainLecturerId.HasValue)
            {
                var mainLecturerId = request.MainLecturerId.Value;

                var mainLecturerExists = await _context.Lecturers
                    .AnyAsync(item => item.Id == mainLecturerId && !item.IsDeleted);

                if (!mainLecturerExists)
                {
                    throw new InvalidOperationException(
                        "Wybrany prowadzący główny nie istnieje.");
                }
            }

            var courseCode = request.Code.Trim();
            var codeExists = await _context.Courses
                .AnyAsync(item =>
                    item.Code == courseCode &&
                    !item.IsDeleted &&
                    (!courseId.HasValue || item.Id != courseId.Value));

            if (codeExists)
            {
                throw new InvalidOperationException("Kod kursu musi być unikalny.");
            }
        }

        private static void ApplyDeliveries(
            Course course,
            IEnumerable<CourseDeliveryRequest> deliveries,
            DateTime utcNow)
        {
            foreach (var delivery in course.Deliveries.Where(item => !item.IsDeleted))
            {
                delivery.IsDeleted = true;
                delivery.DeleteDatetimeAt = utcNow;
                delivery.EditDatetimeAt = utcNow;
            }

            var normalizedDeliveries = deliveries
                .OrderBy(item => item.SortOrder)
                .Select((item, index) => new CourseDelivery
                {
                    CourseDeliveryFormId = item.CourseDeliveryFormId,
                    LecturerId = item.LecturerId,
                    DurationMinutes = item.DurationMinutes,
                    SortOrder = index + 1,
                    CreateDatetimeAt = utcNow,
                    IsDeleted = false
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
                CourseStatus.EnrollmentClosed => "Zapisy zamknięte",
                CourseStatus.InProgress => "W trakcie",
                CourseStatus.Completed => "Zakończone",
                CourseStatus.Archived => "Archiwalne",
                CourseStatus.Cancelled => "Anulowane",
                _ => "Nieznany"
            };
        }
    }
}

