using System;
using System.Collections.Generic;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep
{
    public class Order
    {
        public int Id { get; set; }
        public string OrderNumber { get; set; } = string.Empty;
        public string UserId { get; set; } = string.Empty;
        public User? User { get; set; }
        public int BuyerProfileId { get; set; }
        public BuyerProfile? BuyerProfile { get; set; }
        public OrderStatus Status { get; set; } = OrderStatus.Draft;
        public string Currency { get; set; } = "PLN";
        public decimal SubtotalAmount { get; set; }
        public decimal DiscountAmount { get; set; }
        public decimal TotalAmount { get; set; }
        public DateTime OrderedAt { get; set; } = DateTime.UtcNow;
        public DateTime? PaidAt { get; set; }
        public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
        public ICollection<Payment> Payments { get; set; } = new List<Payment>();
        public DateTime CreateDatetimeAt { get; set; } = DateTime.UtcNow;
        public DateTime? EditDatetimeAt { get; set; }
        public DateTime? DeleteDatetimeAt { get; set; }
        public bool IsDeleted { get; set; }
    }
}
