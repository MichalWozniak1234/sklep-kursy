using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Subject;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Subject;

using Sklep.Models;

namespace Sklep.Infrastructure.Repositories;

public class SubjectRepository : BaseRepository, ISubjectRepository
{
    private readonly IScheduleSettingsProvider _scheduleSettingsProvider;

    public SubjectRepository(
        SklepDbContext context,
        IScheduleSettingsProvider scheduleSettingsProvider) : base(context)
    {
        _scheduleSettingsProvider = scheduleSettingsProvider;
    }

    public async Task<PagedResult<SubjectListItemDto>> GetSubjectListAsync(SubjectListQuery query)
    {
        query.Normalize();

        var filtered = ApplySubjectListFilters(Context.Subjects.AsNoTracking(), query);
        var totalCount = await filtered.CountAsync();
        var items = await ApplySubjectListSort(filtered, query)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .Select(subject => new SubjectListItemDto
            {
                Id = subject.Id,
                Code = subject.Code,
                Title = subject.Title,
                CategoryId = subject.CategoryId,
                CategoryName = subject.Category != null ? subject.Category.Name : string.Empty,
                TotalDurationMinutes = subject.Deliveries.Sum(delivery => delivery.DurationMinutes),
                SuggestedPrice = subject.SuggestedPrice,
                CourseCount = subject.Courses.Count(course => !course.IsDeleted),
                ActiveCourseCount = subject.Courses.Count(course => !course.IsDeleted && course.IsActive)
            })
            .ToListAsync();

        return PagedResult<SubjectListItemDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    private static IQueryable<Subject> ApplySubjectListFilters(
        IQueryable<Subject> subjects,
        SubjectListQuery query)
    {
        var categoryIds = ParseCategoryIds(query.CategoryIds);
        if (categoryIds.Count > 0)
        {
            subjects = subjects.Where(subject => categoryIds.Contains(subject.CategoryId));
        }

        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length < 3)
        {
            return subjects;
        }

        return subjects.Where(subject =>
            subject.Code.Contains(search) ||
            subject.Title.Contains(search) ||
            (subject.Category != null && subject.Category.Name.Contains(search)));
    }

    private static IQueryable<Subject> ApplySubjectListSort(
        IQueryable<Subject> subjects,
        SubjectListQuery query)
    {
        var descending = !string.Equals(query.SortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        return query.SortKey.ToLowerInvariant() switch
        {
            "code" => descending
                ? subjects.OrderByDescending(subject => subject.Code)
                : subjects.OrderBy(subject => subject.Code),
            "title" => descending
                ? subjects.OrderByDescending(subject => subject.Title)
                : subjects.OrderBy(subject => subject.Title),
            "categoryname" => descending
                ? subjects.OrderByDescending(subject =>
                    subject.Category != null ? subject.Category.Name : string.Empty)
                : subjects.OrderBy(subject =>
                    subject.Category != null ? subject.Category.Name : string.Empty),
            "coursecount" => descending
                ? subjects.OrderByDescending(subject =>
                    subject.Courses.Count(course => !course.IsDeleted))
                : subjects.OrderBy(subject =>
                    subject.Courses.Count(course => !course.IsDeleted)),
            "activecoursecount" => descending
                ? subjects.OrderByDescending(subject =>
                    subject.Courses.Count(course => !course.IsDeleted && course.IsActive))
                : subjects.OrderBy(subject =>
                    subject.Courses.Count(course => !course.IsDeleted && course.IsActive)),
            _ => descending
                ? subjects.OrderByDescending(subject => subject.Id)
                : subjects.OrderBy(subject => subject.Id)
        };
    }

    private static List<int> ParseCategoryIds(string? rawValue)
    {
        if (string.IsNullOrWhiteSpace(rawValue))
        {
            return [];
        }

        return rawValue
            .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Select(value => int.TryParse(value, out var id) ? id : 0)
            .Where(id => id > 0)
            .Distinct()
            .ToList();
    }

    public async Task<IList<SubjectCourseSetupDto>> GetSubjectCourseSetupItemsAsync()
    {
        return await Context.Subjects
            .AsNoTracking()
            .OrderBy(subject => subject.Code)
            .Select(subject => new SubjectCourseSetupDto
            {
                Id = subject.Id,
                Code = subject.Code,
                Title = subject.Title,
                Description = subject.Description,
                CategoryId = subject.CategoryId,
                CategoryName = subject.Category != null ? subject.Category.Name : string.Empty,
                SuggestedPrice = subject.SuggestedPrice,
                Deliveries = subject.Deliveries
                    .OrderBy(delivery => delivery.SortOrder)
                    .Select(delivery => new SubjectDeliveryDto
                    {
                        Id = delivery.Id,
                        CourseDeliveryFormId = delivery.CourseDeliveryFormId,
                        CourseDeliveryFormName = delivery.CourseDeliveryForm != null
                            ? delivery.CourseDeliveryForm.Name
                            : string.Empty,
                        DurationMinutes = delivery.DurationMinutes,
                        RequiresComputerRoom = delivery.RequiresComputerRoom,
                        SortOrder = delivery.SortOrder
                    })
                    .ToList()
            })
            .ToListAsync();
    }

    public async Task<SubjectFormDto?> GetSubjectFormByIdAsync(int id)
    {
        return await Context.Subjects
            .AsNoTracking()
            .Where(subject => subject.Id == id)
            .Select(subject => new SubjectFormDto
            {
                Id = subject.Id,
                Code = subject.Code,
                Title = subject.Title,
                Description = subject.Description,
                CategoryId = subject.CategoryId,
                CategoryName = subject.Category != null ? subject.Category.Name : string.Empty,
                Deliveries = subject.Deliveries
                    .OrderBy(delivery => delivery.SortOrder)
                    .Select(delivery => new SubjectDeliveryDto
                    {
                        Id = delivery.Id,
                        CourseDeliveryFormId = delivery.CourseDeliveryFormId,
                        CourseDeliveryFormName = delivery.CourseDeliveryForm != null
                            ? delivery.CourseDeliveryForm.Name
                            : string.Empty,
                        DurationMinutes = delivery.DurationMinutes,
                        RequiresComputerRoom = delivery.RequiresComputerRoom,
                        SortOrder = delivery.SortOrder
                    })
                    .ToList(),
                TotalDurationMinutes = subject.Deliveries.Sum(delivery => delivery.DurationMinutes),
                SuggestedPrice = subject.SuggestedPrice,
                Ects = subject.Ects,
                CourseCount = subject.Courses.Count(course => !course.IsDeleted),
                ActiveCourseCount = subject.Courses.Count(course => !course.IsDeleted && course.IsActive)
            })
            .FirstOrDefaultAsync();
    }

    public async Task<SubjectFormDto> CreateSubjectAsync(CreateSubjectRequest request)
    {
        await ValidateRequestAsync(
            request.Code,
            request.Title,
            request.CategoryId,
            request.Deliveries);

        var subject = new Subject
        {
            Code = request.Code.Trim(),
            Title = request.Title.Trim(),
            Description = request.Description.Trim(),
            CategoryId = request.CategoryId,
            Ects = request.Ects
        };

        ApplyDeliveries(subject, request.Deliveries);
        subject.SuggestedPrice = await CalculateSuggestedPriceAsync(request.Deliveries);
        Context.Subjects.Add(subject);
        await Context.SaveChangesAsync();

        return await GetSubjectFormByIdAsync(subject.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac utworzonego przedmiotu.");
    }

    public async Task<SubjectFormDto?> UpdateSubjectAsync(UpdateSubjectRequest request)
    {
        await ValidateRequestAsync(
            request.Code,
            request.Title,
            request.CategoryId,
            request.Deliveries,
            request.Id);

        var subjectFromDb = await Context.Subjects
            .Include(subject => subject.Deliveries)
            .FirstOrDefaultAsync(subject => subject.Id == request.Id);

        if (subjectFromDb is null)
        {
            return null;
        }

        subjectFromDb.Code = request.Code.Trim();
        subjectFromDb.Title = request.Title.Trim();
        subjectFromDb.Description = request.Description.Trim();
        subjectFromDb.CategoryId = request.CategoryId;
        subjectFromDb.Ects = request.Ects;
        ApplyDeliveries(subjectFromDb, request.Deliveries);
        subjectFromDb.SuggestedPrice = await CalculateSuggestedPriceAsync(request.Deliveries);

        await Context.SaveChangesAsync();

        return await GetSubjectFormByIdAsync(subjectFromDb.Id);
    }

    public async Task DeleteSubjectAsync(int id)
    {
        var subject = await Context.Subjects
            .FirstOrDefaultAsync(item => item.Id == id);

        if (subject is null)
        {
            return;
        }

        var hasCourses = await Context.Courses
            .AnyAsync(course => course.SubjectId == id && !course.IsDeleted);

        if (hasCourses)
        {
            throw new InvalidOperationException(
                "Nie można usunąć przedmiotu, który posiada przypisane kursy.");
        }

        subject.IsDeleted = true;

        foreach (var delivery in await Context.SubjectDeliveries
                     .Where(item => item.SubjectId == id)
                     .ToListAsync())
        {
            delivery.IsDeleted = true;
        }

        await Context.SaveChangesAsync();
    }

    private async Task ValidateRequestAsync(
        string code,
        string title,
        int categoryId,
        IList<SubjectDeliveryRequest> deliveries,
        int? subjectId = null)
    {
        if (string.IsNullOrWhiteSpace(code))
        {
            throw new InvalidOperationException("Kod przedmiotu jest wymagany.");
        }

        if (string.IsNullOrWhiteSpace(title))
        {
            throw new InvalidOperationException("Nazwa przedmiotu jest wymagana.");
        }

        if (categoryId <= 0)
        {
            throw new InvalidOperationException("Kategoria przedmiotu jest wymagana.");
        }

        if (deliveries.Count == 0)
        {
            throw new InvalidOperationException("Dodaj przynajmniej jedna forme realizacji przedmiotu.");
        }

        if (deliveries.Any(delivery => delivery.CourseDeliveryFormId <= 0))
        {
            throw new InvalidOperationException("Jedna z form realizacji jest nieprawidlowa.");
        }

        if (deliveries.Any(delivery => delivery.DurationMinutes <= 0))
        {
            throw new InvalidOperationException("Kazda forma realizacji musi miec dodatnia liczbe minut.");
        }

        var distinctDeliveryFormIds = deliveries
            .Select(delivery => delivery.CourseDeliveryFormId)
            .Distinct()
            .ToList();

        if (distinctDeliveryFormIds.Count != deliveries.Count)
        {
            throw new InvalidOperationException("Ta sama forma realizacji moze wystapic tylko raz w przedmiocie.");
        }

        var categoryExists = await Context.Categories
            .AnyAsync(category => category.Id == categoryId && !category.IsDeleted);

        if (!categoryExists)
        {
            throw new InvalidOperationException("Wybrana kategoria nie istnieje.");
        }

        var existingDeliveryFormsCount = await Context.CourseDeliveryForms
            .CountAsync(form => distinctDeliveryFormIds.Contains(form.Id) && !form.IsDeleted);

        if (existingDeliveryFormsCount != distinctDeliveryFormIds.Count)
        {
            throw new InvalidOperationException("Jedna z wybranych form realizacji nie istnieje.");
        }

        var normalizedCode = code.Trim();
        var codeExists = await Context.Subjects
            .AnyAsync(subject =>
                subject.Code == normalizedCode &&
                !subject.IsDeleted &&
                (!subjectId.HasValue || subject.Id != subjectId.Value));

        if (codeExists)
        {
            throw new InvalidOperationException("Kod przedmiotu musi byc unikalny.");
        }

        if (subjectId.HasValue)
        {
            var requestedDeliveryIds = deliveries
                .Where(delivery => delivery.Id.HasValue)
                .Select(delivery => delivery.Id!.Value)
                .Distinct()
                .ToList();

            if (requestedDeliveryIds.Count > 0)
            {
                var existingDeliveryIds = await Context.SubjectDeliveries
                    .Where(delivery => delivery.SubjectId == subjectId.Value && requestedDeliveryIds.Contains(delivery.Id))
                    .Select(delivery => delivery.Id)
                    .ToListAsync();

                if (existingDeliveryIds.Count != requestedDeliveryIds.Count)
                {
                    throw new InvalidOperationException("Jedna z form realizacji nie nalezy do edytowanego przedmiotu.");
                }
            }
        }
    }

    private static void ApplyDeliveries(Subject subject, IEnumerable<SubjectDeliveryRequest> deliveries)
    {
        var normalizedDeliveries = deliveries
            .OrderBy(delivery => delivery.SortOrder)
            .Select((delivery, index) => new
            {
                delivery.Id,
                delivery.CourseDeliveryFormId,
                delivery.DurationMinutes,
                delivery.RequiresComputerRoom,
                SortOrder = index + 1
            })
            .ToList();

        var existingDeliveries = subject.Deliveries.ToDictionary(delivery => delivery.Id);
        var retainedDeliveryIds = new HashSet<int>();

        foreach (var delivery in normalizedDeliveries)
        {
            if (delivery.Id.HasValue && existingDeliveries.TryGetValue(delivery.Id.Value, out var existingDelivery))
            {
                existingDelivery.CourseDeliveryFormId = delivery.CourseDeliveryFormId;
                existingDelivery.DurationMinutes = delivery.DurationMinutes;
                existingDelivery.RequiresComputerRoom = delivery.RequiresComputerRoom;
                existingDelivery.SortOrder = delivery.SortOrder;
                existingDelivery.IsDeleted = false;
                retainedDeliveryIds.Add(existingDelivery.Id);
                continue;
            }

            subject.Deliveries.Add(new SubjectDelivery
            {
                CourseDeliveryFormId = delivery.CourseDeliveryFormId,
                DurationMinutes = delivery.DurationMinutes,
                RequiresComputerRoom = delivery.RequiresComputerRoom,
                SortOrder = delivery.SortOrder
            });
        }

        foreach (var existingDelivery in subject.Deliveries.Where(delivery => delivery.Id != 0 && !retainedDeliveryIds.Contains(delivery.Id)))
        {
            existingDelivery.IsDeleted = true;
        }
    }

    private async Task<decimal> CalculateSuggestedPriceAsync(IEnumerable<SubjectDeliveryRequest> deliveries)
    {
        var normalizedDeliveries = deliveries.ToList();
        var deliveryFormIds = normalizedDeliveries
            .Select(delivery => delivery.CourseDeliveryFormId)
            .Distinct()
            .ToList();

        var hourlyRates = await Context.CourseDeliveryForms
            .Where(form => deliveryFormIds.Contains(form.Id) && !form.IsDeleted)
            .ToDictionaryAsync(form => form.Id, form => form.HourlyRate);

        return CalculateSuggestedPrice(
            normalizedDeliveries.Select(delivery => (
                delivery.DurationMinutes,
                hourlyRates.GetValueOrDefault(delivery.CourseDeliveryFormId))));
    }

    internal static decimal CalculateSuggestedPrice(
        IEnumerable<(int DurationMinutes, decimal HourlyRate)> deliveries,
        int? lessonHourMinutes = null)
    {
        var suggestedPrice = deliveries.Sum(delivery =>
            LessonHourConstants.ToLessonHours(delivery.DurationMinutes, lessonHourMinutes) * delivery.HourlyRate);

        return Math.Round(suggestedPrice, 0, MidpointRounding.AwayFromZero);
    }
}
