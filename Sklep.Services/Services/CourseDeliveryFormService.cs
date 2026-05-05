using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.CourseDeliveryForms;
using Sklep.Models.Requests.CourseDeliveryForms;

namespace Sklep.Services.Services;

public class CourseDeliveryFormService : ICourseDeliveryFormService
{
    private readonly ICourseDeliveryFormRepository _courseDeliveryFormRepository;

    public CourseDeliveryFormService(ICourseDeliveryFormRepository courseDeliveryFormRepository)
    {
        _courseDeliveryFormRepository = courseDeliveryFormRepository;
    }

    public async Task<IList<CourseDeliveryFormDto>> GetAllCourseDeliveryForms()
    {
        return await _courseDeliveryFormRepository.GetAllAsync();
    }

    public async Task<CourseDeliveryFormDto?> GetCourseDeliveryForm(int id)
    {
        return await _courseDeliveryFormRepository.GetByIdAsync(id);
    }

    public async Task<CourseDeliveryFormDto> CreateCourseDeliveryForm(CreateCourseDeliveryFormRequest request)
    {
        return await _courseDeliveryFormRepository.CreateAsync(request);
    }

    public async Task<CourseDeliveryFormDto?> UpdateCourseDeliveryForm(UpdateCourseDeliveryFormRequest request)
    {
        return await _courseDeliveryFormRepository.UpdateAsync(request);
    }

    public async Task DeleteCourseDeliveryForm(int id)
    {
        await _courseDeliveryFormRepository.DeleteAsync(id);
    }
}
