using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Semesters;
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
    }
}
