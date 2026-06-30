using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    public partial class MigrateDeliveryModeStringsToForeignKeys : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "DefaultDeliveryModeId",
                table: "Courses",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "DeliveryModeId",
                table: "CourseMeetings",
                type: "int",
                nullable: true);

            migrationBuilder.Sql("""
                IF NOT EXISTS (SELECT 1 FROM [DeliveryModes] WHERE [Name] = N'Stacjonarnie' AND [IsDeleted] = 0)
                BEGIN
                    INSERT INTO [DeliveryModes] ([Name], [CreateDatetimeAt], [EditDatetimeAt], [DeleteDatetimeAt], [IsDeleted])
                    VALUES (N'Stacjonarnie', SYSUTCDATETIME(), NULL, NULL, 0);
                END;

                IF NOT EXISTS (SELECT 1 FROM [DeliveryModes] WHERE [Name] = N'Online' AND [IsDeleted] = 0)
                BEGIN
                    INSERT INTO [DeliveryModes] ([Name], [CreateDatetimeAt], [EditDatetimeAt], [DeleteDatetimeAt], [IsDeleted])
                    VALUES (N'Online', SYSUTCDATETIME(), NULL, NULL, 0);
                END;

                IF NOT EXISTS (SELECT 1 FROM [DeliveryModes] WHERE [Name] = N'Hybrydowo' AND [IsDeleted] = 0)
                BEGIN
                    INSERT INTO [DeliveryModes] ([Name], [CreateDatetimeAt], [EditDatetimeAt], [DeleteDatetimeAt], [IsDeleted])
                    VALUES (N'Hybrydowo', SYSUTCDATETIME(), NULL, NULL, 0);
                END;

                UPDATE [Courses]
                SET [DefaultDeliveryModeId] = [DeliveryModes].[Id]
                FROM [Courses]
                INNER JOIN [DeliveryModes]
                    ON [DeliveryModes].[Name] = [Courses].[DefaultDeliveryMode]
                    AND [DeliveryModes].[IsDeleted] = 0;

                UPDATE [CourseMeetings]
                SET [DeliveryModeId] = [DeliveryModes].[Id]
                FROM [CourseMeetings]
                INNER JOIN [DeliveryModes]
                    ON [DeliveryModes].[Name] = [CourseMeetings].[DeliveryMode]
                    AND [DeliveryModes].[IsDeleted] = 0;

                DECLARE @FallbackDeliveryModeId int = (
                    SELECT TOP (1) [Id]
                    FROM [DeliveryModes]
                    WHERE [IsDeleted] = 0
                    ORDER BY CASE WHEN [Name] = N'Stacjonarnie' THEN 0 ELSE 1 END, [Id]
                );

                UPDATE [Courses]
                SET [DefaultDeliveryModeId] = @FallbackDeliveryModeId
                WHERE [DefaultDeliveryModeId] IS NULL;

                UPDATE [CourseMeetings]
                SET [DeliveryModeId] = @FallbackDeliveryModeId
                WHERE [DeliveryModeId] IS NULL;
                """);

            migrationBuilder.DropColumn(
                name: "DefaultDeliveryMode",
                table: "Courses");

            migrationBuilder.DropColumn(
                name: "DeliveryMode",
                table: "CourseMeetings");

            migrationBuilder.CreateIndex(
                name: "IX_Courses_DefaultDeliveryModeId",
                table: "Courses",
                column: "DefaultDeliveryModeId");

            migrationBuilder.CreateIndex(
                name: "IX_CourseMeetings_DeliveryModeId",
                table: "CourseMeetings",
                column: "DeliveryModeId");

            migrationBuilder.AddForeignKey(
                name: "FK_CourseMeetings_DeliveryModes_DeliveryModeId",
                table: "CourseMeetings",
                column: "DeliveryModeId",
                principalTable: "DeliveryModes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Courses_DeliveryModes_DefaultDeliveryModeId",
                table: "Courses",
                column: "DefaultDeliveryModeId",
                principalTable: "DeliveryModes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CourseMeetings_DeliveryModes_DeliveryModeId",
                table: "CourseMeetings");

            migrationBuilder.DropForeignKey(
                name: "FK_Courses_DeliveryModes_DefaultDeliveryModeId",
                table: "Courses");

            migrationBuilder.DropIndex(
                name: "IX_Courses_DefaultDeliveryModeId",
                table: "Courses");

            migrationBuilder.DropIndex(
                name: "IX_CourseMeetings_DeliveryModeId",
                table: "CourseMeetings");

            migrationBuilder.AddColumn<string>(
                name: "DefaultDeliveryMode",
                table: "Courses",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "DeliveryMode",
                table: "CourseMeetings",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.Sql("""
                UPDATE [Courses]
                SET [DefaultDeliveryMode] = COALESCE([DeliveryModes].[Name], N'')
                FROM [Courses]
                LEFT JOIN [DeliveryModes]
                    ON [DeliveryModes].[Id] = [Courses].[DefaultDeliveryModeId];

                UPDATE [CourseMeetings]
                SET [DeliveryMode] = COALESCE([DeliveryModes].[Name], N'')
                FROM [CourseMeetings]
                LEFT JOIN [DeliveryModes]
                    ON [DeliveryModes].[Id] = [CourseMeetings].[DeliveryModeId];
                """);

            migrationBuilder.DropColumn(
                name: "DefaultDeliveryModeId",
                table: "Courses");

            migrationBuilder.DropColumn(
                name: "DeliveryModeId",
                table: "CourseMeetings");
        }
    }
}
