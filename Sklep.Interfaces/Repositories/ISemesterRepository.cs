using Sklep.Models.DTO.Semesters;

namespace Sklep.Interfaces.Repositories;

public interface ISemesterRepository
{
    Task<IList<SemesterDto>> GetAllAsync();
    Task<SemesterDto?> GetByIdAsync(int id);
    Task<SemesterDto> AddAsync(
        string name,
        int type,
        int academicYearStart,
        int academicYearEnd,
        DateTime startDate,
        DateTime endDate,
        DateTime? enrollmentStartAt,
        DateTime? enrollmentEndAt);
    Task<SemesterDto?> UpdateAsync(
        int id,
        string name,
        int type,
        int academicYearStart,
        int academicYearEnd,
        DateTime startDate,
        DateTime endDate,
        DateTime? enrollmentStartAt,
        DateTime? enrollmentEndAt);
    Task<bool> HasActiveCoursesAsync(int id);
    Task<bool> SoftDeleteAsync(int id);
}
