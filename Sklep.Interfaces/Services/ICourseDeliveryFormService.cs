using Sklep.Models.DTO.CourseDeliveryForms;
using Sklep.Models.Requests.CourseDeliveryForms;

namespace Sklep.Interfaces.Services
{
    public interface ICourseDeliveryFormService
    {
        Task<IList<CourseDeliveryFormDto>> GetAllCourseDeliveryForms();
        Task<CourseDeliveryFormDto?> GetCourseDeliveryForm(int id);
        Task CreateCourseDeliveryForm(CreateCourseDeliveryFormRequest request);
        Task UpdateCourseDeliveryForm(UpdateCourseDeliveryFormRequest request);
        Task DeleteCourseDeliveryForm(int id);
    }
}
