namespace Sklep.Models.Requests.LecturerCourses;

public class SaveLecturerCourseFinalGradeRowRequest
{
    public int CourseGroupMemberId { get; set; }
    public decimal? FinalGradeValue { get; set; }
}

public class SaveLecturerCourseFinalGradesRequest
{
    public IList<SaveLecturerCourseFinalGradeRowRequest> Rows { get; set; } =
        Array.Empty<SaveLecturerCourseFinalGradeRowRequest>();
}
