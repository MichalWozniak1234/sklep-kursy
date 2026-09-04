using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Students;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Students;

namespace Sklep.Services.Services;

public class StudentService : IStudentService
{
    private readonly IStudentRepository _studentRepository;
    private readonly IStudyPlanEnrollmentSyncService _studyPlanEnrollmentSyncService;

    public StudentService(
        IStudentRepository studentRepository,
        IStudyPlanEnrollmentSyncService studyPlanEnrollmentSyncService)
    {
        _studentRepository = studentRepository;
        _studyPlanEnrollmentSyncService = studyPlanEnrollmentSyncService;
    }

    public Task<PagedResult<StudentListItemDto>> GetStudentList(StudentListQuery query)
    {
        return _studentRepository.GetStudentListAsync(query);
    }

    public Task<PagedResult<StudentPickerDto>> GetStudentPickerItems(StudentPickerListQuery query)
    {
        return _studentRepository.GetStudentPickerItemsAsync(query);
    }

    public async Task<StudentFormDto?> GetStudentForm(int id)
    {
        return await _studentRepository.GetStudentFormByIdAsync(id);
    }

    public async Task<StudentFormDto> CreateStudent(CreateStudentRequest request)
    {
        return await _studentRepository.CreateStudentAsync(request);
    }

    public async Task<StudentFormDto?> UpdateStudent(UpdateStudentRequest request)
    {
        var student = await _studentRepository.UpdateStudentAsync(request);
        if (student is not null)
        {
            await _studyPlanEnrollmentSyncService.SyncStudentPrimaryPlanAsync(student.Id);
        }

        return student;
    }

    public async Task DeleteStudent(int id)
    {
        await _studentRepository.DeleteStudentAsync(id);
    }
}
