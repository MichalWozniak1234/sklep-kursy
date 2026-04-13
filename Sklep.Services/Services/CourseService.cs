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
                .Where(course => !course.IsDeleted)
                .Include(course => course.Category)
                .Include(course => course.Lecturer)
                .Select(course => new CourseDto
                {
                    Id = course.Id,
                    Code = course.Code,
                    Title = course.Title,
                    Description = course.Description,
                    Price = course.Price,
                    CategoryId = course.CategoryId,
                    CategoryName = course.Category != null ? course.Category.Name : string.Empty,
                    LecturerId = course.LecturerId,
                    LecturerFullName = course.Lecturer != null
                        ? course.Lecturer.FirstName + " " + course.Lecturer.LastName
                        : string.Empty
                })
                .ToListAsync();
        }

        public async Task<CourseDto?> GetCourse(int id)
        {
            return await _context.Courses
                .Where(course => !course.IsDeleted && course.Id == id)
                .Include(course => course.Category)
                .Include(course => course.Lecturer)
                .Select(course => new CourseDto
                {
                    Id = course.Id,
                    Code = course.Code,
                    Title = course.Title,
                    Description = course.Description,
                    Price = course.Price,
                    CategoryId = course.CategoryId,
                    CategoryName = course.Category != null ? course.Category.Name : string.Empty,
                    LecturerId = course.LecturerId,
                    LecturerFullName = course.Lecturer != null
                        ? course.Lecturer.FirstName + " " + course.Lecturer.LastName
                        : string.Empty
                })
                .FirstOrDefaultAsync();
        }

        public async Task CreateCourse(CreateCourseRequest request)
        {
            var course = new Course
            {
                Code = request.Code,
                Title = request.Title,
                Description = request.Description,
                Price = request.Price,
                CategoryId = request.CategoryId,
                LecturerId = request.LecturerId,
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

            courseFromDb.Code = request.Code;
            courseFromDb.Title = request.Title;
            courseFromDb.Description = request.Description;
            courseFromDb.Price = request.Price;
            courseFromDb.CategoryId = request.CategoryId;
            courseFromDb.LecturerId = request.LecturerId;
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

            course.IsDeleted = true;
            course.DeleteDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }
    }
}