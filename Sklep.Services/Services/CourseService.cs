using Sklep.Interfaces.Services;
using Sklep.Services.Abstrakcja;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Sklep.Services.Services
{
    public class CourseService : BaseService, ICourseService
    {
        public CourseService(SklepDbContext context)
            : base(context)
        {
        }

        public async Task<IList<Course>> GetAllCourses()
        {
            return await _context.Courses
                .Include(c => c.Category)
                .Include(c => c.Lecturer)
                .ToListAsync();
        }

        public async Task<Course?> GetCourse(int id)
        {
            return await _context.Courses
                .Include(c => c.Category)
                .Include(c => c.Lecturer)
                .FirstOrDefaultAsync(c => c.Id == id);
        }

        public async Task AddCourse(Course course)
        {
            _context.Courses.Add(course);
            await _context.SaveChangesAsync();
        }

        public async Task EditCourse(Course course)
        {
            var courseFromDb = await _context.Courses.FirstOrDefaultAsync(c => c.Id == course.Id);
            if (courseFromDb is null)
            {
                return;
            }

            courseFromDb.Code = course.Code;
            courseFromDb.Title = course.Title;
            courseFromDb.Description = course.Description;
            courseFromDb.Price = course.Price;
            courseFromDb.CategoryId = course.CategoryId;
            courseFromDb.LecturerId = course.LecturerId;
            courseFromDb.EditDatetimeAt = System.DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }

        public async Task DeleteCourse(int id)
        {
            var course = await _context.Courses.FirstOrDefaultAsync(c => c.Id == id);
            if (course is null)
            {
                return;
            }

            // soft delete
            course.IsDeleted = true;
            course.DeleteDatetimeAt = System.DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }
    }
}
