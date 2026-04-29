using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Semesters;

namespace Sklep.Infrastructure.Repositories;

public class SemesterRepository : BaseRepository, ISemesterRepository
{
    public SemesterRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<SemesterDto>> GetAllAsync()
    {
        return await Context.Semesters
            .AsNoTracking()
            .OrderByDescending(item => item.StartDate)
            .Select(item => new SemesterDto
            {
                Id = item.Id,
                Name = item.Name,
                Type = (int)item.Type,
                AcademicYearStart = item.AcademicYearStart,
                AcademicYearEnd = item.AcademicYearEnd,
                StartDate = item.StartDate,
                EndDate = item.EndDate
            })
            .ToListAsync();
    }

    public async Task<SemesterDto?> GetByIdAsync(int id)
    {
        return await Context.Semesters
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new SemesterDto
            {
                Id = item.Id,
                Name = item.Name,
                Type = (int)item.Type,
                AcademicYearStart = item.AcademicYearStart,
                AcademicYearEnd = item.AcademicYearEnd,
                StartDate = item.StartDate,
                EndDate = item.EndDate
            })
            .FirstOrDefaultAsync();
    }

    public async Task AddAsync(
        string name,
        int type,
        int academicYearStart,
        int academicYearEnd,
        DateTime startDate,
        DateTime endDate)
    {
        Context.Semesters.Add(new Semester
        {
            Name = name,
            Type = (SemesterType)type,
            AcademicYearStart = academicYearStart,
            AcademicYearEnd = academicYearEnd,
            StartDate = startDate,
            EndDate = endDate
        });

        await Context.SaveChangesAsync();
    }

    public async Task<bool> UpdateAsync(
        int id,
        string name,
        int type,
        int academicYearStart,
        int academicYearEnd,
        DateTime startDate,
        DateTime endDate)
    {
        var semester = await Context.Semesters
            .FirstOrDefaultAsync(item => item.Id == id);

        if (semester is null)
        {
            return false;
        }

        semester.Name = name;
        semester.Type = (SemesterType)type;
        semester.AcademicYearStart = academicYearStart;
        semester.AcademicYearEnd = academicYearEnd;
        semester.StartDate = startDate;
        semester.EndDate = endDate;

        await Context.SaveChangesAsync();

        return true;
    }

    public async Task<bool> HasActiveCoursesAsync(int id)
    {
        return await Context.Courses
            .AnyAsync(course => course.SemesterId == id);
    }

    public async Task<bool> SoftDeleteAsync(int id)
    {
        var semester = await Context.Semesters
            .FirstOrDefaultAsync(item => item.Id == id);

        if (semester is null)
        {
            return false;
        }

        semester.IsDeleted = true;
        await Context.SaveChangesAsync();

        return true;
    }
}
