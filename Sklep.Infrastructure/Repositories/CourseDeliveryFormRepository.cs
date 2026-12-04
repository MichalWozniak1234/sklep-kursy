using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.CourseDeliveryForms;
using Sklep.Models.Requests.CourseDeliveryForms;

namespace Sklep.Infrastructure.Repositories;

public class CourseDeliveryFormRepository : BaseRepository, ICourseDeliveryFormRepository
{
    public CourseDeliveryFormRepository(SklepDbContext context) : base(context)
    {
    }

    public async Task<IList<CourseDeliveryFormDto>> GetAllAsync()
    {
        return await Context.CourseDeliveryForms
            .AsNoTracking()
            .OrderBy(item => item.Name)
            .Select(item => new CourseDeliveryFormDto
            {
                Id = item.Id,
                Name = item.Name,
                HourlyRate = item.HourlyRate
            })
            .ToListAsync();
    }

    public async Task<CourseDeliveryFormDto?> GetByIdAsync(int id)
    {
        return await Context.CourseDeliveryForms
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new CourseDeliveryFormDto
            {
                Id = item.Id,
                Name = item.Name,
                HourlyRate = item.HourlyRate
            })
            .FirstOrDefaultAsync();
    }

    public async Task<CourseDeliveryFormDto> CreateAsync(CreateCourseDeliveryFormRequest request)
    {
        ValidateRequest(request);

        var courseDeliveryForm = new CourseDeliveryForm
        {
            Name = request.Name.Trim(),
            HourlyRate = request.HourlyRate
        };

        Context.CourseDeliveryForms.Add(courseDeliveryForm);

        await Context.SaveChangesAsync();

        return await GetByIdAsync(courseDeliveryForm.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac zapisanej formy realizacji.");
    }

    public async Task<CourseDeliveryFormDto?> UpdateAsync(UpdateCourseDeliveryFormRequest request)
    {
        var item = await Context.CourseDeliveryForms
            .FirstOrDefaultAsync(courseDeliveryForm => courseDeliveryForm.Id == request.Id);

        if (item is null)
        {
            return null;
        }

        ValidateRequest(request);

        var hourlyRateChanged = item.HourlyRate != request.HourlyRate;

        item.Name = request.Name.Trim();
        item.HourlyRate = request.HourlyRate;

        if (hourlyRateChanged)
        {
            await RecalculateSubjectSuggestedPricesAsync(item.Id);
        }

        await Context.SaveChangesAsync();

        return await GetByIdAsync(item.Id);
    }

    public async Task DeleteAsync(int id)
    {
        var item = await Context.CourseDeliveryForms
            .Include(courseDeliveryForm => courseDeliveryForm.CourseDeliveries)
            .FirstOrDefaultAsync(courseDeliveryForm => courseDeliveryForm.Id == id);

        if (item is null)
        {
            return;
        }

        if (item.CourseDeliveries.Any(courseDelivery => !courseDelivery.IsDeleted))
        {
            throw new InvalidOperationException(
                "Nie można usunąć formy realizacji przypisanej do kursów.");
        }

        item.IsDeleted = true;
        await Context.SaveChangesAsync();
    }

    private static void ValidateRequest(CreateCourseDeliveryFormRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
        {
            throw new InvalidOperationException("Nazwa formy realizacji jest wymagana.");
        }

        if (request.HourlyRate < 0m)
        {
            throw new InvalidOperationException("Stawka godzinowa nie moze byc ujemna.");
        }
    }

    private async Task RecalculateSubjectSuggestedPricesAsync(int courseDeliveryFormId)
    {
        var subjects = await Context.Subjects
            .Include(subject => subject.Deliveries.Where(delivery => !delivery.IsDeleted))
                .ThenInclude(delivery => delivery.CourseDeliveryForm)
            .Where(subject => subject.Deliveries.Any(delivery =>
                delivery.CourseDeliveryFormId == courseDeliveryFormId &&
                !delivery.IsDeleted))
            .ToListAsync();

        foreach (var subject in subjects)
        {
            subject.SuggestedPrice = SubjectRepository.CalculateSuggestedPrice(
                subject.Deliveries
                    .Where(delivery => !delivery.IsDeleted)
                    .Select(delivery => (
                        delivery.DurationMinutes,
                        delivery.CourseDeliveryForm?.HourlyRate ?? 0m)));
        }
    }
}
