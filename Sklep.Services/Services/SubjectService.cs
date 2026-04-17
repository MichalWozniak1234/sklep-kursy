using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Subject;
using Sklep.Models.Requests.Subject;
using Sklep.Services.Abstrakcja;

namespace Sklep.Services.Services
{
    public class SubjectService : BaseService, ISubjectService
    {
        public SubjectService(SklepDbContext context)
            : base(context)
        {
        }

        public async Task<IList<SubjectDto>> GetAllSubjects()
        {
            return await _context.Subjects
                .AsNoTracking()
                .Where(subject => !subject.IsDeleted)
                .Select(subject => new SubjectDto
                {
                    Id = subject.Id,
                    Code = subject.Code,
                    Title = subject.Title,
                    Description = subject.Description,
                    IsPromoted = subject.IsPromoted,
                    CategoryId = subject.CategoryId,
                    CategoryName = subject.Category != null ? subject.Category.Name : string.Empty,
                    CourseCount = subject.Courses.Count(course => !course.IsDeleted),
                    ActiveCourseCount = subject.Courses.Count(
                        course => !course.IsDeleted && course.IsActive)
                })
                .ToListAsync();
        }

        public async Task<SubjectDto?> GetSubject(int id)
        {
            return await _context.Subjects
                .AsNoTracking()
                .Where(subject => !subject.IsDeleted && subject.Id == id)
                .Select(subject => new SubjectDto
                {
                    Id = subject.Id,
                    Code = subject.Code,
                    Title = subject.Title,
                    Description = subject.Description,
                    IsPromoted = subject.IsPromoted,
                    CategoryId = subject.CategoryId,
                    CategoryName = subject.Category != null ? subject.Category.Name : string.Empty,
                    CourseCount = subject.Courses.Count(course => !course.IsDeleted),
                    ActiveCourseCount = subject.Courses.Count(
                        course => !course.IsDeleted && course.IsActive)
                })
                .FirstOrDefaultAsync();
        }

        public async Task CreateSubject(CreateSubjectRequest request)
        {
            var subject = new Subject
            {
                Code = request.Code.Trim(),
                Title = request.Title.Trim(),
                Description = request.Description.Trim(),
                IsPromoted = request.IsPromoted,
                CategoryId = request.CategoryId,
                CreateDatetimeAt = DateTime.UtcNow,
                IsDeleted = false
            };

            _context.Subjects.Add(subject);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateSubject(UpdateSubjectRequest request)
        {
            var subjectFromDb = await _context.Subjects
                .FirstOrDefaultAsync(subject => subject.Id == request.Id && !subject.IsDeleted);

            if (subjectFromDb is null)
            {
                return;
            }

            subjectFromDb.Code = request.Code.Trim();
            subjectFromDb.Title = request.Title.Trim();
            subjectFromDb.Description = request.Description.Trim();
            subjectFromDb.IsPromoted = request.IsPromoted;
            subjectFromDb.CategoryId = request.CategoryId;
            subjectFromDb.EditDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }

        public async Task DeleteSubject(int id)
        {
            var subject = await _context.Subjects
                .FirstOrDefaultAsync(item => item.Id == id && !item.IsDeleted);

            if (subject is null)
            {
                return;
            }

            var hasCourses = await _context.Courses
                .AnyAsync(course => course.SubjectId == id && !course.IsDeleted);

            if (hasCourses)
            {
                throw new InvalidOperationException(
                    "Nie można usunąć przedmiotu, który posiada przypisane kursy.");
            }

            subject.IsDeleted = true;
            subject.DeleteDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }
    }
}
