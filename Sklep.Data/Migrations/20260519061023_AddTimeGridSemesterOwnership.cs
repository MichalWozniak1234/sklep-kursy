using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddTimeGridSemesterOwnership : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_TimeGrids_Name",
                table: "TimeGrids");

            migrationBuilder.AddColumn<int>(
                name: "SemesterId",
                table: "TimeGrids",
                type: "int",
                nullable: true);

            migrationBuilder.Sql("""
                UPDATE tg
                SET SemesterId = src.SemesterId
                FROM TimeGrids tg
                CROSS APPLY (
                    SELECT TOP 1 r.SemesterId
                    FROM TimeGridSemesterRanges r
                    WHERE r.TimeGridId = tg.Id AND r.IsDeleted = 0
                    ORDER BY r.StartDate, r.Id
                ) src
                WHERE tg.SemesterId IS NULL;
                """);

            migrationBuilder.Sql("""
                UPDATE tg
                SET SemesterId = src.Id
                FROM TimeGrids tg
                CROSS APPLY (
                    SELECT TOP 1 s.Id
                    FROM Semesters s
                    WHERE s.IsDeleted = 0
                    ORDER BY s.StartDate, s.Id
                ) src
                WHERE tg.SemesterId IS NULL;
                """);

            migrationBuilder.CreateIndex(
                name: "IX_TimeGrids_SemesterId",
                table: "TimeGrids",
                column: "SemesterId");

            migrationBuilder.CreateIndex(
                name: "IX_TimeGrids_SemesterId_Name",
                table: "TimeGrids",
                columns: new[] { "SemesterId", "Name" },
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.AddForeignKey(
                name: "FK_TimeGrids_Semesters_SemesterId",
                table: "TimeGrids",
                column: "SemesterId",
                principalTable: "Semesters",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_TimeGrids_Semesters_SemesterId",
                table: "TimeGrids");

            migrationBuilder.DropIndex(
                name: "IX_TimeGrids_SemesterId",
                table: "TimeGrids");

            migrationBuilder.DropIndex(
                name: "IX_TimeGrids_SemesterId_Name",
                table: "TimeGrids");

            migrationBuilder.DropColumn(
                name: "SemesterId",
                table: "TimeGrids");

            migrationBuilder.CreateIndex(
                name: "IX_TimeGrids_Name",
                table: "TimeGrids",
                column: "Name",
                unique: true,
                filter: "[IsDeleted] = 0");
        }
    }
}
