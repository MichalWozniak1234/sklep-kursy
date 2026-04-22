using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Subject;
using Sklep.Models.Requests.Subject;

namespace Sklep.Infrastructure.Repositories;

public class SubjectRepository : BaseRepository, ISubjectRepository
{
    public SubjectRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<SubjectDto>> GetAllAsync()
    {
        return await Context.Subjects
            .AsNoTracking()
            .Select(subject => new SubjectDto
            {
                Id = subject.Id,
                Code = subject.Code,
                Title = subject.Title,
                Description = subject.Description,
                CategoryId = subject.CategoryId,
                CategoryName = subject.Category != null ? subject.Category.Name : string.Empty,
                CourseCount = subject.Courses.Count(course => !course.IsDeleted),
                ActiveCourseCount = subject.Courses.Count(course => !course.IsDeleted && course.IsActive)
            })
            .ToListAsync();
    }

    public async Task<SubjectDto?> GetByIdAsync(int id)
    {
        return await Context.Subjects
            .AsNoTracking()
            .Where(subject => subject.Id == id)
            .Select(subject => new SubjectDto
            {
                Id = subject.Id,
                Code = subject.Code,
                Title = subject.Title,
                Description = subject.Description,
                CategoryId = subject.CategoryId,
                CategoryName = subject.Category != null ? subject.Category.Name : string.Empty,
                CourseCount = subject.Courses.Count(course => !course.IsDeleted),
                ActiveCourseCount = subject.Courses.Count(course => !course.IsDeleted && course.IsActive)
            })
            .FirstOrDefaultAsync();
    }

    public async Task CreateAsync(CreateSubjectRequest request)
    {
        var subject = new Subject
        {
            Code = request.Code.Trim(),
            Title = request.Title.Trim(),
            Description = request.Description.Trim(),
            CategoryId = request.CategoryId
        };

        Context.Subjects.Add(subject);
        await Context.SaveChangesAsync();
    }

    public async Task UpdateAsync(UpdateSubjectRequest request)
    {
        var subjectFromDb = await Context.Subjects
            .FirstOrDefaultAsync(subject => subject.Id == request.Id);

        if (subjectFromDb is null)
        {
            return;
        }

        subjectFromDb.Code = request.Code.Trim();
        subjectFromDb.Title = request.Title.Trim();
        subjectFromDb.Description = request.Description.Trim();
        subjectFromDb.CategoryId = request.CategoryId;

        await Context.SaveChangesAsync();
    }

    public async Task DeleteAsync(int id)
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
                "Nie moĹĽna usunÄ…Ä‡ przedmiotu, ktĂłry posiada przypisane kursy.");
        }

        subject.IsDeleted = true;
        await Context.SaveChangesAsync();
    }
}
