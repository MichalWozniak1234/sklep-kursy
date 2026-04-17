using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.CourseDeliveryForms;
using Sklep.Models.Requests.CourseDeliveryForms;
using Sklep.Services.Abstrakcja;

namespace Sklep.Services.Services
{
    public class CourseDeliveryFormService : BaseService, ICourseDeliveryFormService
    {
        public CourseDeliveryFormService(SklepDbContext context)
            : base(context)
        {
        }

        public async Task<IList<CourseDeliveryFormDto>> GetAllCourseDeliveryForms()
        {
            return await _context.CourseDeliveryForms
                .AsNoTracking()
                .Where(item => !item.IsDeleted)
                .OrderBy(item => item.Name)
                .Select(item => new CourseDeliveryFormDto
                {
                    Id = item.Id,
                    Name = item.Name
                })
                .ToListAsync();
        }

        public async Task<CourseDeliveryFormDto?> GetCourseDeliveryForm(int id)
        {
            return await _context.CourseDeliveryForms
                .AsNoTracking()
                .Where(item => !item.IsDeleted && item.Id == id)
                .Select(item => new CourseDeliveryFormDto
                {
                    Id = item.Id,
                    Name = item.Name
                })
                .FirstOrDefaultAsync();
        }

        public async Task CreateCourseDeliveryForm(CreateCourseDeliveryFormRequest request)
        {
            _context.CourseDeliveryForms.Add(new CourseDeliveryForm
            {
                Name = request.Name.Trim(),
                CreateDatetimeAt = DateTime.UtcNow,
                IsDeleted = false
            });

            await _context.SaveChangesAsync();
        }

        public async Task UpdateCourseDeliveryForm(UpdateCourseDeliveryFormRequest request)
        {
            var item = await _context.CourseDeliveryForms
                .FirstOrDefaultAsync(courseDeliveryForm =>
                    courseDeliveryForm.Id == request.Id && !courseDeliveryForm.IsDeleted);

            if (item is null)
            {
                return;
            }

            item.Name = request.Name.Trim();
            item.EditDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }

        public async Task DeleteCourseDeliveryForm(int id)
        {
            var item = await _context.CourseDeliveryForms
                .Include(courseDeliveryForm => courseDeliveryForm.CourseDeliveries)
                .FirstOrDefaultAsync(courseDeliveryForm =>
                    courseDeliveryForm.Id == id && !courseDeliveryForm.IsDeleted);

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
            item.DeleteDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }
    }
}
