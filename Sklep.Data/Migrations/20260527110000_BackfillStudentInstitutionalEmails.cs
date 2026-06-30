using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Sklep.Data.Data;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    [DbContext(typeof(SklepDbContext))]
    [Migration("20260527110000_BackfillStudentInstitutionalEmails")]
    public partial class BackfillStudentInstitutionalEmails : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                UPDATE student
                SET InstitutionalEmail = LEFT(LTRIM(RTRIM([user].Email)), 200)
                FROM StudentProfiles AS student
                INNER JOIN AspNetUsers AS [user] ON [user].Id = student.UserId
                WHERE student.IsDeleted = 0
                  AND (student.InstitutionalEmail IS NULL OR LTRIM(RTRIM(student.InstitutionalEmail)) = '')
                  AND [user].Email IS NOT NULL
                  AND LTRIM(RTRIM([user].Email)) <> ''
                  AND NOT EXISTS (
                      SELECT 1
                      FROM StudentProfiles AS other
                      WHERE other.Id <> student.Id
                        AND other.IsDeleted = 0
                        AND other.InstitutionalEmail = [user].Email
                  );
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
        }
    }
}
