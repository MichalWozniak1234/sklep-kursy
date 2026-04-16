using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Courses;
using Sklep.Models.Requests.Courses;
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
            return await _context.Courses
                .AsNoTracking()
                .Where(course => !course.IsDeleted)
                .Select(course => new CourseDto
                {
                    Id = course.Id,
                    Code = course.Code,
                    Title = course.Title,
                    Description = course.Description,
                    IsPromoted = course.IsPromoted,
                    CategoryId = course.CategoryId,
                    CategoryName = course.Category != null ? course.Category.Name : string.Empty,
                    EditionCount = course.Editions.Count(edition => !edition.IsDeleted),
                    ActiveEditionCount = course.Editions.Count(
                        edition => !edition.IsDeleted && edition.IsActive)
                })
                .ToListAsync();
        }

        public async Task<CourseDto?> GetCourse(int id)
        {
            return await _context.Courses
                .AsNoTracking()
                .Where(course => !course.IsDeleted && course.Id == id)
                .Select(course => new CourseDto
                {
                    Id = course.Id,
                    Code = course.Code,
                    Title = course.Title,
                    Description = course.Description,
                    IsPromoted = course.IsPromoted,
                    CategoryId = course.CategoryId,
                    CategoryName = course.Category != null ? course.Category.Name : string.Empty,
                    EditionCount = course.Editions.Count(edition => !edition.IsDeleted),
                    ActiveEditionCount = course.Editions.Count(
                        edition => !edition.IsDeleted && edition.IsActive)
                })
                .FirstOrDefaultAsync();
        }

        public async Task CreateCourse(CreateCourseRequest request)
        {
            var course = new Course
            {
                Code = request.Code.Trim(),
                Title = request.Title.Trim(),
                Description = request.Description.Trim(),
                IsPromoted = request.IsPromoted,
                CategoryId = request.CategoryId,
                CreateDatetimeAt = DateTime.UtcNow,
                IsDeleted = false
            };

            _context.Courses.Add(course);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateCourse(UpdateCourseRequest request)
        {
            var courseFromDb = await _context.Courses
                .FirstOrDefaultAsync(course => course.Id == request.Id && !course.IsDeleted);

            if (courseFromDb is null)
            {
                return;
            }

            courseFromDb.Code = request.Code.Trim();
            courseFromDb.Title = request.Title.Trim();
            courseFromDb.Description = request.Description.Trim();
            courseFromDb.IsPromoted = request.IsPromoted;
            courseFromDb.CategoryId = request.CategoryId;
            courseFromDb.EditDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }

        public async Task DeleteCourse(int id)
        {
            var course = await _context.Courses
                .FirstOrDefaultAsync(course => course.Id == id && !course.IsDeleted);

            if (course is null)
            {
                return;
            }

            var hasEditions = await _context.CourseEditions
                .AnyAsync(courseEdition => courseEdition.CourseId == id && !courseEdition.IsDeleted);

            if (hasEditions)
            {
                throw new InvalidOperationException(
                    "Nie mozna usunac kursu, ktory posiada przypisane wydania.");
            }

            course.IsDeleted = true;
            course.DeleteDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }
    }
}
