using System;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Sklep.Data.Data;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    [DbContext(typeof(SklepDbContext))]
    [Migration("20260624120000_AddStudyTypesDictionary")]
    public partial class AddStudyTypesDictionary : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "StudyTypes",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    CreateDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatedByUserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    EditDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    EditedByUserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    DeleteDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table => table.PrimaryKey("PK_StudyTypes", x => x.Id));

            migrationBuilder.AddColumn<int>(
                name: "StudyTypeId",
                table: "StudyPlans",
                type: "int",
                nullable: true);

            migrationBuilder.Sql(
                """
                INSERT INTO [StudyTypes] ([Name], [CreateDatetimeAt], [IsDeleted])
                SELECT DISTINCT LTRIM(RTRIM(sp.[StudyType])), GETUTCDATE(), 0
                FROM [StudyPlans] sp
                WHERE sp.[StudyType] IS NOT NULL
                  AND LTRIM(RTRIM(sp.[StudyType])) <> ''
                  AND NOT EXISTS (
                      SELECT 1
                      FROM [StudyTypes] st
                      WHERE st.[Name] = LTRIM(RTRIM(sp.[StudyType]))
                        AND st.[IsDeleted] = 0);
                """);

            migrationBuilder.Sql(
                """
                UPDATE sp
                SET sp.[StudyTypeId] = st.[Id]
                FROM [StudyPlans] sp
                INNER JOIN [StudyTypes] st
                    ON st.[Name] = LTRIM(RTRIM(sp.[StudyType]))
                   AND st.[IsDeleted] = 0
                WHERE sp.[StudyType] IS NOT NULL
                  AND LTRIM(RTRIM(sp.[StudyType])) <> '';
                """);

            migrationBuilder.DropColumn(
                name: "StudyType",
                table: "StudyPlans");

            migrationBuilder.CreateIndex(
                name: "IX_StudyTypes_Name",
                table: "StudyTypes",
                column: "Name",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_StudyPlans_StudyTypeId",
                table: "StudyPlans",
                column: "StudyTypeId");

            migrationBuilder.AddForeignKey(
                name: "FK_StudyPlans_StudyTypes_StudyTypeId",
                table: "StudyPlans",
                column: "StudyTypeId",
                principalTable: "StudyTypes",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_StudyPlans_StudyTypes_StudyTypeId",
                table: "StudyPlans");

            migrationBuilder.DropIndex(
                name: "IX_StudyPlans_StudyTypeId",
                table: "StudyPlans");

            migrationBuilder.DropIndex(
                name: "IX_StudyTypes_Name",
                table: "StudyTypes");

            migrationBuilder.AddColumn<string>(
                name: "StudyType",
                table: "StudyPlans",
                type: "nvarchar(128)",
                maxLength: 128,
                nullable: false,
                defaultValue: "");

            migrationBuilder.Sql(
                """
                UPDATE sp
                SET sp.[StudyType] = st.[Name]
                FROM [StudyPlans] sp
                INNER JOIN [StudyTypes] st ON st.[Id] = sp.[StudyTypeId]
                WHERE sp.[StudyTypeId] IS NOT NULL;
                """);

            migrationBuilder.DropColumn(
                name: "StudyTypeId",
                table: "StudyPlans");

            migrationBuilder.DropTable(
                name: "StudyTypes");
        }
    }
}
