using System;
using System.Collections.Generic;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep
{
    public class CourseEdition
    {
        public int Id { get; set; }
        public int CourseId { get; set; }
        public Course? Course { get; set; }
        public int SemesterId { get; set; }
        public Semester? Semester { get; set; }
        public string EditionCode { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public CourseEditionStatus Status { get; set; } = CourseEditionStatus.Draft;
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
        public int LectureDurationMinutes { get; set; }
        public int ExerciseDurationMinutes { get; set; }
        public int ProjectDurationMinutes { get; set; }
        public string DefaultLocation { get; set; } = string.Empty;
        public string DefaultDeliveryMode { get; set; } = string.Empty;
        public ICollection<CourseEditionLecturer> LecturerAssignments { get; set; } =
            new List<CourseEditionLecturer>();
        public ICollection<CourseMeeting> Meetings { get; set; } = new List<CourseMeeting>();
        public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
        public ICollection<Enrollment> Enrollments { get; set; } = new List<Enrollment>();
        public DateTime CreateDatetimeAt { get; set; } = DateTime.UtcNow;
        public DateTime? EditDatetimeAt { get; set; }
        public DateTime? DeleteDatetimeAt { get; set; }
        public bool IsDeleted { get; set; }
    }
}
