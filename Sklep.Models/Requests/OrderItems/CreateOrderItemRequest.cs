using System.ComponentModel.DataAnnotations;

namespace Sklep.Models.Requests.OrderItems
{
    public class CreateOrderItemRequest
    {
        [Range(1, int.MaxValue)]
        public int OrderId { get; set; }

        [Range(1, int.MaxValue)]
        public int CourseId { get; set; }

        [Range(1, int.MaxValue)]
        public int Quantity { get; set; } = 1;
    }
}
