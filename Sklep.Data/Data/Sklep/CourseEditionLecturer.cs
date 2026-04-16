using System;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep
{
    public class CourseEditionLecturer
    {
        public int Id { get; set; }
        public int CourseEditionId { get; set; }
        public CourseEdition? CourseEdition { get; set; }
        public int LecturerId { get; set; }
        public Lecturer? Lecturer { get; set; }
        public LecturerRoleType RoleType { get; set; } = LecturerRoleType.MainLecturer;
        public DateTime CreateDatetimeAt { get; set; } = DateTime.UtcNow;
        public DateTime? EditDatetimeAt { get; set; }
        public DateTime? DeleteDatetimeAt { get; set; }
        public bool IsDeleted { get; set; }
    }
}
