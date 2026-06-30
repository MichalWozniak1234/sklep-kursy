namespace Sklep.Models.Requests.LecturerCourses;

public class SaveLecturerCourseGradeRequest
{
    public IList<SaveLecturerCourseGradeRowRequest> Rows { get; set; } = new List<SaveLecturerCourseGradeRowRequest>();
}

public class SaveLecturerCourseGradeRowRequest
{
    public int CourseGroupMemberId { get; set; }
    public IList<SaveLecturerCourseGradeEntryRequest> Entries { get; set; } =
        new List<SaveLecturerCourseGradeEntryRequest>();
}

public class SaveLecturerCourseGradeEntryRequest
{
    public int CourseGradeComponentId { get; set; }
    public decimal? EarnedPoints { get; set; }
}
