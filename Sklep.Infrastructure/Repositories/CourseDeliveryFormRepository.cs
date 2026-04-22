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
    public CourseDeliveryFormRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<CourseDeliveryFormDto>> GetAllAsync()
    {
        return await Context.CourseDeliveryForms
            .AsNoTracking()
            .OrderBy(item => item.Name)
            .Select(item => new CourseDeliveryFormDto
            {
                Id = item.Id,
                Name = item.Name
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
                Name = item.Name
            })
            .FirstOrDefaultAsync();
    }

    public async Task CreateAsync(CreateCourseDeliveryFormRequest request)
    {
        Context.CourseDeliveryForms.Add(new CourseDeliveryForm
        {
            Name = request.Name.Trim()
        });

        await Context.SaveChangesAsync();
    }

    public async Task UpdateAsync(UpdateCourseDeliveryFormRequest request)
    {
        var item = await Context.CourseDeliveryForms
            .FirstOrDefaultAsync(courseDeliveryForm => courseDeliveryForm.Id == request.Id);

        if (item is null)
        {
            return;
        }

        item.Name = request.Name.Trim();
        await Context.SaveChangesAsync();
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
                "Nie moĹĽna usunÄ…Ä‡ formy realizacji przypisanej do kursĂłw.");
        }

        item.IsDeleted = true;
        await Context.SaveChangesAsync();
    }
}
