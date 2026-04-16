using System.ComponentModel.DataAnnotations;

namespace Sklep.Models.Requests.OrderItems
{
    public class UpdateOrderItemRequest
    {
        [Range(1, int.MaxValue)]
        public int Id { get; set; }

        [Range(1, int.MaxValue)]
        public int OrderId { get; set; }

        [Range(1, int.MaxValue)]
        public int CourseEditionId { get; set; }

        [Range(1, int.MaxValue)]
        public int Quantity { get; set; } = 1;
    }
}
