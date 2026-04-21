using Microsoft.AspNetCore.Identity;

namespace Sklep.Data.Data.Sklep
{
    public class User : IdentityUser<string>
    {
        public bool IsActive { get; set; } = true;
        public DateTime? LastLoginAt { get; set; }
        public BuyerProfile? BuyerProfile { get; set; }
        public ICollection<Order> Orders { get; set; } = new List<Order>();
        public ICollection<Enrollment> Enrollments { get; set; } = new List<Enrollment>();
        public ICollection<Address> Addresses { get; set; } = new List<Address>();
        public DateTime CreateDatetimeAt { get; set; } = DateTime.UtcNow;
        public DateTime? EditDatetimeAt { get; set; }
        public DateTime? DeleteDatetimeAt { get; set; }
        public bool IsDeleted { get; set; }
    }
}
