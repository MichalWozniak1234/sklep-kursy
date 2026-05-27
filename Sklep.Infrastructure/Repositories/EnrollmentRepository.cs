using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Enrollments;
using Sklep.Models.Requests.Enrollments;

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

    public async Task<IList<EnrollmentListItemDto>> GetEnrollmentListAsync()
    {
        var enrollments = await Context.Enrollments
            .AsNoTracking()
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

        return enrollments.Select(MapEnrollmentListItemDto).ToList();
    }

    public async Task<IList<MyEnrollmentCourseListItemDto>> GetMyCoursesForStudentUserAsync(string studentUserId)
    {
        var studentProfile = await Context.StudentProfiles
            .AsNoTracking()
            .Where(profile =>
                !profile.IsDeleted &&
                (profile.UserId == studentUserId || profile.PortalCustomerUserId == studentUserId))
            .Select(profile => new
            {
                profile.UserId,
                profile.PortalCustomerUserId
            })
            .FirstOrDefaultAsync();

        if (studentProfile is null)
        {
            return Array.Empty<MyEnrollmentCourseListItemDto>();
        }

        var enrollmentOwnerUserIds = new[] { studentProfile.UserId, studentProfile.PortalCustomerUserId }
            .Where(userId => !string.IsNullOrWhiteSpace(userId))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        var enrollments = await Context.Enrollments
            .AsNoTracking()
            .Where(enrollment =>
                !enrollment.IsDeleted &&
                enrollmentOwnerUserIds.Contains(enrollment.UserId) &&
                (enrollment.Status == EnrollmentStatus.Active ||
                 enrollment.Status == EnrollmentStatus.Completed))
            .OrderByDescending(enrollment => enrollment.ActivatedAt)
            .Select(enrollment => new MyEnrollmentCourseListItemDto
            {
                EnrollmentId = enrollment.Id,
                CourseId = enrollment.CourseId,
                Title = enrollment.Course != null && enrollment.Course.Subject != null
                    ? enrollment.Course.Subject.Title
                    : string.Empty,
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
                ProgressPercentage = enrollment.ProgressPercentage
            })
            .ToListAsync();

        return enrollments;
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
