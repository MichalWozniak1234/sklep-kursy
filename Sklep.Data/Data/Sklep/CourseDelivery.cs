using System;

namespace Sklep.Data.Data.Sklep
{
    public class CourseDelivery
    {
        public int Id { get; set; }
        public int CourseId { get; set; }
        public Course? Course { get; set; }
        public int CourseDeliveryFormId { get; set; }
        public CourseDeliveryForm? CourseDeliveryForm { get; set; }
        public int? LecturerId { get; set; }
        public Lecturer? Lecturer { get; set; }
        public int DurationMinutes { get; set; }
        public int SortOrder { get; set; }
        public DateTime CreateDatetimeAt { get; set; } = DateTime.UtcNow;
        public DateTime? EditDatetimeAt { get; set; }
        public DateTime? DeleteDatetimeAt { get; set; }
        public bool IsDeleted { get; set; }
    }
}
