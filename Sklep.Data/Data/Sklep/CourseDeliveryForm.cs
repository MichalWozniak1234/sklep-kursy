using System;
using System.Collections.Generic;

namespace Sklep.Data.Data.Sklep
{
    public class CourseDeliveryForm
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public ICollection<CourseDelivery> CourseDeliveries { get; set; } =
            new List<CourseDelivery>();
        public DateTime CreateDatetimeAt { get; set; } = DateTime.UtcNow;
        public DateTime? EditDatetimeAt { get; set; }
        public DateTime? DeleteDatetimeAt { get; set; }
        public bool IsDeleted { get; set; }
    }
}
