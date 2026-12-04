using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models;
using Sklep.Models.DTO.CourseMaterials;
using Sklep.Models.Requests.LecturerCourses;

namespace Sklep.Infrastructure.Repositories;

public class PortalCourseMaterialRepository : BaseRepository, IPortalCourseMaterialRepository
{
    private readonly IPortalStudentGradeRepository _studentGradeRepository;
    private readonly IPortalLecturerGradeRepository _lecturerGradeRepository;

    public PortalCourseMaterialRepository(
        SklepDbContext context,
        IPortalStudentGradeRepository studentGradeRepository,
        IPortalLecturerGradeRepository lecturerGradeRepository) : base(context)
    {
        _studentGradeRepository = studentGradeRepository;
        _lecturerGradeRepository = lecturerGradeRepository;
    }

    public async Task<CourseDeliveryMaterialLibraryDto?> GetLibraryForStudentAsync(
        string userId,
        int courseId,
        int deliveryId)
    {
        if (!await _studentGradeRepository.StudentHasAccessToCourseAsync(userId, courseId) ||
            !await DeliveryBelongsToCourseAsync(courseId, deliveryId))
        {
            return null;
        }

        return await LoadLibraryAsync(courseId, deliveryId, publishedOnly: true);
    }

    public async Task<CourseDeliveryMaterialLibraryDto?> GetLibraryForLecturerAsync(
        string userId,
        int courseId,
        int deliveryId)
    {
        if (!await _lecturerGradeRepository.LecturerHasAccessToCourseAsync(userId, courseId) ||
            !await DeliveryBelongsToCourseAsync(courseId, deliveryId))
        {
            return null;
        }

        return await LoadLibraryAsync(courseId, deliveryId, publishedOnly: false);
    }

    public async Task<CourseDeliveryMaterialFolderDto?> CreateFolderAsync(
        string userId,
        int courseId,
        CreateCourseMaterialFolderRequest request)
    {
        if (!await CanLecturerManageDeliveryAsync(userId, courseId, request.CourseDeliveryId))
        {
            return null;
        }

        var name = CourseMaterialFolderRules.NormalizeName(request.Name);
        await EnsureFolderParentAsync(courseId, request.CourseDeliveryId, request.ParentFolderId);
        await EnsureFolderDepthAsync(courseId, request.CourseDeliveryId, request.ParentFolderId, null);

        var sortOrder = await NextFolderSortOrderAsync(courseId, request.CourseDeliveryId, request.ParentFolderId);
        var folder = new CourseDeliveryMaterialFolder
        {
            CourseId = courseId,
            CourseDeliveryId = request.CourseDeliveryId,
            ParentFolderId = request.ParentFolderId,
            Name = name,
            SortOrder = sortOrder
        };

        Context.CourseDeliveryMaterialFolders.Add(folder);
        await Context.SaveChangesAsync();
        return MapFolder(folder);
    }

    public async Task<CourseDeliveryMaterialFolderDto?> UpdateFolderAsync(
        string userId,
        int courseId,
        int folderId,
        UpdateCourseMaterialFolderRequest request)
    {
        var folder = await Context.CourseDeliveryMaterialFolders
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.Id == folderId &&
                item.CourseId == courseId);

        if (folder is null ||
            !await CanLecturerManageDeliveryAsync(userId, courseId, folder.CourseDeliveryId))
        {
            return null;
        }

        if (request.Name is not null)
        {
            folder.Name = CourseMaterialFolderRules.NormalizeName(request.Name);
        }

        if (request.MoveToRoot || request.ParentFolderId.HasValue)
        {
            var nextParentId = request.MoveToRoot ? null : request.ParentFolderId;
            if (nextParentId == folder.Id)
            {
                throw new InvalidOperationException("Folder nie może być swoim rodzicem.");
            }

            await EnsureFolderParentAsync(courseId, folder.CourseDeliveryId, nextParentId);
            var parents = await LoadFolderParentsAsync(courseId, folder.CourseDeliveryId);
            CourseMaterialFolderRules.EnsureNoCycle(parents, folder.Id, nextParentId);
            CourseMaterialFolderRules.EnsureDepth(
                CourseMaterialFolderRules.CountDepth(parents, nextParentId));
            folder.ParentFolderId = nextParentId;
        }

        if (request.SortOrder.HasValue && request.SortOrder.Value > 0)
        {
            folder.SortOrder = request.SortOrder.Value;
        }

        await Context.SaveChangesAsync();
        return MapFolder(folder);
    }

    public async Task<IList<string>?> DeleteFolderAsync(string userId, int courseId, int folderId)
    {
        var folder = await Context.CourseDeliveryMaterialFolders
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.Id == folderId &&
                item.CourseId == courseId);

        if (folder is null ||
            !await CanLecturerManageDeliveryAsync(userId, courseId, folder.CourseDeliveryId))
        {
            return null;
        }

        var folders = await Context.CourseDeliveryMaterialFolders
            .Where(item =>
                !item.IsDeleted &&
                item.CourseId == courseId &&
                item.CourseDeliveryId == folder.CourseDeliveryId)
            .Select(item => new { item.Id, item.ParentFolderId })
            .ToListAsync();

        var idsToDelete = CollectDescendantFolderIds(folders.ToDictionary(item => item.Id, item => item.ParentFolderId), folderId);
        var now = DateTime.UtcNow;
        var attachmentUrls = new List<string>();

        var childFolders = await Context.CourseDeliveryMaterialFolders
            .Where(item => !item.IsDeleted && idsToDelete.Contains(item.Id))
            .ToListAsync();

        foreach (var child in childFolders)
        {
            child.IsDeleted = true;
            child.DeleteDatetimeAt = now;
            child.DeletedByUserId = userId;
        }

        var materials = await Context.CourseDeliveryMaterials
            .Where(item =>
                !item.IsDeleted &&
                item.CourseId == courseId &&
                item.FolderId.HasValue &&
                idsToDelete.Contains(item.FolderId.Value))
            .ToListAsync();

        foreach (var material in materials)
        {
            if (!string.IsNullOrWhiteSpace(material.AttachmentUrl))
            {
                attachmentUrls.Add(material.AttachmentUrl);
            }

            material.IsDeleted = true;
            material.DeleteDatetimeAt = now;
            material.DeletedByUserId = userId;
        }

        await Context.SaveChangesAsync();
        return attachmentUrls;
    }

    public async Task<CourseDeliveryMaterialItemDto?> CreateMaterialAsync(
        string userId,
        int courseId,
        int deliveryId,
        int? folderId,
        string title)
    {
        if (!await CanLecturerManageDeliveryAsync(userId, courseId, deliveryId))
        {
            return null;
        }

        await EnsureFolderParentAsync(courseId, deliveryId, folderId);

        var sortOrder = await NextMaterialSortOrderAsync(courseId, deliveryId, folderId);
        var material = new CourseDeliveryMaterial
        {
            CourseId = courseId,
            CourseDeliveryId = deliveryId,
            FolderId = folderId,
            Title = string.IsNullOrWhiteSpace(title) ? "Materiał" : title.Trim(),
            SortOrder = sortOrder,
            IsPublished = true
        };

        Context.CourseDeliveryMaterials.Add(material);
        await Context.SaveChangesAsync();
        return MapMaterial(material);
    }

    public async Task<CourseDeliveryMaterialItemDto?> UpdateMaterialAsync(
        string userId,
        int courseId,
        int materialId,
        UpdateCourseMaterialRequest request)
    {
        var material = await Context.CourseDeliveryMaterials
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.Id == materialId &&
                item.CourseId == courseId);

        if (material is null ||
            !await CanLecturerManageDeliveryAsync(userId, courseId, material.CourseDeliveryId))
        {
            return null;
        }

        if (request.Title is not null)
        {
            var trimmed = request.Title.Trim();
            if (string.IsNullOrWhiteSpace(trimmed))
            {
                throw new InvalidOperationException("Tytuł materiału jest wymagany.");
            }

            material.Title = trimmed;
        }

        if (request.MoveToRoot || request.FolderId.HasValue)
        {
            var nextFolderId = request.MoveToRoot ? null : request.FolderId;
            await EnsureFolderParentAsync(courseId, material.CourseDeliveryId, nextFolderId);
            material.FolderId = nextFolderId;
        }

        if (request.SortOrder.HasValue && request.SortOrder.Value > 0)
        {
            material.SortOrder = request.SortOrder.Value;
        }

        if (request.IsPublished.HasValue)
        {
            material.IsPublished = request.IsPublished.Value;
        }

        await Context.SaveChangesAsync();
        return MapMaterial(material);
    }

    public async Task<CourseDeliveryMaterialItemDto?> UpdateMaterialAttachmentAsync(
        string userId,
        int courseId,
        int materialId,
        string attachmentUrl,
        string fileName)
    {
        var material = await Context.CourseDeliveryMaterials
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.Id == materialId &&
                item.CourseId == courseId);

        if (material is null ||
            !await CanLecturerManageDeliveryAsync(userId, courseId, material.CourseDeliveryId))
        {
            return null;
        }

        material.AttachmentUrl = attachmentUrl;
        material.FileName = fileName;
        if (string.IsNullOrWhiteSpace(material.Title) || material.Title == "Materiał")
        {
            material.Title = Path.GetFileNameWithoutExtension(fileName);
        }

        await Context.SaveChangesAsync();
        return MapMaterial(material);
    }

    public async Task<string?> DeleteMaterialAsync(string userId, int courseId, int materialId)
    {
        var material = await Context.CourseDeliveryMaterials
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.Id == materialId &&
                item.CourseId == courseId);

        if (material is null ||
            !await CanLecturerManageDeliveryAsync(userId, courseId, material.CourseDeliveryId))
        {
            return null;
        }

        var attachmentUrl = material.AttachmentUrl;
        material.IsDeleted = true;
        material.DeleteDatetimeAt = DateTime.UtcNow;
        material.DeletedByUserId = userId;
        await Context.SaveChangesAsync();
        return attachmentUrl ?? string.Empty;
    }

    private async Task<CourseDeliveryMaterialLibraryDto> LoadLibraryAsync(
        int courseId,
        int deliveryId,
        bool publishedOnly)
    {
        var delivery = await Context.CourseDeliveries
            .AsNoTracking()
            .Where(item => !item.IsDeleted && item.Id == deliveryId && item.CourseId == courseId)
            .Select(item => new
            {
                FormName = item.CourseDeliveryForm != null ? item.CourseDeliveryForm.Name : string.Empty,
                CourseTitle = item.Course != null && item.Course.Subject != null
                    ? item.Course.Subject.Title
                    : string.Empty,
                CourseCode = item.Course != null ? item.Course.Code : string.Empty
            })
            .FirstAsync();

        var folders = await Context.CourseDeliveryMaterialFolders
            .AsNoTracking()
            .Where(item =>
                !item.IsDeleted &&
                item.CourseId == courseId &&
                item.CourseDeliveryId == deliveryId)
            .OrderBy(item => item.SortOrder)
            .ThenBy(item => item.Name)
            .Select(item => new CourseDeliveryMaterialFolderDto
            {
                Id = item.Id,
                ParentFolderId = item.ParentFolderId,
                Name = item.Name,
                SortOrder = item.SortOrder
            })
            .ToListAsync();

        var materialsQuery = Context.CourseDeliveryMaterials
            .AsNoTracking()
            .Where(item =>
                !item.IsDeleted &&
                item.CourseId == courseId &&
                item.CourseDeliveryId == deliveryId);

        if (publishedOnly)
        {
            materialsQuery = materialsQuery.Where(item => item.IsPublished);
        }

        var materials = await materialsQuery
            .OrderBy(item => item.SortOrder)
            .ThenBy(item => item.Title)
            .ThenBy(item => item.Id)
            .Select(item => new CourseDeliveryMaterialItemDto
            {
                Id = item.Id,
                FolderId = item.FolderId,
                Title = item.Title,
                FileName = item.FileName,
                AttachmentUrl = item.AttachmentUrl,
                SortOrder = item.SortOrder,
                IsPublished = item.IsPublished,
                CreatedAt = item.CreateDatetimeAt
            })
            .ToListAsync();

        if (publishedOnly)
        {
            var visibleFolderIds = CollectVisibleFolderIds(folders, materials);
            folders = folders.Where(folder => visibleFolderIds.Contains(folder.Id)).ToList();
        }

        return new CourseDeliveryMaterialLibraryDto
        {
            CourseId = courseId,
            CourseDeliveryId = deliveryId,
            FormName = delivery.FormName,
            CourseTitle = delivery.CourseTitle,
            CourseCode = delivery.CourseCode,
            MaterialsCount = materials.Count(item => item.IsPublished),
            Folders = folders,
            Materials = materials
        };
    }

    private async Task<bool> CanLecturerManageDeliveryAsync(string userId, int courseId, int deliveryId) =>
        await _lecturerGradeRepository.LecturerHasAccessToCourseAsync(userId, courseId) &&
        await DeliveryBelongsToCourseAsync(courseId, deliveryId);

    private async Task<bool> DeliveryBelongsToCourseAsync(int courseId, int deliveryId) =>
        await Context.CourseDeliveries
            .AsNoTracking()
            .AnyAsync(delivery =>
                !delivery.IsDeleted &&
                delivery.Id == deliveryId &&
                delivery.CourseId == courseId);

    private async Task EnsureFolderParentAsync(int courseId, int deliveryId, int? folderId)
    {
        if (!folderId.HasValue)
        {
            return;
        }

        var exists = await Context.CourseDeliveryMaterialFolders
            .AsNoTracking()
            .AnyAsync(item =>
                !item.IsDeleted &&
                item.Id == folderId.Value &&
                item.CourseId == courseId &&
                item.CourseDeliveryId == deliveryId);

        if (!exists)
        {
            throw new InvalidOperationException("Folder nadrzędny nie należy do tej formy zajęć.");
        }
    }

    private async Task EnsureFolderDepthAsync(int courseId, int deliveryId, int? parentFolderId, int? movingFolderId)
    {
        var parents = await LoadFolderParentsAsync(courseId, deliveryId);
        if (movingFolderId.HasValue)
        {
            CourseMaterialFolderRules.EnsureNoCycle(parents, movingFolderId.Value, parentFolderId);
        }

        CourseMaterialFolderRules.EnsureDepth(CourseMaterialFolderRules.CountDepth(parents, parentFolderId));
    }

    private async Task<Dictionary<int, int?>> LoadFolderParentsAsync(int courseId, int deliveryId) =>
        await Context.CourseDeliveryMaterialFolders
            .AsNoTracking()
            .Where(item =>
                !item.IsDeleted &&
                item.CourseId == courseId &&
                item.CourseDeliveryId == deliveryId)
            .ToDictionaryAsync(item => item.Id, item => item.ParentFolderId);

    private async Task<int> NextFolderSortOrderAsync(int courseId, int deliveryId, int? parentFolderId)
    {
        var max = await Context.CourseDeliveryMaterialFolders
            .Where(item =>
                !item.IsDeleted &&
                item.CourseId == courseId &&
                item.CourseDeliveryId == deliveryId &&
                item.ParentFolderId == parentFolderId)
            .Select(item => (int?)item.SortOrder)
            .MaxAsync();
        return (max ?? 0) + 1;
    }

    private async Task<int> NextMaterialSortOrderAsync(int courseId, int deliveryId, int? folderId)
    {
        var max = await Context.CourseDeliveryMaterials
            .Where(item =>
                !item.IsDeleted &&
                item.CourseId == courseId &&
                item.CourseDeliveryId == deliveryId &&
                item.FolderId == folderId)
            .Select(item => (int?)item.SortOrder)
            .MaxAsync();
        return (max ?? 0) + 1;
    }

    private static HashSet<int> CollectDescendantFolderIds(
        IReadOnlyDictionary<int, int?> parentById,
        int rootId)
    {
        var ids = new HashSet<int> { rootId };
        var changed = true;
        while (changed)
        {
            changed = false;
            foreach (var pair in parentById)
            {
                if (pair.Value.HasValue && ids.Contains(pair.Value.Value) && ids.Add(pair.Key))
                {
                    changed = true;
                }
            }
        }

        return ids;
    }

    private static HashSet<int> CollectVisibleFolderIds(
        IList<CourseDeliveryMaterialFolderDto> folders,
        IList<CourseDeliveryMaterialItemDto> materials)
    {
        var parentById = folders.ToDictionary(folder => folder.Id, folder => folder.ParentFolderId);
        var ids = new HashSet<int>();
        foreach (var material in materials)
        {
            var current = material.FolderId;
            while (current.HasValue && ids.Add(current.Value))
            {
                current = parentById.TryGetValue(current.Value, out var parent) ? parent : null;
            }
        }

        return ids;
    }

    private static CourseDeliveryMaterialFolderDto MapFolder(CourseDeliveryMaterialFolder folder) =>
        new()
        {
            Id = folder.Id,
            ParentFolderId = folder.ParentFolderId,
            Name = folder.Name,
            SortOrder = folder.SortOrder
        };

    private static CourseDeliveryMaterialItemDto MapMaterial(CourseDeliveryMaterial material) =>
        new()
        {
            Id = material.Id,
            FolderId = material.FolderId,
            Title = material.Title,
            FileName = material.FileName,
            AttachmentUrl = material.AttachmentUrl,
            SortOrder = material.SortOrder,
            IsPublished = material.IsPublished,
            CreatedAt = material.CreateDatetimeAt
        };
}
