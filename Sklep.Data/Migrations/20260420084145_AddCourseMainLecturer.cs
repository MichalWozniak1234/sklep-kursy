using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddCourseMainLecturer : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "MainLecturerId",
                table: "Courses",
                type: "int",
                nullable: true);

            migrationBuilder.Sql(@"
UPDATE c
SET c.MainLecturerId = d.LecturerId
FROM Courses c
OUTER APPLY (
    SELECT TOP(1) cd.LecturerId
    FROM CourseDeliveries cd
    WHERE cd.CourseId = c.Id
      AND cd.IsDeleted = 0
      AND cd.LecturerId IS NOT NULL
    ORDER BY cd.SortOrder ASC, cd.Id ASC
) d
WHERE c.IsDeleted = 0
  AND c.MainLecturerId IS NULL
  AND d.LecturerId IS NOT NULL;
");

            migrationBuilder.CreateIndex(
                name: "IX_Courses_MainLecturerId",
                table: "Courses",
                column: "MainLecturerId");

            migrationBuilder.AddForeignKey(
                name: "FK_Courses_Lecturers_MainLecturerId",
                table: "Courses",
                column: "MainLecturerId",
                principalTable: "Lecturers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Courses_Lecturers_MainLecturerId",
                table: "Courses");

            migrationBuilder.DropIndex(
                name: "IX_Courses_MainLecturerId",
                table: "Courses");

            migrationBuilder.DropColumn(
                name: "MainLecturerId",
                table: "Courses");
        }
    }
}
