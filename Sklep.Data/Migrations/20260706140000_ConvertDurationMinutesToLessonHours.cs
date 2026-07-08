using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Sklep.Data.Data;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    [DbContext(typeof(SklepDbContext))]
    [Migration("20260706140000_ConvertDurationMinutesToLessonHours")]
    public partial class ConvertDurationMinutesToLessonHours : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                UPDATE SubjectDeliveries
                SET DurationMinutes = ROUND(CAST(DurationMinutes AS decimal(18, 4)) * 45.0 / 60.0, 0)
                WHERE DurationMinutes > 0;

                UPDATE CourseDeliveries
                SET DurationMinutes = ROUND(CAST(DurationMinutes AS decimal(18, 4)) * 45.0 / 60.0, 0)
                WHERE DurationMinutes > 0;

                UPDATE course
                SET TotalDurationMinutes = totals.SumMinutes
                FROM Courses AS course
                INNER JOIN (
                    SELECT CourseId, SUM(DurationMinutes) AS SumMinutes
                    FROM CourseDeliveries
                    WHERE IsDeleted = 0
                    GROUP BY CourseId
                ) AS totals ON totals.CourseId = course.Id;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                UPDATE SubjectDeliveries
                SET DurationMinutes = ROUND(CAST(DurationMinutes AS decimal(18, 4)) * 60.0 / 45.0, 0)
                WHERE DurationMinutes > 0;

                UPDATE CourseDeliveries
                SET DurationMinutes = ROUND(CAST(DurationMinutes AS decimal(18, 4)) * 60.0 / 45.0, 0)
                WHERE DurationMinutes > 0;

                UPDATE course
                SET TotalDurationMinutes = totals.SumMinutes
                FROM Courses AS course
                INNER JOIN (
                    SELECT CourseId, SUM(DurationMinutes) AS SumMinutes
                    FROM CourseDeliveries
                    WHERE IsDeleted = 0
                    GROUP BY CourseId
                ) AS totals ON totals.CourseId = course.Id;
                """);
        }
    }
}
