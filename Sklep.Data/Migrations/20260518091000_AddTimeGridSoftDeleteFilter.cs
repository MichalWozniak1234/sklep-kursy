using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Sklep.Data.Data;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    [DbContext(typeof(SklepDbContext))]
    [Migration("20260518091000_AddTimeGridSoftDeleteFilter")]
    public partial class AddTimeGridSoftDeleteFilter : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_TimeGrids_Name",
                table: "TimeGrids");

            migrationBuilder.CreateIndex(
                name: "IX_TimeGrids_Name",
                table: "TimeGrids",
                column: "Name",
                unique: true,
                filter: "[IsDeleted] = 0");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_TimeGrids_Name",
                table: "TimeGrids");

            migrationBuilder.CreateIndex(
                name: "IX_TimeGrids_Name",
                table: "TimeGrids",
                column: "Name",
                unique: true);
        }
    }
}
