using System;
using System.Collections.Generic;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep
{
    public class Course
    {
        public int Id { get; set; }
        public int SubjectId { get; set; }
        public Subject? Subject { get; set; }
        public int SemesterId { get; set; }
        public Semester? Semester { get; set; }
        public int? MainLecturerId { get; set; }
        public Lecturer? MainLecturer { get; set; }
        public string Code { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public CourseStatus Status { get; set; } = CourseStatus.Draft;
        public bool IsPromoted { get; set; }
        public decimal Price { get; set; }
        public int Capacity { get; set; } = 1000;
        public DateTime? EnrollmentStartAt { get; set; }
        public DateTime? EnrollmentEndAt { get; set; }
        public DateTime StartDate { get; set; } = DateTime.UtcNow;
        public DateTime EndDate { get; set; } = DateTime.UtcNow;
        public bool IsCertified { get; set; }
        public bool IsTranscriptAvailable { get; set; }
        public bool IsSubsidized { get; set; }
        public int TotalDurationMinutes { get; set; }
        public string DefaultLocation { get; set; } = string.Empty;
        public string DefaultDeliveryMode { get; set; } = string.Empty;
        public ICollection<CourseDelivery> Deliveries { get; set; } = new List<CourseDelivery>();
        public ICollection<CourseMeeting> Meetings { get; set; } = new List<CourseMeeting>();
        public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
        public ICollection<Enrollment> Enrollments { get; set; } = new List<Enrollment>();
        public DateTime CreateDatetimeAt { get; set; } = DateTime.UtcNow;
        public DateTime? EditDatetimeAt { get; set; }
        public DateTime? DeleteDatetimeAt { get; set; }
        public bool IsDeleted { get; set; }
    }
}
