using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Enrollments;
using Sklep.Models.Requests.Enrollments;
using Sklep.Services.Abstrakcja;

namespace Sklep.Services.Services
{
    public class EnrollmentService : BaseService, IEnrollmentService
    {
        public EnrollmentService(SklepDbContext context)
            : base(context)
        {
        }

        public async Task<IList<EnrollmentDto>> GetAllEnrollments()
        {
            var enrollments = await _context.Enrollments
                .AsNoTracking()
                .Where(enrollment => !enrollment.IsDeleted)
                .Include(enrollment => enrollment.User)
                    .ThenInclude(user => user!.BuyerProfile)
                .Include(enrollment => enrollment.CourseEdition)
                    .ThenInclude(courseEdition => courseEdition!.Course)
                .Include(enrollment => enrollment.CourseEdition)
                    .ThenInclude(courseEdition => courseEdition!.Semester)
                .Include(enrollment => enrollment.OrderItem)
                    .ThenInclude(orderItem => orderItem!.Order)
                .OrderByDescending(enrollment => enrollment.ActivatedAt)
                .ThenByDescending(enrollment => enrollment.Id)
                .ToListAsync();

            return enrollments.Select(MapEnrollmentDto).ToList();
        }

        public async Task<EnrollmentDto?> GetEnrollment(int id)
        {
            var enrollment = await _context.Enrollments
                .AsNoTracking()
                .Where(enrollment => !enrollment.IsDeleted && enrollment.Id == id)
                .Include(enrollment => enrollment.User)
                    .ThenInclude(user => user!.BuyerProfile)
                .Include(enrollment => enrollment.CourseEdition)
                    .ThenInclude(courseEdition => courseEdition!.Course)
                .Include(enrollment => enrollment.CourseEdition)
                    .ThenInclude(courseEdition => courseEdition!.Semester)
                .Include(enrollment => enrollment.OrderItem)
                    .ThenInclude(orderItem => orderItem!.Order)
                .FirstOrDefaultAsync();

            return enrollment is null ? null : MapEnrollmentDto(enrollment);
        }

        public async Task UpdateEnrollmentStatus(UpdateEnrollmentStatusRequest request)
        {
            var enrollment = await _context.Enrollments
                .FirstOrDefaultAsync(item => item.Id == request.Id && !item.IsDeleted);

            if (enrollment is null)
            {
                return;
            }

            if (!Enum.IsDefined(typeof(EnrollmentStatus), request.Status))
            {
                throw new InvalidOperationException("Wybrany status zapisu jest nieprawidlowy.");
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

            enrollment.EditDatetimeAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }

        private static EnrollmentDto MapEnrollmentDto(Enrollment enrollment)
        {
            return new EnrollmentDto
            {
                Id = enrollment.Id,
                UserId = enrollment.UserId,
                BuyerProfileId = enrollment.User?.BuyerProfile?.Id ?? 0,
                BuyerFullName = BuildBuyerFullName(enrollment.User?.BuyerProfile),
                BuyerEmail = enrollment.User?.Email ?? string.Empty,
                CourseEditionId = enrollment.CourseEditionId,
                CourseEditionCode = enrollment.CourseEdition?.EditionCode ?? string.Empty,
                CourseId = enrollment.CourseEdition?.CourseId ?? 0,
                CourseCode = enrollment.CourseEdition?.Course?.Code ?? string.Empty,
                CourseTitle = enrollment.CourseEdition?.Course?.Title ?? string.Empty,
                SemesterName = enrollment.CourseEdition?.Semester?.Name ?? string.Empty,
                OrderItemId = enrollment.OrderItemId,
                OrderNumber = enrollment.OrderItem?.Order?.OrderNumber ?? string.Empty,
                Status = (int)enrollment.Status,
                StatusLabel = GetEnrollmentStatusLabel(enrollment.Status),
                ProgressPercentage = enrollment.ProgressPercentage,
                ActivatedAt = enrollment.ActivatedAt,
                CompletedAt = enrollment.CompletedAt,
                ExpiresAt = enrollment.ExpiresAt,
                CreateDatetimeAt = enrollment.CreateDatetimeAt
            };
        }

        private static string BuildBuyerFullName(BuyerProfile? buyer)
        {
            if (buyer is null)
            {
                return string.Empty;
            }

            return string.Join(
                " ",
                new[] { buyer.FirstName, buyer.MiddleName, buyer.LastName }
                    .Where(value => !string.IsNullOrWhiteSpace(value))
                    .Select(value => value.Trim()));
        }

        private static string GetEnrollmentStatusLabel(EnrollmentStatus status)
        {
            return status switch
            {
                EnrollmentStatus.Active => "Aktywny",
                EnrollmentStatus.Completed => "Ukonczony",
                EnrollmentStatus.Blocked => "Zablokowany",
                EnrollmentStatus.Expired => "Wygasly",
                EnrollmentStatus.Cancelled => "Anulowany",
                _ => "Nieznany"
            };
        }
    }
}
