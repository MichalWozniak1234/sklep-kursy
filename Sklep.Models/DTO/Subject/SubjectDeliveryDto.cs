namespace Sklep.Models.DTO.Subject
{
    public class SubjectDeliveryDto
    {
        public int Id { get; set; }
        public int CourseDeliveryFormId { get; set; }
        public string CourseDeliveryFormName { get; set; } = string.Empty;
        public int DurationMinutes { get; set; }
        public bool RequiresComputerRoom { get; set; }
        public int SortOrder { get; set; }
    }
}
