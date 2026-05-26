using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Sklep.Data.Data;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    [DbContext(typeof(SklepDbContext))]
    [Migration("20260526140000_AddInstitutionalAccountProvisioningFields")]
    public partial class AddInstitutionalAccountProvisioningFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "InstitutionalAccountAzureObjectId",
                table: "StudentProfiles",
                type: "nvarchar(64)",
                maxLength: 64,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "InstitutionalAccountLastProvisioningError",
                table: "StudentProfiles",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "InstitutionalAccountPendingPasswordProtected",
                table: "StudentProfiles",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "InstitutionalAccountProvisionedAtUtc",
                table: "StudentProfiles",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "InstitutionalAccountProvisioningStatus",
                table: "StudentProfiles",
                type: "int",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "InstitutionalAccountAzureObjectId",
                table: "StudentProfiles");

            migrationBuilder.DropColumn(
                name: "InstitutionalAccountLastProvisioningError",
                table: "StudentProfiles");

            migrationBuilder.DropColumn(
                name: "InstitutionalAccountPendingPasswordProtected",
                table: "StudentProfiles");

            migrationBuilder.DropColumn(
                name: "InstitutionalAccountProvisionedAtUtc",
                table: "StudentProfiles");

            migrationBuilder.DropColumn(
                name: "InstitutionalAccountProvisioningStatus",
                table: "StudentProfiles");
        }
    }
}
