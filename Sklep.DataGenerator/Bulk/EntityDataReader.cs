using System.Data;

namespace Sklep.DataGenerator.Bulk;

/// <summary>
/// Adapter <see cref="IDataReader"/> nad dowolnym <see cref="IEnumerable{T}"/>.
/// Pozwala podac SqlBulkCopy strumien wierszy generowanych w locie - dzieki temu
/// nigdy nie trzymamy w pamieci calej tabeli (10 mln obiektow obecnosci to kilka GB).
/// </summary>
internal sealed class EntityDataReader<T> : IDataReader
    where T : class
{
    private readonly IEnumerator<T> _enumerator;
    private readonly IReadOnlyList<ColumnAccessor> _columns;
    private T? _current;
    private bool _closed;

    public EntityDataReader(IEnumerable<T> rows, IReadOnlyList<ColumnAccessor> columns)
    {
        _enumerator = rows.GetEnumerator();
        _columns = columns;
    }

    public long RowsRead { get; private set; }

    public int FieldCount => _columns.Count;

    public bool IsClosed => _closed;

    public int Depth => 0;

    public int RecordsAffected => -1;

    public bool Read()
    {
        if (!_enumerator.MoveNext())
        {
            _current = null;
            return false;
        }

        _current = _enumerator.Current;
        RowsRead++;
        return true;
    }

    public object GetValue(int i)
    {
        if (_current is null)
        {
            throw new InvalidOperationException("Brak aktualnego wiersza - wywolaj Read() najpierw.");
        }

        return _columns[i].ReadValue(_current);
    }

    public int GetValues(object[] values)
    {
        var count = Math.Min(values.Length, FieldCount);

        for (var i = 0; i < count; i++)
        {
            values[i] = GetValue(i);
        }

        return count;
    }

    public bool IsDBNull(int i) => GetValue(i) is DBNull;

    public string GetName(int i) => _columns[i].ColumnName;

    public int GetOrdinal(string name)
    {
        for (var i = 0; i < _columns.Count; i++)
        {
            if (string.Equals(_columns[i].ColumnName, name, StringComparison.OrdinalIgnoreCase))
            {
                return i;
            }
        }

        throw new IndexOutOfRangeException($"Nie znaleziono kolumny {name}.");
    }

    public Type GetFieldType(int i)
    {
        var clrType = _columns[i].ClrType;
        var underlying = Nullable.GetUnderlyingType(clrType) ?? clrType;

        if (underlying.IsEnum)
        {
            return Enum.GetUnderlyingType(underlying);
        }

        if (underlying == typeof(DateOnly))
        {
            return typeof(DateTime);
        }

        if (underlying == typeof(TimeOnly))
        {
            return typeof(TimeSpan);
        }

        return underlying;
    }

    public string GetDataTypeName(int i) => GetFieldType(i).Name;

    public object this[int i] => GetValue(i);

    public object this[string name] => GetValue(GetOrdinal(name));

    public void Close()
    {
        _closed = true;
        _enumerator.Dispose();
    }

    public void Dispose() => Close();

    public bool NextResult() => false;

    public DataTable? GetSchemaTable() => null;

    public bool GetBoolean(int i) => (bool)GetValue(i);

    public byte GetByte(int i) => (byte)GetValue(i);

    public char GetChar(int i) => (char)GetValue(i);

    public DateTime GetDateTime(int i) => (DateTime)GetValue(i);

    public decimal GetDecimal(int i) => (decimal)GetValue(i);

    public double GetDouble(int i) => (double)GetValue(i);

    public float GetFloat(int i) => (float)GetValue(i);

    public Guid GetGuid(int i) => (Guid)GetValue(i);

    public short GetInt16(int i) => (short)GetValue(i);

    public int GetInt32(int i) => (int)GetValue(i);

    public long GetInt64(int i) => (long)GetValue(i);

    public string GetString(int i) => (string)GetValue(i);

    public long GetBytes(int i, long fieldOffset, byte[]? buffer, int bufferoffset, int length) =>
        throw new NotSupportedException();

    public long GetChars(int i, long fieldoffset, char[]? buffer, int bufferoffset, int length) =>
        throw new NotSupportedException();

    public IDataReader GetData(int i) => throw new NotSupportedException();
}
