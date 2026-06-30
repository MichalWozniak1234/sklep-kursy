using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Sklep.Data.Data;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    [DbContextAttribute(typeof(SklepDbContext))]
    [Migration("20260518070000_SplitTimeGridDeliveryForms")]
    public partial class SplitTimeGridDeliveryForms : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                IF COL_LENGTH('TimeGrids', 'PreferredCourseDeliveryForms') IS NULL
                BEGIN
                    ALTER TABLE [TimeGrids]
                    ADD [PreferredCourseDeliveryForms] nvarchar(512) NOT NULL
                        CONSTRAINT [DF_TimeGrids_PreferredCourseDeliveryForms] DEFAULT N''
                END
                """);

            migrationBuilder.Sql("""
                IF COL_LENGTH('TimeGrids', 'AllowedCourseDeliveryForms') IS NULL
                BEGIN
                    ALTER TABLE [TimeGrids]
                    ADD [AllowedCourseDeliveryForms] nvarchar(512) NOT NULL
                        CONSTRAINT [DF_TimeGrids_AllowedCourseDeliveryForms] DEFAULT N''
                END
                """);

            migrationBuilder.Sql("""
                IF COL_LENGTH('TimeGrids', 'MatchingCourseDeliveryForms') IS NOT NULL
                BEGIN
                    EXEC(N'
                        UPDATE [TimeGrids]
                        SET
                            [PreferredCourseDeliveryForms] = CASE
                                WHEN [PreferredCourseDeliveryForms] = N'''' THEN [MatchingCourseDeliveryForms]
                                ELSE [PreferredCourseDeliveryForms]
                            END,
                            [AllowedCourseDeliveryForms] = CASE
                                WHEN [AllowedCourseDeliveryForms] = N'''' THEN [MatchingCourseDeliveryForms]
                                ELSE [AllowedCourseDeliveryForms]
                            END

                        ALTER TABLE [TimeGrids]
                        DROP COLUMN [MatchingCourseDeliveryForms]
                    ')
                END
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                IF COL_LENGTH('TimeGrids', 'MatchingCourseDeliveryForms') IS NULL
                BEGIN
                    ALTER TABLE [TimeGrids]
                    ADD [MatchingCourseDeliveryForms] nvarchar(512) NOT NULL
                        CONSTRAINT [DF_TimeGrids_MatchingCourseDeliveryForms] DEFAULT N''
                END
                """);

            migrationBuilder.Sql("""
                IF COL_LENGTH('TimeGrids', 'PreferredCourseDeliveryForms') IS NOT NULL
                BEGIN
                    EXEC(N'
                        UPDATE [TimeGrids]
                        SET [MatchingCourseDeliveryForms] = [PreferredCourseDeliveryForms]
                        ALTER TABLE [TimeGrids]
                        DROP COLUMN [PreferredCourseDeliveryForms]
                    ')
                END
                """);

            migrationBuilder.Sql("""
                IF COL_LENGTH('TimeGrids', 'AllowedCourseDeliveryForms') IS NOT NULL
                BEGIN
                    ALTER TABLE [TimeGrids]
                    DROP COLUMN [AllowedCourseDeliveryForms]
                END
                """);
        }
    }
}
