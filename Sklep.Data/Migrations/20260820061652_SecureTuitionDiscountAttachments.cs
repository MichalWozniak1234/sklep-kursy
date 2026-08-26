using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    public partial class SecureTuitionDiscountAttachments : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Payments_StudentChargeId",
                table: "Payments");

            migrationBuilder.AddColumn<string>(
                name: "AttachmentContentType",
                table: "TuitionDiscountRequests",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "AttachmentFileName",
                table: "TuitionDiscountRequests",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AlterColumn<string>(
                name: "TransactionReference",
                table: "Payments",
                type: "nvarchar(450)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.CreateIndex(
                name: "IX_Payments_StudentChargeId_TransactionReference",
                table: "Payments",
                columns: new[] { "StudentChargeId", "TransactionReference" },
                unique: true,
                filter: "[IsDeleted] = 0 AND [StudentChargeId] IS NOT NULL");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Payments_StudentChargeId_TransactionReference",
                table: "Payments");

            migrationBuilder.DropColumn(
                name: "AttachmentContentType",
                table: "TuitionDiscountRequests");

            migrationBuilder.DropColumn(
                name: "AttachmentFileName",
                table: "TuitionDiscountRequests");

            migrationBuilder.AlterColumn<string>(
                name: "TransactionReference",
                table: "Payments",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(450)");

            migrationBuilder.CreateIndex(
                name: "IX_Payments_StudentChargeId",
                table: "Payments",
                column: "StudentChargeId");
        }
    }
}
