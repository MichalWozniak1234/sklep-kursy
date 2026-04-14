using System.ComponentModel.DataAnnotations;

namespace Sklep.Models.Requests.Orders
{
    public class UpdateOrderStatusRequest
    {
        [Range(1, int.MaxValue)]
        public int Id { get; set; }

        [Range(0, int.MaxValue)]
        public int Status { get; set; }

        public DateTime? PaidAt { get; set; }
    }
}
