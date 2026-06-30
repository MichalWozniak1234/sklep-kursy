using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddCourseMeetingTimeGrid : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "TimeGridId",
                table: "CourseMeetings",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_CourseMeetings_TimeGridId",
                table: "CourseMeetings",
                column: "TimeGridId");

            migrationBuilder.AddForeignKey(
                name: "FK_CourseMeetings_TimeGrids_TimeGridId",
                table: "CourseMeetings",
                column: "TimeGridId",
                principalTable: "TimeGrids",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CourseMeetings_TimeGrids_TimeGridId",
                table: "CourseMeetings");

            migrationBuilder.DropIndex(
                name: "IX_CourseMeetings_TimeGridId",
                table: "CourseMeetings");

            migrationBuilder.DropColumn(
                name: "TimeGridId",
                table: "CourseMeetings");
        }
    }
}
