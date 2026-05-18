using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Sklep.Data.Data;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    [DbContextAttribute(typeof(SklepDbContext))]
    [Migration("20260518072000_NormalizeTimeGridSeedAudienceGroups")]
    public partial class NormalizeTimeGridSeedAudienceGroups : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                IF OBJECT_ID(N'TimeGrids', N'U') IS NOT NULL
                BEGIN
                    UPDATE [TimeGrids]
                    SET [AudienceGroup] = N'Stacjonarnie'
                    WHERE [Name] IN (N'Tylko czwartki wykladowe', N'Tylko srody cwiczeniowe')
                      AND [AudienceGroup] = N'zaoczni'

                    UPDATE [TimeGrids]
                    SET
                        [Name] = N'Tydzien wykladowy hybrydowy',
                        [AudienceGroup] = N'Hybrydowo'
                    WHERE [Name] = N'Tydzien wykladowy A dla zaocznych'
                      AND [AudienceGroup] = N'zaoczni'

                    UPDATE [TimeGrids]
                    SET
                        [Name] = N'Tydzien cwiczeniowy online',
                        [AudienceGroup] = N'Online'
                    WHERE [Name] = N'Tydzien cwiczeniowy A dla zaocznych'
                      AND [AudienceGroup] = N'zaoczni'
                END
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                IF OBJECT_ID(N'TimeGrids', N'U') IS NOT NULL
                BEGIN
                    UPDATE [TimeGrids]
                    SET [AudienceGroup] = N'zaoczni'
                    WHERE [Name] IN (N'Tylko czwartki wykladowe', N'Tylko srody cwiczeniowe')
                      AND [AudienceGroup] = N'Stacjonarnie'

                    UPDATE [TimeGrids]
                    SET
                        [Name] = N'Tydzien wykladowy A dla zaocznych',
                        [AudienceGroup] = N'zaoczni'
                    WHERE [Name] = N'Tydzien wykladowy hybrydowy'
                      AND [AudienceGroup] = N'Hybrydowo'

                    UPDATE [TimeGrids]
                    SET
                        [Name] = N'Tydzien cwiczeniowy A dla zaocznych',
                        [AudienceGroup] = N'zaoczni'
                    WHERE [Name] = N'Tydzien cwiczeniowy online'
                      AND [AudienceGroup] = N'Online'
                END
                """);
        }
    }
}
