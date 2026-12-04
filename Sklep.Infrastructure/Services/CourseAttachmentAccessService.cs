using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Auth;
using Sklep.Models.DTO.CourseAttachments;

namespace Sklep.Infrastructure.Services;

public class CourseAttachmentAccessService : ICourseAttachmentAccessService
{
    private readonly SklepDbContext _context;
    private readonly ICourseAttachmentStorageService _storageService;
    private readonly IPortalStudentGradeRepository _studentGradeRepository;
    private readonly IPortalLecturerGradeRepository _lecturerGradeRepository;

    public CourseAttachmentAccessService(
        SklepDbContext context,
        ICourseAttachmentStorageService storageService,
        IPortalStudentGradeRepository studentGradeRepository,
        IPortalLecturerGradeRepository lecturerGradeRepository)
    {
        _context = context;
        _storageService = storageService;
        _studentGradeRepository = studentGradeRepository;
        _lecturerGradeRepository = lecturerGradeRepository;
    }

    public async Task<bool> CanAccessAttachmentAsync(
        string userId,
        string portalZone,
        string attachmentUrl,
        CancellationToken cancellationToken = default)
    {
        var parsedPath = _storageService.TryParsePublicUrl(attachmentUrl);
        if (parsedPath is null)
        {
            return false;
        }

        if (!await AttachmentRecordExistsAsync(parsedPath, attachmentUrl, cancellationToken))
        {
            return false;
        }

        return portalZone switch
        {
            PortalZoneNames.Student => await CanStudentAccessAsync(userId, parsedPath, attachmentUrl, cancellationToken),
            PortalZoneNames.Employee => await _lecturerGradeRepository.LecturerHasAccessToCourseAsync(
                userId,
                parsedPath.CourseId),
            _ => false
        };
    }

    private async Task<bool> CanStudentAccessAsync(
        string userId,
        CourseAttachmentPathDto parsedPath,
        string attachmentUrl,
        CancellationToken cancellationToken)
    {
        if (!await _studentGradeRepository.StudentHasAccessToCourseAsync(userId, parsedPath.CourseId))
        {
            return false;
        }

        if (parsedPath.Category.Equals("materials", StringComparison.OrdinalIgnoreCase))
        {
            return await _context.CourseDeliveryMaterials
                .AsNoTracking()
                .AnyAsync(
                    material =>
                        !material.IsDeleted &&
                        material.Id == parsedPath.EntityId &&
                        material.CourseId == parsedPath.CourseId &&
                        material.AttachmentUrl == attachmentUrl &&
                        material.IsPublished,
                    cancellationToken);
        }

        if (!parsedPath.Category.Equals("task-submissions", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        return await _context.CourseTaskSubmissionAttachments
            .AsNoTracking()
            .AnyAsync(
                attachment =>
                    !attachment.IsDeleted &&
                    attachment.AttachmentUrl == attachmentUrl &&
                    attachment.CourseTaskSubmissionId == parsedPath.EntityId &&
                    attachment.CourseTaskSubmission != null &&
                    !attachment.CourseTaskSubmission.IsDeleted &&
                    attachment.CourseTaskSubmission.CourseGroupMember != null &&
                    !attachment.CourseTaskSubmission.CourseGroupMember.IsDeleted &&
                    attachment.CourseTaskSubmission.CourseGroupMember.IsActive &&
                    (
                        (attachment.CourseTaskSubmission.CourseGroupMember.StudentProfile != null &&
                         !attachment.CourseTaskSubmission.CourseGroupMember.StudentProfile.IsDeleted &&
                         (attachment.CourseTaskSubmission.CourseGroupMember.StudentProfile.UserId == userId ||
                          attachment.CourseTaskSubmission.CourseGroupMember.StudentProfile.PortalCustomerUserId == userId)) ||
                        (attachment.CourseTaskSubmission.CourseGroupMember.Enrollment != null &&
                         !attachment.CourseTaskSubmission.CourseGroupMember.Enrollment.IsDeleted &&
                         attachment.CourseTaskSubmission.CourseGroupMember.Enrollment.UserId == userId)),
                cancellationToken);
    }

    private async Task<bool> AttachmentRecordExistsAsync(
        CourseAttachmentPathDto parsedPath,
        string attachmentUrl,
        CancellationToken cancellationToken)
    {
        return parsedPath.Category.ToLowerInvariant() switch
        {
            "tasks" => await _context.CourseTasks
                .AsNoTracking()
                .AnyAsync(
                    task =>
                        !task.IsDeleted &&
                        task.Id == parsedPath.EntityId &&
                        task.CourseId == parsedPath.CourseId &&
                        task.AttachmentUrl == attachmentUrl,
                    cancellationToken),
            "tests" => await _context.CourseTests
                .AsNoTracking()
                .AnyAsync(
                    test =>
                        !test.IsDeleted &&
                        test.Id == parsedPath.EntityId &&
                        test.CourseId == parsedPath.CourseId &&
                        test.AttachmentUrl == attachmentUrl,
                    cancellationToken),
            "task-submissions" => await _context.CourseTaskSubmissionAttachments
                .AsNoTracking()
                .AnyAsync(
                    attachment =>
                        !attachment.IsDeleted &&
                        attachment.AttachmentUrl == attachmentUrl &&
                        attachment.CourseTaskSubmissionId == parsedPath.EntityId &&
                        attachment.CourseTaskSubmission != null &&
                        !attachment.CourseTaskSubmission.IsDeleted &&
                        attachment.CourseTaskSubmission.CourseTask != null &&
                        !attachment.CourseTaskSubmission.CourseTask.IsDeleted &&
                        attachment.CourseTaskSubmission.CourseTask.CourseId == parsedPath.CourseId,
                    cancellationToken),
            "materials" => await _context.CourseDeliveryMaterials
                .AsNoTracking()
                .AnyAsync(
                    material =>
                        !material.IsDeleted &&
                        material.Id == parsedPath.EntityId &&
                        material.CourseId == parsedPath.CourseId &&
                        material.AttachmentUrl == attachmentUrl,
                    cancellationToken),
            _ => false
        };
    }
}
