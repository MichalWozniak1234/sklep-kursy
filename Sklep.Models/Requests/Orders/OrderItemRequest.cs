using System.ComponentModel.DataAnnotations;

namespace Sklep.Models.Requests.Orders
{
    public class OrderItemRequest
    {
        [Range(1, int.MaxValue)]
        public int CourseEditionId { get; set; }

        [Range(1, int.MaxValue)]
        public int Quantity { get; set; } = 1;
    }
}
