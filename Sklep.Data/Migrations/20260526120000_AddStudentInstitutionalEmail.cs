using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Sklep.Data.Data;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    [DbContext(typeof(SklepDbContext))]
    [Migration("20260526120000_AddStudentInstitutionalEmail")]
    public partial class AddStudentInstitutionalEmail : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "InstitutionalEmail",
                table: "StudentProfiles",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateIndex(
                name: "IX_StudentProfiles_InstitutionalEmail",
                table: "StudentProfiles",
                column: "InstitutionalEmail",
                unique: true,
                filter: "[InstitutionalEmail] IS NOT NULL AND [InstitutionalEmail] <> '' AND [IsDeleted] = 0");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_StudentProfiles_InstitutionalEmail",
                table: "StudentProfiles");

            migrationBuilder.DropColumn(
                name: "InstitutionalEmail",
                table: "StudentProfiles");
        }
    }
}
