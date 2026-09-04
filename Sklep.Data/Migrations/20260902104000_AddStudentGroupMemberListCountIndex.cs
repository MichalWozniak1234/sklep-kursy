using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Sklep.Data.Data;

#nullable disable

namespace Sklep.Data.Migrations
{
    [DbContext(typeof(SklepDbContext))]
    [Migration("20260902104000_AddStudentGroupMemberListCountIndex")]
    public partial class AddStudentGroupMemberListCountIndex : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                IF NOT EXISTS (
                    SELECT 1
                    FROM sys.indexes
                    WHERE name = N'IX_StudentGroupMembers_StudentGroupId_IsActive'
                      AND object_id = OBJECT_ID(N'dbo.StudentGroupMembers'))
                BEGIN
                    CREATE NONCLUSTERED INDEX [IX_StudentGroupMembers_StudentGroupId_IsActive]
                    ON [dbo].[StudentGroupMembers] ([StudentGroupId], [IsActive])
                    WHERE [IsDeleted] = 0;
                END
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_StudentGroupMembers_StudentGroupId_IsActive",
                table: "StudentGroupMembers");
        }
    }
}
