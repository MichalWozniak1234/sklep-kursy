using System.Diagnostics;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore.Metadata;

namespace Sklep.DataGenerator.Bulk;

/// <summary>
/// Wstawia strumien encji do SQL Servera przez SqlBulkCopy.
/// Klucze glowne przydzielamy sami (KeepIdentity), zeby powiazania FK byly znane
/// przed zapisem i zeby nie bylo ani jednego odczytu zwrotnego z bazy.
/// </summary>
internal sealed class BulkWriter
{
    private readonly string _connectionString;
    private readonly IModel _model;
    private readonly int _batchSize;
    private readonly Dictionary<Type, EntityTableMap> _maps = new();

    public BulkWriter(string connectionString, IModel model, int batchSize)
    {
        _connectionString = connectionString;
        _model = model;
        _batchSize = batchSize;
    }

    public EntityTableMap MapFor<T>()
        where T : class
    {
        if (!_maps.TryGetValue(typeof(T), out var map))
        {
            map = EntityTableMap.Build(_model, typeof(T));
            _maps[typeof(T)] = map;
        }

        return map;
    }

    public long Write<T>(IEnumerable<T> rows, string label)
        where T : class
    {
        var map = MapFor<T>();
        var stopwatch = Stopwatch.StartNew();

        using var connection = new SqlConnection(_connectionString);
        connection.Open();

        using var bulkCopy = new SqlBulkCopy(
            connection,
            SqlBulkCopyOptions.TableLock | SqlBulkCopyOptions.KeepIdentity | SqlBulkCopyOptions.KeepNulls,
            externalTransaction: null)
        {
            DestinationTableName = map.QualifiedName,
            BatchSize = _batchSize,
            BulkCopyTimeout = 0,
            EnableStreaming = true,
            NotifyAfter = 500_000
        };

        for (var i = 0; i < map.Columns.Count; i++)
        {
            bulkCopy.ColumnMappings.Add(i, map.Columns[i].ColumnName);
        }

        bulkCopy.SqlRowsCopied += (_, args) =>
            Console.WriteLine(
                $"      ... {args.RowsCopied:N0} wierszy ({Rate(args.RowsCopied, stopwatch.Elapsed):N0}/s)");

        using var reader = new EntityDataReader<T>(rows, map.Columns);

        try
        {
            bulkCopy.WriteToServer(reader);
        }
        catch (Exception exception)
        {
            throw new InvalidOperationException(
                $"Blad podczas wstawiania do {map.QualifiedName} (wiersz ok. {reader.RowsRead:N0}): {exception.Message}",
                exception);
        }

        stopwatch.Stop();

        Console.WriteLine(
            $"   {label,-38} {reader.RowsRead,12:N0} wierszy  {stopwatch.Elapsed.TotalSeconds,8:N1}s  " +
            $"{Rate(reader.RowsRead, stopwatch.Elapsed),10:N0}/s");

        return reader.RowsRead;
    }

    private static double Rate(long rows, TimeSpan elapsed) =>
        elapsed.TotalSeconds <= 0 ? rows : rows / elapsed.TotalSeconds;
}
