namespace Sklep.Models.DTO.Enrollments;

public class MyEnrollmentFinalGradesPlanSummaryDto
{
    public decimal? OverallGpa { get; set; }
    public IList<MyEnrollmentFinalGradesAcademicSemesterAverageDto> AcademicSemesterAverages { get; set; } =
        new List<MyEnrollmentFinalGradesAcademicSemesterAverageDto>();
    public IList<MyEnrollmentFinalGradesPlanSemesterGroupDto> Semesters { get; set; } =
        new List<MyEnrollmentFinalGradesPlanSemesterGroupDto>();
}

public class MyEnrollmentFinalGradesAcademicSemesterAverageDto
{
    public string SemesterName { get; set; } = string.Empty;
    public decimal? Gpa { get; set; }
}

public class MyEnrollmentFinalGradesPlanSemesterGroupDto
{
    public int ProgramSemesterNumber { get; set; }
    public string Label { get; set; } = string.Empty;
    public int TotalEcts { get; set; }
    public IList<MyEnrollmentFinalGradeListItemDto> Grades { get; set; } =
        new List<MyEnrollmentFinalGradeListItemDto>();
}
