namespace Sklep.Models.Requests.CourseDeliveryForms
{
    public class CreateCourseDeliveryFormRequest
    {
        public string Name { get; set; } = string.Empty;
        public decimal HourlyRate { get; set; }
    }
}
