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
                EndDate = item.EndDate,
                EnrollmentStartAt = item.EnrollmentStartAt,
                EnrollmentEndAt = item.EnrollmentEndAt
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
                EndDate = item.EndDate,
                EnrollmentStartAt = item.EnrollmentStartAt,
                EnrollmentEndAt = item.EnrollmentEndAt
            })
            .FirstOrDefaultAsync();
    }

    public async Task<SemesterDto> AddAsync(
        string name,
        int type,
        int academicYearStart,
        int academicYearEnd,
        DateTime startDate,
        DateTime endDate,
        DateTime? enrollmentStartAt,
        DateTime? enrollmentEndAt)
    {
        ValidateEnrollmentDates(enrollmentStartAt, enrollmentEndAt);

        var semester = new Semester
        {
            Name = name,
            Type = (SemesterType)type,
            AcademicYearStart = academicYearStart,
            AcademicYearEnd = academicYearEnd,
            StartDate = startDate,
            EndDate = endDate,
            EnrollmentStartAt = enrollmentStartAt,
            EnrollmentEndAt = enrollmentEndAt
        };

        Context.Semesters.Add(semester);

        await Context.SaveChangesAsync();

        return await GetByIdAsync(semester.Id)
            ?? throw new InvalidOperationException("Nie udało się pobrać zapisanego semestru.");
    }

    public async Task<SemesterDto?> UpdateAsync(
        int id,
        string name,
        int type,
        int academicYearStart,
        int academicYearEnd,
        DateTime startDate,
        DateTime endDate,
        DateTime? enrollmentStartAt,
        DateTime? enrollmentEndAt)
    {
        ValidateEnrollmentDates(enrollmentStartAt, enrollmentEndAt);

        var semester = await Context.Semesters
            .FirstOrDefaultAsync(item => item.Id == id);

        if (semester is null)
        {
            return null;
        }

        semester.Name = name;
        semester.Type = (SemesterType)type;
        semester.AcademicYearStart = academicYearStart;
        semester.AcademicYearEnd = academicYearEnd;
        semester.StartDate = startDate;
        semester.EndDate = endDate;
        semester.EnrollmentStartAt = enrollmentStartAt;
        semester.EnrollmentEndAt = enrollmentEndAt;

        await Context.SaveChangesAsync();

        return await GetByIdAsync(semester.Id);
    }

    private static void ValidateEnrollmentDates(DateTime? enrollmentStartAt, DateTime? enrollmentEndAt)
    {
        if (enrollmentStartAt.HasValue &&
            enrollmentEndAt.HasValue &&
            enrollmentStartAt > enrollmentEndAt)
        {
            throw new InvalidOperationException("Domyslne okno zapisow jest nieprawidlowe.");
        }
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
