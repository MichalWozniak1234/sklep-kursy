using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Sklep.Data.Data;

#nullable disable

namespace Sklep.Data.Migrations
{
    [DbContext(typeof(SklepDbContext))]
    [Migration("20260902091500_AddCourseGroupMemberListCountIndex")]
    public partial class AddCourseGroupMemberListCountIndex : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                IF NOT EXISTS (
                    SELECT 1
                    FROM sys.indexes
                    WHERE name = N'IX_CourseGroupMembers_CourseGroupId_IsActive'
                      AND object_id = OBJECT_ID(N'dbo.CourseGroupMembers'))
                BEGIN
                    CREATE NONCLUSTERED INDEX [IX_CourseGroupMembers_CourseGroupId_IsActive]
                    ON [dbo].[CourseGroupMembers] ([CourseGroupId], [IsActive])
                    WHERE [IsDeleted] = 0;
                END
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_CourseGroupMembers_CourseGroupId_IsActive",
                table: "CourseGroupMembers");
        }
    }
}
