using System;
using System.Collections.Generic;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep
{
    public class CourseMeeting
    {
        public int Id { get; set; }
        public int CourseEditionId { get; set; }
        public CourseEdition? CourseEdition { get; set; }
        public int LecturerId { get; set; }
        public Lecturer? Lecturer { get; set; }
        public CourseMeetingType MeetingType { get; set; } = CourseMeetingType.Lecture;
        public DateTime StartAt { get; set; } = DateTime.UtcNow;
        public DateTime EndAt { get; set; } = DateTime.UtcNow;
        public string Location { get; set; } = string.Empty;
        public string DeliveryMode { get; set; } = string.Empty;
        public CourseMeetingStatus Status { get; set; } = CourseMeetingStatus.Scheduled;
        public string CancellationReason { get; set; } = string.Empty;
        public int? RescheduledFromMeetingId { get; set; }
        public CourseMeeting? RescheduledFromMeeting { get; set; }
        public ICollection<CourseMeeting> RescheduledMeetings { get; set; } = new List<CourseMeeting>();
        public string Topic { get; set; } = string.Empty;
        public string Notes { get; set; } = string.Empty;
        public DateTime CreateDatetimeAt { get; set; } = DateTime.UtcNow;
        public DateTime? EditDatetimeAt { get; set; }
        public DateTime? DeleteDatetimeAt { get; set; }
        public bool IsDeleted { get; set; }
    }
}
