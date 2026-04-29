using System.ComponentModel.DataAnnotations;

namespace Sklep.Models.Requests.Orders
{
    public class UpdateOrderRequest
    {
        [Range(1, int.MaxValue)]
        public int Id { get; set; }

        [Range(1, int.MaxValue)]
        public int BuyerProfileId { get; set; }

        [Range(0, int.MaxValue)]
        public int Status { get; set; }

        [Required]
        [StringLength(10)]
        public string Currency { get; set; } = "PLN";

        [Range(0, double.MaxValue)]
        public decimal DiscountAmount { get; set; }

        public DateTime OrderedAt { get; set; } = DateTime.UtcNow;

        public DateTime? PaidAt { get; set; }

        [MinLength(1)]
        public IList<OrderItemRequest> Items { get; set; } = new List<OrderItemRequest>();

        public bool ForceEdit { get; set; }
    }
}
