using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Semesters;
using Sklep.Models.Requests.Semesters;

namespace Sklep.Services.Services;

public class SemesterService : ISemesterService
{
    private readonly ISemesterRepository _semesterRepository;

    public SemesterService(ISemesterRepository semesterRepository)
    {
        _semesterRepository = semesterRepository;
    }

    public async Task<IList<SemesterDto>> GetAllSemesters()
    {
        return await _semesterRepository.GetAllAsync();
    }

    public async Task<SemesterDto?> GetSemester(int id)
    {
        return await _semesterRepository.GetByIdAsync(id);
    }

    public async Task<SemesterDto> CreateSemester(CreateSemesterRequest request)
    {
        return await _semesterRepository.AddAsync(
            request.Name.Trim(),
            request.Type,
            request.AcademicYearStart,
            request.AcademicYearEnd,
            request.StartDate,
            request.EndDate,
            request.EnrollmentStartAt,
            request.EnrollmentEndAt);
    }

    public async Task<SemesterDto?> UpdateSemester(UpdateSemesterRequest request)
    {
        return await _semesterRepository.UpdateAsync(
            request.Id,
            request.Name.Trim(),
            request.Type,
            request.AcademicYearStart,
            request.AcademicYearEnd,
            request.StartDate,
            request.EndDate,
            request.EnrollmentStartAt,
            request.EnrollmentEndAt);
    }

    public async Task DeleteSemester(int id)
    {
        if (await _semesterRepository.HasActiveCoursesAsync(id))
        {
            throw new InvalidOperationException(
                "Nie moĹĽna usunÄ…Ä‡ semestru, ktĂłry ma przypisane kursy.");
        }

        await _semesterRepository.SoftDeleteAsync(id);
    }
}
