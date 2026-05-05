using Sklep.Models.DTO.CourseDeliveryForms;
using Sklep.Models.Requests.CourseDeliveryForms;

namespace Sklep.Interfaces.Repositories;

public interface ICourseDeliveryFormRepository
{
    Task<IList<CourseDeliveryFormDto>> GetAllAsync();
    Task<CourseDeliveryFormDto?> GetByIdAsync(int id);
    Task<CourseDeliveryFormDto> CreateAsync(CreateCourseDeliveryFormRequest request);
    Task<CourseDeliveryFormDto?> UpdateAsync(UpdateCourseDeliveryFormRequest request);
    Task DeleteAsync(int id);
}
