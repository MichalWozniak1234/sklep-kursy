using System;
using System.Collections.Generic;
using System.Text;

namespace Sklep.Data.Data.Sklep
{
    public class Lecturer
    {
        public int Id { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public ICollection<Course> Courses { get; set; } = new List<Course>();
    }
}
