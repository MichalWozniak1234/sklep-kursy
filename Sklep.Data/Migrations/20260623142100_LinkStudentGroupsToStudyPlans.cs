using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    public partial class LinkStudentGroupsToStudyPlans : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "FromSemesterNumber",
                table: "StudentGroups",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Specialization",
                table: "StudentGroups",
                type: "nvarchar(256)",
                maxLength: 256,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "StudyPlanId",
                table: "StudentGroups",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_StudentGroups_StudyPlanId_FromSemesterNumber",
                table: "StudentGroups",
                columns: new[] { "StudyPlanId", "FromSemesterNumber" });

            migrationBuilder.AddForeignKey(
                name: "FK_StudentGroups_StudyPlans_StudyPlanId",
                table: "StudentGroups",
                column: "StudyPlanId",
                principalTable: "StudyPlans",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_StudentGroups_StudyPlans_StudyPlanId",
                table: "StudentGroups");

            migrationBuilder.DropIndex(
                name: "IX_StudentGroups_StudyPlanId_FromSemesterNumber",
                table: "StudentGroups");

            migrationBuilder.DropColumn(
                name: "FromSemesterNumber",
                table: "StudentGroups");

            migrationBuilder.DropColumn(
                name: "Specialization",
                table: "StudentGroups");

            migrationBuilder.DropColumn(
                name: "StudyPlanId",
                table: "StudentGroups");
        }
    }
}
