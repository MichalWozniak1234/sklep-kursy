using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddCourseGroupMemberSource : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "ExcludedFromEnrollmentSync",
                table: "CourseGroupMembers",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<int>(
                name: "Source",
                table: "CourseGroupMembers",
                type: "int",
                nullable: false,
                defaultValue: 1);

            migrationBuilder.Sql("""
                UPDATE [CourseGroupMembers]
                SET [Source] = 2
                WHERE [ImportedFromStudentGroup] = 1;

                UPDATE [CourseGroupMembers]
                SET [Source] = 3
                WHERE [ImportedFromStudentGroup] = 0
                  AND [EnrollmentId] IS NOT NULL;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ExcludedFromEnrollmentSync",
                table: "CourseGroupMembers");

            migrationBuilder.DropColumn(
                name: "Source",
                table: "CourseGroupMembers");
        }
    }
}
