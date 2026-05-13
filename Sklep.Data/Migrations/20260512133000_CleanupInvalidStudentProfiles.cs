using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Sklep.Data.Data;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    [DbContext(typeof(SklepDbContext))]
    [Migration("20260512133000_CleanupInvalidStudentProfiles")]
    public partial class CleanupInvalidStudentProfiles : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                DECLARE @InvalidStudentProfiles TABLE
                (
                    Id int NOT NULL,
                    UserId nvarchar(450) NOT NULL
                );

                INSERT INTO @InvalidStudentProfiles (Id, UserId)
                SELECT DISTINCT sp.[Id], sp.[UserId]
                FROM [StudentProfiles] sp
                INNER JOIN [AspNetUserRoles] ur ON ur.[UserId] = sp.[UserId]
                INNER JOIN [AspNetRoles] r ON r.[Id] = ur.[RoleId]
                WHERE sp.[IsDeleted] = 0
                  AND r.[NormalizedName] IN (N'ADMIN', N'EMPLOYEE', N'CUSTOMER')
                  AND r.[IsDeleted] = 0;

                UPDATE sgm
                SET
                    [IsActive] = 0,
                    [LeftAt] = COALESCE([LeftAt], SYSUTCDATETIME()),
                    [IsDeleted] = 1,
                    [DeleteDatetimeAt] = COALESCE([DeleteDatetimeAt], SYSUTCDATETIME())
                FROM [StudentGroupMembers] sgm
                INNER JOIN @InvalidStudentProfiles invalid ON invalid.[Id] = sgm.[StudentProfileId]
                WHERE sgm.[IsDeleted] = 0;

                UPDATE cgm
                SET
                    [IsActive] = 0,
                    [IsDeleted] = 1,
                    [DeleteDatetimeAt] = COALESCE([DeleteDatetimeAt], SYSUTCDATETIME())
                FROM [CourseGroupMembers] cgm
                INNER JOIN @InvalidStudentProfiles invalid ON invalid.[Id] = cgm.[StudentProfileId]
                WHERE cgm.[ImportedFromStudentGroup] = 1 AND cgm.[IsDeleted] = 0;

                UPDATE cgm
                SET [StudentProfileId] = NULL
                FROM [CourseGroupMembers] cgm
                INNER JOIN @InvalidStudentProfiles invalid ON invalid.[Id] = cgm.[StudentProfileId]
                WHERE cgm.[ImportedFromStudentGroup] = 0;

                UPDATE sp
                SET
                    [Status] = 2,
                    [IsDeleted] = 1,
                    [DeleteDatetimeAt] = COALESCE([DeleteDatetimeAt], SYSUTCDATETIME())
                FROM [StudentProfiles] sp
                INNER JOIN @InvalidStudentProfiles invalid ON invalid.[Id] = sp.[Id];

                DELETE studentUr
                FROM [AspNetUserRoles] studentUr
                INNER JOIN [AspNetRoles] studentRole ON studentRole.[Id] = studentUr.[RoleId]
                WHERE studentRole.[NormalizedName] = N'STUDENT'
                  AND EXISTS
                  (
                      SELECT 1
                      FROM [AspNetUserRoles] forbiddenUr
                      INNER JOIN [AspNetRoles] forbiddenRole ON forbiddenRole.[Id] = forbiddenUr.[RoleId]
                      WHERE forbiddenUr.[UserId] = studentUr.[UserId]
                        AND forbiddenRole.[NormalizedName] IN (N'ADMIN', N'EMPLOYEE', N'CUSTOMER')
                        AND forbiddenRole.[IsDeleted] = 0
                  );
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
        }
    }
}
