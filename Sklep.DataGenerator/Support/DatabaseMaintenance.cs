using System.Diagnostics;
using Microsoft.Data.SqlClient;

namespace Sklep.DataGenerator.Support;

/// <summary>
/// Operacje przygotowujace baze do masowego ladowania i porzadkujace ja po zaladowaniu.
/// </summary>
internal sealed class DatabaseMaintenance
{
    /// <summary>
    /// Tabele, dla ktorych warto wylaczyc indeksy nieklastrowe na czas ladowania.
    /// Wylaczamy wylacznie indeksy nieunikalne - unikalne sa jedyna ochrona przed
    /// wygenerowaniem duplikatow, bo SqlBulkCopy domyslnie nie sprawdza ograniczen.
    /// </summary>
    private static readonly string[] HeavyTables =
    [
        "CourseMeetings",
        "CourseMeetingAttendances",
        "CourseGroupMembers",
        "Enrollments",
        "StudentCharges",
        "CourseGradeEntries",
        "CourseFinalGrades",
        "CourseTaskSubmissions",
        "CourseTaskSubmissionAttachments",
        "PortalNotifications",
        "PortalAnnouncementReads",
        "AuditLogs",
        "SecurityLogs",
        "AspNetUsers",
        "StudentProfiles"
    ];

    private readonly string _connectionString;

    public DatabaseMaintenance(string connectionString)
    {
        _connectionString = connectionString;
    }

    public string DatabaseName => new SqlConnectionStringBuilder(_connectionString).InitialCatalog;

    public void PrepareForBulkLoad(int preGrowMegabytes)
    {
        Console.WriteLine("== Przygotowanie bazy do ladowania ==");

        TryExecute(
            $"ALTER DATABASE [{DatabaseName}] SET RECOVERY SIMPLE WITH NO_WAIT;",
            "RECOVERY SIMPLE");

        TryExecute(
            $"""
             DECLARE @dataFile sysname = (
                 SELECT TOP (1) name
                 FROM sys.database_files
                 WHERE type_desc = 'ROWS'
                 ORDER BY file_id);

             DECLARE @logFile sysname = (
                 SELECT TOP (1) name
                 FROM sys.database_files
                 WHERE type_desc = 'LOG'
                 ORDER BY file_id);

             DECLARE @sql nvarchar(max) =
                 N'ALTER DATABASE [{DatabaseName}] MODIFY FILE (NAME = [' + @dataFile
                 + N'], SIZE = {preGrowMegabytes}MB, FILEGROWTH = 1024MB);';

             BEGIN TRY
                 EXEC sp_executesql @sql;
             END TRY
             BEGIN CATCH
                 PRINT 'Pominieto powiekszenie pliku danych: ' + ERROR_MESSAGE();
             END CATCH;

             SET @sql =
                 N'ALTER DATABASE [{DatabaseName}] MODIFY FILE (NAME = [' + @logFile
                 + N'], SIZE = 8192MB, FILEGROWTH = 1024MB);';

             BEGIN TRY
                 EXEC sp_executesql @sql;
             END TRY
             BEGIN CATCH
                 PRINT 'Pominieto powiekszenie pliku logu: ' + ERROR_MESSAGE();
             END CATCH;
             """,
            $"wstepne powiekszenie plikow do {preGrowMegabytes} MB");
    }

    public void DisableHeavyIndexes()
    {
        Console.WriteLine("== Wylaczanie indeksow nieklastrowych na duzych tabelach ==");
        ForEachHeavyIndex("DISABLE", "wylaczono");
    }

    public void RebuildHeavyIndexes()
    {
        Console.WriteLine("== Odbudowa indeksow ==");
        ForEachHeavyIndex("REBUILD", "odbudowano");
    }

    private void ForEachHeavyIndex(string action, string verb)
    {
        var tableList = string.Join(", ", HeavyTables.Select(table => $"'{table}'"));

        var sql =
            $"""
             DECLARE @statements TABLE (Statement nvarchar(max));

             INSERT INTO @statements (Statement)
             SELECT N'ALTER INDEX [' + i.name + N'] ON [' + s.name + N'].[' + t.name + N'] {action};'
             FROM sys.indexes AS i
             JOIN sys.tables AS t ON t.object_id = i.object_id
             JOIN sys.schemas AS s ON s.schema_id = t.schema_id
             WHERE i.type_desc = 'NONCLUSTERED'
               AND i.is_unique = 0
               AND i.is_primary_key = 0
               AND i.is_unique_constraint = 0
               AND i.is_disabled = {(action == "DISABLE" ? 0 : 1)}
               AND t.name IN ({tableList});

             DECLARE @statement nvarchar(max);

             DECLARE indexCursor CURSOR LOCAL FAST_FORWARD FOR SELECT Statement FROM @statements;
             OPEN indexCursor;
             FETCH NEXT FROM indexCursor INTO @statement;

             WHILE @@FETCH_STATUS = 0
             BEGIN
                 EXEC sp_executesql @statement;
                 FETCH NEXT FROM indexCursor INTO @statement;
             END

             CLOSE indexCursor;
             DEALLOCATE indexCursor;

             SELECT COUNT(*) FROM @statements;
             """;

        using var connection = new SqlConnection(_connectionString);
        connection.Open();

        using var command = new SqlCommand(sql, connection) { CommandTimeout = 0 };
        var stopwatch = Stopwatch.StartNew();
        var count = Convert.ToInt32(command.ExecuteScalar());

        Console.WriteLine($"   {verb} {count} indeksow w {stopwatch.Elapsed.TotalSeconds:N1}s");
    }

    public void UpdateStatistics(long minimumRows = 1_000_000)
    {
        Console.WriteLine($"== UPDATE STATISTICS WITH FULLSCAN (tabele powyzej {minimumRows:N0} wierszy) ==");

        var sql =
            $"""
             DECLARE @statements TABLE (Statement nvarchar(max));

             INSERT INTO @statements (Statement)
             SELECT N'UPDATE STATISTICS [' + s.name + N'].[' + t.name + N'] WITH FULLSCAN;'
             FROM sys.tables AS t
             JOIN sys.schemas AS s ON s.schema_id = t.schema_id
             JOIN sys.dm_db_partition_stats AS p
                 ON p.object_id = t.object_id AND p.index_id IN (0, 1)
             GROUP BY s.name, t.name
             HAVING SUM(p.row_count) >= {minimumRows};

             DECLARE @statement nvarchar(max);

             DECLARE statsCursor CURSOR LOCAL FAST_FORWARD FOR SELECT Statement FROM @statements;
             OPEN statsCursor;
             FETCH NEXT FROM statsCursor INTO @statement;

             WHILE @@FETCH_STATUS = 0
             BEGIN
                 EXEC sp_executesql @statement;
                 FETCH NEXT FROM statsCursor INTO @statement;
             END

             CLOSE statsCursor;
             DEALLOCATE statsCursor;

             SELECT COUNT(*) FROM @statements;
             """;

        using var connection = new SqlConnection(_connectionString);
        connection.Open();

        using var command = new SqlCommand(sql, connection) { CommandTimeout = 0 };
        var stopwatch = Stopwatch.StartNew();
        var count = Convert.ToInt32(command.ExecuteScalar());

        Console.WriteLine($"   zaktualizowano statystyki {count} tabel w {stopwatch.Elapsed.TotalSeconds:N1}s");
    }

    /// <summary>
    /// Bez tego aplikacja przy pierwszym zapisie dostanie konflikt klucza glownego,
    /// bo licznik identity nadal wskazuje 1, a my wstawilismy wiersze z wlasnymi kluczami.
    /// </summary>
    public void ReseedIdentityColumns()
    {
        Console.WriteLine("== DBCC CHECKIDENT RESEED ==");

        const string Sql =
            """
            DECLARE @statements TABLE (Statement nvarchar(max));

            INSERT INTO @statements (Statement)
            SELECT N'DBCC CHECKIDENT (''' + s.name + N'.' + t.name + N''', RESEED) WITH NO_INFOMSGS;'
            FROM sys.identity_columns AS c
            JOIN sys.tables AS t ON t.object_id = c.object_id
            JOIN sys.schemas AS s ON s.schema_id = t.schema_id;

            DECLARE @statement nvarchar(max);

            DECLARE identityCursor CURSOR LOCAL FAST_FORWARD FOR SELECT Statement FROM @statements;
            OPEN identityCursor;
            FETCH NEXT FROM identityCursor INTO @statement;

            WHILE @@FETCH_STATUS = 0
            BEGIN
                EXEC sp_executesql @statement;
                FETCH NEXT FROM identityCursor INTO @statement;
            END

            CLOSE identityCursor;
            DEALLOCATE identityCursor;

            SELECT COUNT(*) FROM @statements;
            """;

        using var connection = new SqlConnection(_connectionString);
        connection.Open();

        using var command = new SqlCommand(Sql, connection) { CommandTimeout = 0 };
        var count = Convert.ToInt32(command.ExecuteScalar());

        Console.WriteLine($"   przestawiono licznik identity w {count} tabelach");
    }

    public void Backup(string directory = "/var/opt/mssql/backup")
    {
        var path = $"{directory}/{DatabaseName}.bak";
        Console.WriteLine($"== BACKUP DATABASE -> {path} ==");

        Execute(
            $"""
             BACKUP DATABASE [{DatabaseName}]
             TO DISK = '{path}'
             WITH INIT, COMPRESSION, STATS = 10;
             """,
            "kopia zapasowa",
            timeoutSeconds: 0);
    }

    public IReadOnlyDictionary<string, long> ReadRowCounts()
    {
        const string Sql =
            """
            SELECT t.name AS TableName, SUM(p.row_count) AS TotalRows
            FROM sys.tables AS t
            JOIN sys.dm_db_partition_stats AS p
                ON p.object_id = t.object_id AND p.index_id IN (0, 1)
            GROUP BY t.name
            HAVING SUM(p.row_count) > 0
            ORDER BY SUM(p.row_count) DESC;
            """;

        var results = new Dictionary<string, long>(StringComparer.OrdinalIgnoreCase);

        using var connection = new SqlConnection(_connectionString);
        connection.Open();

        using var command = new SqlCommand(Sql, connection) { CommandTimeout = 0 };
        using var reader = command.ExecuteReader();

        while (reader.Read())
        {
            results[reader.GetString(0)] = reader.GetInt64(1);
        }

        return results;
    }

    public long ReadDataSizeMegabytes()
    {
        const string Sql =
            """
            SELECT CAST(SUM(size) * 8.0 / 1024 AS bigint)
            FROM sys.database_files
            WHERE type_desc = 'ROWS';
            """;

        using var connection = new SqlConnection(_connectionString);
        connection.Open();

        using var command = new SqlCommand(Sql, connection);
        return Convert.ToInt64(command.ExecuteScalar());
    }

    private void TryExecute(string sql, string label, int timeoutSeconds = 600)
    {
        try
        {
            using var connection = new SqlConnection(_connectionString);
            connection.Open();

            using var command = new SqlCommand(sql, connection) { CommandTimeout = timeoutSeconds };
            command.ExecuteNonQuery();

            Console.WriteLine($"   {label}: OK");
        }
        catch (SqlException exception)
        {
            Console.WriteLine($"   {label}: pominieto ({exception.Message.Split('\n')[0]})");
        }
    }

    public void DisableCourseMeetingIndexes() => SetCourseMeetingIndexes("DISABLE", "wylaczono");

    public void RebuildCourseMeetingIndexes() => SetCourseMeetingIndexes("REBUILD", "odbudowano");

    private void SetCourseMeetingIndexes(string action, string verb)
    {
        Console.WriteLine($"== {(action == "DISABLE" ? "Wylaczanie" : "Odbudowa")} indeksow CourseMeetings ==");

        var sql =
            $"""
             DECLARE @statements TABLE (Statement nvarchar(max));

             INSERT INTO @statements (Statement)
             SELECT N'ALTER INDEX [' + i.name + N'] ON [' + s.name + N'].[' + t.name + N'] {action};'
             FROM sys.indexes AS i
             JOIN sys.tables AS t ON t.object_id = i.object_id
             JOIN sys.schemas AS s ON s.schema_id = t.schema_id
             WHERE t.name = 'CourseMeetings'
               AND i.type_desc = 'NONCLUSTERED'
               AND i.is_unique = 0
               AND i.is_primary_key = 0
               AND i.is_unique_constraint = 0
               AND i.is_disabled = {(action == "DISABLE" ? 0 : 1)};

             DECLARE @statement nvarchar(max);
             DECLARE indexCursor CURSOR LOCAL FAST_FORWARD FOR SELECT Statement FROM @statements;
             OPEN indexCursor;
             FETCH NEXT FROM indexCursor INTO @statement;

             WHILE @@FETCH_STATUS = 0
             BEGIN
                 EXEC sp_executesql @statement;
                 FETCH NEXT FROM indexCursor INTO @statement;
             END

             CLOSE indexCursor;
             DEALLOCATE indexCursor;

             SELECT COUNT(*) FROM @statements;
             """;

        using var connection = new SqlConnection(_connectionString);
        connection.Open();
        using var command = new SqlCommand(sql, connection) { CommandTimeout = 0 };
        var stopwatch = Stopwatch.StartNew();
        var count = Convert.ToInt32(command.ExecuteScalar());
        Console.WriteLine($"   {verb} {count} indeksow w {stopwatch.Elapsed.TotalSeconds:N1}s");
    }

    /// <summary>
    /// Usuwa kursy z fill-semester i wiersze, ktore fill faktycznie tworzy.
    /// Nie skanuje obecnosci/ocen/zadan (10 mln+), bo fill ich nie zapisuje.
    /// </summary>
    public void DeleteGeneratedSemesterFill(int semesterId, string courseCodePrefix)
    {
        var prefixLiteral = courseCodePrefix.Replace("'", "''");
        var sql =
            $"""
            SET NOCOUNT ON;
            SET XACT_ABORT ON;

            IF OBJECT_ID('tempdb..#FillCourses') IS NOT NULL DROP TABLE #FillCourses;

            SELECT Id
            INTO #FillCourses
            FROM Courses
            WHERE SemesterId = {semesterId}
              AND (
                    Code LIKE '{prefixLiteral}%'
                 OR Code LIKE 'K-W[0-9]%'
              );

            CREATE CLUSTERED INDEX IX_FillCourses ON #FillCourses(Id);

            DECLARE @minMeetingId int, @maxMeetingId int;

            SELECT @minMeetingId = MIN(m.Id), @maxMeetingId = MAX(m.Id)
            FROM CourseMeetings m
            INNER JOIN #FillCourses c ON c.Id = m.CourseId;

            IF @minMeetingId IS NOT NULL
            BEGIN
                DELETE FROM CourseMeetings
                WHERE Id >= @minMeetingId AND Id <= @maxMeetingId;
            END

            DELETE m
            FROM CourseGroupMembers m
            INNER JOIN CourseGroups g ON g.Id = m.CourseGroupId
            INNER JOIN #FillCourses c ON c.Id = g.CourseId;

            DELETE e
            FROM Enrollments e
            INNER JOIN #FillCourses c ON c.Id = e.CourseId;

            DELETE x
            FROM CourseGroupStudentGroups x
            INNER JOIN CourseGroups g ON g.Id = x.CourseGroupId
            INNER JOIN #FillCourses c ON c.Id = g.CourseId;

            DELETE g FROM CourseGroups g INNER JOIN #FillCourses c ON c.Id = g.CourseId;

            DELETE l
            FROM CourseDeliveryLecturers l
            INNER JOIN CourseDeliveries d ON d.Id = l.CourseDeliveryId
            INNER JOIN #FillCourses c ON c.Id = d.CourseId;

            DELETE d FROM CourseDeliveries d INNER JOIN #FillCourses c ON c.Id = d.CourseId;
            DELETE c FROM Courses c INNER JOIN #FillCourses t ON t.Id = c.Id;

            DROP TABLE #FillCourses;
            """;

        Execute(sql, $"usuwanie fill K-S{semesterId}-*", timeoutSeconds: 0);
    }

    private void Execute(string sql, string label, int timeoutSeconds = 600)
    {
        using var connection = new SqlConnection(_connectionString);
        connection.Open();

        using var command = new SqlCommand(sql, connection) { CommandTimeout = timeoutSeconds };
        command.ExecuteNonQuery();
        Console.WriteLine($"   {label}: OK");
    }
}
