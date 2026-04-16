using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Semesters;
using Sklep.Models.Requests.Semesters;
using Sklep.Services.Abstrakcja;

namespace Sklep.Services.Services
{
    public class SemesterService : BaseService, ISemesterService
    {
        public SemesterService(SklepDbContext context)
            : base(context)
        {
        }

        public async Task<IList<SemesterDto>> GetAllSemesters()
        {
            return await _context.Semesters
                .AsNoTracking()
                .Where(item => !item.IsDeleted)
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

        public async Task<SemesterDto?> GetSemester(int id)
        {
            return await _context.Semesters
                .AsNoTracking()
                .Where(item => !item.IsDeleted && item.Id == id)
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

        public async Task CreateSemester(CreateSemesterRequest request)
        {
            var semester = new Semester
            {
                Name = request.Name.Trim(),
                Type = (SemesterType)request.Type,
                AcademicYearStart = request.AcademicYearStart,
                AcademicYearEnd = request.AcademicYearEnd,
                StartDate = request.StartDate,
                EndDate = request.EndDate
            };

            _context.Semesters.Add(semester);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateSemester(UpdateSemesterRequest request)
        {
            var semesterFromDb = await _context.Semesters
                .FirstOrDefaultAsync(item => item.Id == request.Id && !item.IsDeleted);

            if (semesterFromDb is null)
            {
                return;
            }

            semesterFromDb.Name = request.Name.Trim();
            semesterFromDb.Type = (SemesterType)request.Type;
            semesterFromDb.AcademicYearStart = request.AcademicYearStart;
            semesterFromDb.AcademicYearEnd = request.AcademicYearEnd;
            semesterFromDb.StartDate = request.StartDate;
            semesterFromDb.EndDate = request.EndDate;
            semesterFromDb.EditDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }

        public async Task DeleteSemester(int id)
        {
            var semester = await _context.Semesters
                .Include(item => item.CourseEditions)
                .FirstOrDefaultAsync(item => item.Id == id);

            if (semester is null || semester.IsDeleted)
            {
                return;
            }

            if (semester.CourseEditions.Any(item => !item.IsDeleted))
            {
                throw new InvalidOperationException(
                    "Nie można usunąć semestru, który ma przypisane wydania kursów."
                );
            }

            semester.IsDeleted = true;
            semester.DeleteDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }
    }
}
