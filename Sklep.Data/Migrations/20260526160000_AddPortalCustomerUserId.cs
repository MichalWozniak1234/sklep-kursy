using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Sklep.Data.Data;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    [DbContext(typeof(SklepDbContext))]
    [Migration("20260526160000_AddPortalCustomerUserId")]
    public partial class AddPortalCustomerUserId : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "PortalCustomerUserId",
                table: "StudentProfiles",
                type: "nvarchar(450)",
                maxLength: 450,
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_StudentProfiles_PortalCustomerUserId",
                table: "StudentProfiles",
                column: "PortalCustomerUserId",
                unique: true,
                filter: "[PortalCustomerUserId] IS NOT NULL AND [IsDeleted] = 0");

            migrationBuilder.AddForeignKey(
                name: "FK_StudentProfiles_AspNetUsers_PortalCustomerUserId",
                table: "StudentProfiles",
                column: "PortalCustomerUserId",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_StudentProfiles_AspNetUsers_PortalCustomerUserId",
                table: "StudentProfiles");

            migrationBuilder.DropIndex(
                name: "IX_StudentProfiles_PortalCustomerUserId",
                table: "StudentProfiles");

            migrationBuilder.DropColumn(
                name: "PortalCustomerUserId",
                table: "StudentProfiles");
        }
    }
}
