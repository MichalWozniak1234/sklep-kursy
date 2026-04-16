namespace Sklep.Models.DTO.Orders
{
    public class OrderItemDto
    {
        public int Id { get; set; }
        public int CourseEditionId { get; set; }
        public string CourseCode { get; set; } = string.Empty;
        public string CourseTitle { get; set; } = string.Empty;
        public string SemesterName { get; set; } = string.Empty;
        public string MainLecturerFullName { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal LineTotal { get; set; }
    }
}
