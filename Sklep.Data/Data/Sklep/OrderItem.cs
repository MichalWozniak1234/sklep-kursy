using System;
using System.Collections.Generic;

namespace Sklep.Data.Data.Sklep
{
    public class OrderItem
    {
        public int Id { get; set; }
        public int OrderId { get; set; }
        public Order? Order { get; set; }
        public int CourseEditionId { get; set; }
        public CourseEdition? CourseEdition { get; set; }
        public int Quantity { get; set; } = 1;
        public decimal UnitPrice { get; set; }
        public decimal LineTotal { get; set; }
        public string CourseCodeSnapshot { get; set; } = string.Empty;
        public string CourseTitleSnapshot { get; set; } = string.Empty;
        public string SemesterNameSnapshot { get; set; } = string.Empty;
        public string MainLecturerSnapshot { get; set; } = string.Empty;
        public string DeliveryModeSnapshot { get; set; } = string.Empty;
        public DateTime? StartDateSnapshot { get; set; }
        public DateTime? EndDateSnapshot { get; set; }
        public ICollection<Enrollment> Enrollments { get; set; } = new List<Enrollment>();
        public DateTime CreateDatetimeAt { get; set; } = DateTime.UtcNow;
        public DateTime? EditDatetimeAt { get; set; }
        public DateTime? DeleteDatetimeAt { get; set; }
        public bool IsDeleted { get; set; }
    }
}
