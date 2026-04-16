using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.CourseEditions;
using Sklep.Models.Requests.CourseEditions;
using Sklep.Services.Abstrakcja;

namespace Sklep.Services.Services
{
    public class CourseEditionService : BaseService, ICourseEditionService
    {
        public CourseEditionService(SklepDbContext context)
            : base(context)
        {
        }

        public async Task<IList<CourseEditionDto>> GetAllCourseEditions()
        {
            var editions = await GetBaseQuery()
                .OrderByDescending(courseEdition => courseEdition.Id)
                .ToListAsync();

            return editions.Select(MapCourseEditionDto).ToList();
        }

        public async Task<CourseEditionDto?> GetCourseEdition(int id)
        {
            var edition = await GetBaseQuery()
                .FirstOrDefaultAsync(courseEdition => courseEdition.Id == id);

            return edition is null ? null : MapCourseEditionDto(edition);
        }

        public async Task CreateCourseEdition(CreateCourseEditionRequest request)
        {
            await ValidateRequest(request);

            var utcNow = DateTime.UtcNow;
            var courseEdition = new CourseEdition
            {
                CourseId = request.CourseId,
                SemesterId = request.SemesterId,
                EditionCode = request.EditionCode.Trim(),
                IsActive = request.IsActive,
                Status = (CourseEditionStatus)request.Status,
                Price = request.Price,
                Capacity = request.Capacity,
                EnrollmentStartAt = request.EnrollmentStartAt,
                EnrollmentEndAt = request.EnrollmentEndAt,
                StartDate = request.StartDate,
                EndDate = request.EndDate,
                IsCertified = request.IsCertified,
                IsTranscriptAvailable = request.IsTranscriptAvailable,
                IsSubsidized = request.IsSubsidized,
                TotalDurationMinutes = request.TotalDurationMinutes,
                LectureDurationMinutes = request.LectureDurationMinutes,
                ExerciseDurationMinutes = request.ExerciseDurationMinutes,
                ProjectDurationMinutes = request.ProjectDurationMinutes,
                DefaultLocation = request.DefaultLocation.Trim(),
                DefaultDeliveryMode = request.DefaultDeliveryMode.Trim(),
                CreateDatetimeAt = utcNow,
                IsDeleted = false
            };

            ApplyLecturerAssignments(
                courseEdition,
                request.MainLecturerId,
                request.ExerciseLecturerId,
                request.ProjectSupervisorId,
                utcNow);

            _context.CourseEditions.Add(courseEdition);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateCourseEdition(UpdateCourseEditionRequest request)
        {
            await ValidateRequest(request, request.Id);

            var courseEdition = await _context.CourseEditions
                .Include(item => item.LecturerAssignments)
                .FirstOrDefaultAsync(item => item.Id == request.Id && !item.IsDeleted);

            if (courseEdition is null)
            {
                return;
            }

            var utcNow = DateTime.UtcNow;
            courseEdition.CourseId = request.CourseId;
            courseEdition.SemesterId = request.SemesterId;
            courseEdition.EditionCode = request.EditionCode.Trim();
            courseEdition.IsActive = request.IsActive;
            courseEdition.Status = (CourseEditionStatus)request.Status;
            courseEdition.Price = request.Price;
            courseEdition.Capacity = request.Capacity;
            courseEdition.EnrollmentStartAt = request.EnrollmentStartAt;
            courseEdition.EnrollmentEndAt = request.EnrollmentEndAt;
            courseEdition.StartDate = request.StartDate;
            courseEdition.EndDate = request.EndDate;
            courseEdition.IsCertified = request.IsCertified;
            courseEdition.IsTranscriptAvailable = request.IsTranscriptAvailable;
            courseEdition.IsSubsidized = request.IsSubsidized;
            courseEdition.TotalDurationMinutes = request.TotalDurationMinutes;
            courseEdition.LectureDurationMinutes = request.LectureDurationMinutes;
            courseEdition.ExerciseDurationMinutes = request.ExerciseDurationMinutes;
            courseEdition.ProjectDurationMinutes = request.ProjectDurationMinutes;
            courseEdition.DefaultLocation = request.DefaultLocation.Trim();
            courseEdition.DefaultDeliveryMode = request.DefaultDeliveryMode.Trim();
            courseEdition.EditDatetimeAt = utcNow;

            ApplyLecturerAssignments(
                courseEdition,
                request.MainLecturerId,
                request.ExerciseLecturerId,
                request.ProjectSupervisorId,
                utcNow);

            await _context.SaveChangesAsync();
        }

        public async Task DeleteCourseEdition(int id)
        {
            var courseEdition = await _context.CourseEditions
                .Include(item => item.OrderItems)
                .Include(item => item.Enrollments)
                .Include(item => item.Meetings)
                .Include(item => item.LecturerAssignments)
                .FirstOrDefaultAsync(item => item.Id == id && !item.IsDeleted);

            if (courseEdition is null)
            {
                return;
            }

            if (courseEdition.OrderItems.Any(item => !item.IsDeleted))
            {
                throw new InvalidOperationException(
                    "Nie mozna usunac wydania kursu, ktore posiada pozycje zamowien.");
            }

            if (courseEdition.Enrollments.Any(item => !item.IsDeleted))
            {
                throw new InvalidOperationException(
                    "Nie mozna usunac wydania kursu, ktore posiada aktywne zapisy.");
            }

            var utcNow = DateTime.UtcNow;
            courseEdition.IsDeleted = true;
            courseEdition.DeleteDatetimeAt = utcNow;

            foreach (var assignment in courseEdition.LecturerAssignments.Where(item => !item.IsDeleted))
            {
                assignment.IsDeleted = true;
                assignment.DeleteDatetimeAt = utcNow;
                assignment.EditDatetimeAt = utcNow;
            }

            foreach (var meeting in courseEdition.Meetings.Where(item => !item.IsDeleted))
            {
                meeting.IsDeleted = true;
                meeting.DeleteDatetimeAt = utcNow;
                meeting.EditDatetimeAt = utcNow;
            }

            await _context.SaveChangesAsync();
        }

        private IQueryable<CourseEdition> GetBaseQuery()
        {
            return _context.CourseEditions
                .AsNoTracking()
                .Where(courseEdition => !courseEdition.IsDeleted)
                .Include(courseEdition => courseEdition.Course)
                .Include(courseEdition => courseEdition.Semester)
                .Include(courseEdition => courseEdition.LecturerAssignments.Where(item => !item.IsDeleted))
                    .ThenInclude(assignment => assignment.Lecturer)
                .Include(courseEdition => courseEdition.Meetings.Where(item => !item.IsDeleted))
                .Include(courseEdition => courseEdition.OrderItems.Where(item => !item.IsDeleted))
                .Include(courseEdition => courseEdition.Enrollments.Where(item => !item.IsDeleted));
        }

        private async Task ValidateRequest(CreateCourseEditionRequest request, int? courseEditionId = null)
        {
            if (request.CourseId <= 0)
            {
                throw new InvalidOperationException("Kurs jest wymagany.");
            }

            if (request.SemesterId <= 0)
            {
                throw new InvalidOperationException("Semestr jest wymagany.");
            }

            if (request.MainLecturerId <= 0)
            {
                throw new InvalidOperationException("Glowny prowadzacy jest wymagany.");
            }

            if (!Enum.IsDefined(typeof(CourseEditionStatus), request.Status))
            {
                throw new InvalidOperationException("Wybrany status wydania kursu jest nieprawidlowy.");
            }

            if (string.IsNullOrWhiteSpace(request.EditionCode))
            {
                throw new InvalidOperationException("Kod wydania kursu jest wymagany.");
            }

            if (request.Price < 0m)
            {
                throw new InvalidOperationException("Cena wydania kursu nie moze byc ujemna.");
            }

            if (request.Capacity <= 0)
            {
                throw new InvalidOperationException("Limit miejsc musi byc wiekszy od zera.");
            }

            if (request.StartDate > request.EndDate)
            {
                throw new InvalidOperationException("Data rozpoczecia nie moze byc pozniejsza niz data zakonczenia.");
            }

            if (request.EnrollmentStartAt.HasValue &&
                request.EnrollmentEndAt.HasValue &&
                request.EnrollmentStartAt > request.EnrollmentEndAt)
            {
                throw new InvalidOperationException("Okno zapisow jest nieprawidlowe.");
            }

            if (request.TotalDurationMinutes < 0 ||
                request.LectureDurationMinutes < 0 ||
                request.ExerciseDurationMinutes < 0 ||
                request.ProjectDurationMinutes < 0)
            {
                throw new InvalidOperationException("Czasy trwania nie moga byc ujemne.");
            }

            if (request.TotalDurationMinutes !=
                request.LectureDurationMinutes +
                request.ExerciseDurationMinutes +
                request.ProjectDurationMinutes)
            {
                throw new InvalidOperationException(
                    "Laczny czas musi byc rowny sumie wykladow, cwiczen i projektu.");
            }

            if (!await _context.Courses.AnyAsync(item => item.Id == request.CourseId && !item.IsDeleted))
            {
                throw new InvalidOperationException("Wybrany kurs nie istnieje.");
            }

            if (!await _context.Semesters.AnyAsync(item => item.Id == request.SemesterId && !item.IsDeleted))
            {
                throw new InvalidOperationException("Wybrany semestr nie istnieje.");
            }

            var lecturerIds = new[]
            {
                request.MainLecturerId,
                request.ExerciseLecturerId,
                request.ProjectSupervisorId
            }
                .Where(item => item.HasValue)
                .Select(item => item!.Value)
                .Distinct()
                .ToList();

            var existingLecturerCount = await _context.Lecturers
                .CountAsync(item => lecturerIds.Contains(item.Id) && !item.IsDeleted);

            if (existingLecturerCount != lecturerIds.Count)
            {
                throw new InvalidOperationException("Jeden z wybranych prowadzacych nie istnieje.");
            }

            var editionCode = request.EditionCode.Trim();
            var codeExists = await _context.CourseEditions
                .AnyAsync(item =>
                    item.EditionCode == editionCode &&
                    !item.IsDeleted &&
                    (!courseEditionId.HasValue || item.Id != courseEditionId.Value));

            if (codeExists)
            {
                throw new InvalidOperationException("Kod wydania kursu musi byc unikalny.");
            }
        }

        private static void ApplyLecturerAssignments(
            CourseEdition courseEdition,
            int mainLecturerId,
            int? exerciseLecturerId,
            int? projectSupervisorId,
            DateTime utcNow)
        {
            ApplyLecturerAssignment(courseEdition, LecturerRoleType.MainLecturer, mainLecturerId, utcNow);
            ApplyLecturerAssignment(courseEdition, LecturerRoleType.ExerciseLecturer, exerciseLecturerId, utcNow);
            ApplyLecturerAssignment(courseEdition, LecturerRoleType.ProjectSupervisor, projectSupervisorId, utcNow);
        }

        private static void ApplyLecturerAssignment(
            CourseEdition courseEdition,
            LecturerRoleType roleType,
            int? lecturerId,
            DateTime utcNow)
        {
            var currentAssignment = courseEdition.LecturerAssignments
                .FirstOrDefault(item => item.RoleType == roleType && !item.IsDeleted);

            if (lecturerId.HasValue && lecturerId.Value > 0)
            {
                if (currentAssignment is null)
                {
                    courseEdition.LecturerAssignments.Add(new CourseEditionLecturer
                    {
                        LecturerId = lecturerId.Value,
                        RoleType = roleType,
                        CreateDatetimeAt = utcNow,
                        IsDeleted = false
                    });

                    return;
                }

                currentAssignment.LecturerId = lecturerId.Value;
                currentAssignment.EditDatetimeAt = utcNow;
                return;
            }

            if (currentAssignment is null)
            {
                return;
            }

            currentAssignment.IsDeleted = true;
            currentAssignment.DeleteDatetimeAt = utcNow;
            currentAssignment.EditDatetimeAt = utcNow;
        }

        private static CourseEditionDto MapCourseEditionDto(CourseEdition courseEdition)
        {
            var mainLecturer = GetLecturerAssignment(courseEdition, LecturerRoleType.MainLecturer);
            var exerciseLecturer = GetLecturerAssignment(courseEdition, LecturerRoleType.ExerciseLecturer);
            var projectSupervisor = GetLecturerAssignment(courseEdition, LecturerRoleType.ProjectSupervisor);

            return new CourseEditionDto
            {
                Id = courseEdition.Id,
                CourseId = courseEdition.CourseId,
                CourseCode = courseEdition.Course?.Code ?? string.Empty,
                CourseTitle = courseEdition.Course?.Title ?? string.Empty,
                SemesterId = courseEdition.SemesterId,
                EditionCode = courseEdition.EditionCode,
                SemesterName = courseEdition.Semester?.Name ?? string.Empty,
                MainLecturerId = mainLecturer?.LecturerId,
                MainLecturerFullName = BuildLecturerFullName(mainLecturer?.Lecturer),
                ExerciseLecturerId = exerciseLecturer?.LecturerId,
                ExerciseLecturerFullName = BuildLecturerFullName(exerciseLecturer?.Lecturer),
                ProjectSupervisorId = projectSupervisor?.LecturerId,
                ProjectSupervisorFullName = BuildLecturerFullName(projectSupervisor?.Lecturer),
                Price = courseEdition.Price,
                Capacity = courseEdition.Capacity,
                EnrollmentStartAt = courseEdition.EnrollmentStartAt,
                EnrollmentEndAt = courseEdition.EnrollmentEndAt,
                DefaultDeliveryMode = courseEdition.DefaultDeliveryMode,
                DefaultLocation = courseEdition.DefaultLocation,
                StartDate = courseEdition.StartDate,
                EndDate = courseEdition.EndDate,
                IsActive = courseEdition.IsActive,
                Status = (int)courseEdition.Status,
                StatusLabel = GetCourseEditionStatusLabel(courseEdition.Status),
                IsCertified = courseEdition.IsCertified,
                IsTranscriptAvailable = courseEdition.IsTranscriptAvailable,
                IsSubsidized = courseEdition.IsSubsidized,
                TotalDurationMinutes = courseEdition.TotalDurationMinutes,
                LectureDurationMinutes = courseEdition.LectureDurationMinutes,
                ExerciseDurationMinutes = courseEdition.ExerciseDurationMinutes,
                ProjectDurationMinutes = courseEdition.ProjectDurationMinutes,
                MeetingCount = courseEdition.Meetings.Count,
                OrderItemCount = courseEdition.OrderItems.Count,
                EnrollmentCount = courseEdition.Enrollments.Count
            };
        }

        private static CourseEditionLecturer? GetLecturerAssignment(
            CourseEdition courseEdition,
            LecturerRoleType roleType)
        {
            return courseEdition.LecturerAssignments
                .FirstOrDefault(item => item.RoleType == roleType && !item.IsDeleted);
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

        private static string GetCourseEditionStatusLabel(CourseEditionStatus status)
        {
            return status switch
            {
                CourseEditionStatus.Draft => "Szkic",
                CourseEditionStatus.Published => "Opublikowane",
                CourseEditionStatus.EnrollmentOpen => "Zapisy otwarte",
                CourseEditionStatus.EnrollmentClosed => "Zapisy zamkniete",
                CourseEditionStatus.InProgress => "W trakcie",
                CourseEditionStatus.Completed => "Zakonczone",
                CourseEditionStatus.Archived => "Archiwalne",
                CourseEditionStatus.Cancelled => "Anulowane",
                _ => "Nieznany"
            };
        }
    }
}
