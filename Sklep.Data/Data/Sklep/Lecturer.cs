using System;
using System.Collections.Generic;

namespace Sklep.Data.Data.Sklep
{
    public class Lecturer
    {
        public int Id { get; set; }
        public string TitlePrefix { get; set; } = string.Empty;
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public ICollection<CourseEditionLecturer> CourseEditionLecturers { get; set; } =
            new List<CourseEditionLecturer>();
        public ICollection<CourseMeeting> CourseMeetings { get; set; } = new List<CourseMeeting>();
        public DateTime CreateDatetimeAt { get; set; } = DateTime.UtcNow;
        public DateTime? EditDatetimeAt { get; set; }
        public DateTime? DeleteDatetimeAt { get; set; }
        public bool IsDeleted { get; set; }
    }
}
