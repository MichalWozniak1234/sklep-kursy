using System;
using System.Collections.Generic;
using System.Text;

namespace Sklep.Data.Data.Sklep
{
    public class Category
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;

        public ICollection<Subject> Subjects { get; set; } = new List<Subject>();

        public DateTime CreateDatetimeAt { get; set; } = DateTime.UtcNow;
        public DateTime? EditDatetimeAt { get; set; }
        public DateTime? DeleteDatetimeAt { get; set; }
        public bool IsDeleted { get; set; }
    }
}
