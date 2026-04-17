using System;
using System.Collections.Generic;

namespace Sklep.Data.Data.Sklep
{
    public class Subject
    {
        public int Id { get; set; }
        public string Code { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public bool IsPromoted { get; set; }
        public int CategoryId { get; set; }
        public Category? Category { get; set; }
        public ICollection<Course> Courses { get; set; } = new List<Course>();
        public DateTime CreateDatetimeAt { get; set; } = DateTime.UtcNow;
        public DateTime? EditDatetimeAt { get; set; }
        public DateTime? DeleteDatetimeAt { get; set; }
        public bool IsDeleted { get; set; }
    }
}
