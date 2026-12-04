using System.Globalization;
using System.Linq.Expressions;
using System.Reflection;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace Sklep.DataGenerator.Bulk;

internal sealed class ColumnAccessor
{
    public required string ColumnName { get; init; }

    public required Type ClrType { get; init; }

    public required Func<object, object> ReadValue { get; init; }
}

/// <summary>
/// Mapowanie encji na tabele i kolumny wyliczone z metadanych EF Core.
/// Nazwy tabel i kolumn nie sa nigdzie zapisane na sztywno, dzieki czemu
/// generator automatycznie nadaza za migracjami.
/// </summary>
internal sealed class EntityTableMap
{
    public required Type ClrType { get; init; }

    public required string TableName { get; init; }

    public string? Schema { get; init; }

    public required IReadOnlyList<ColumnAccessor> Columns { get; init; }

    public string QualifiedName =>
        string.IsNullOrEmpty(Schema) ? $"[{TableName}]" : $"[{Schema}].[{TableName}]";

    public static EntityTableMap Build(IModel model, Type clrType)
    {
        var entityType = model.FindEntityType(clrType)
            ?? throw new InvalidOperationException(
                $"Typ {clrType.Name} nie jest zamapowany w modelu SklepDbContext.");

        var tableName = entityType.GetTableName()
            ?? throw new InvalidOperationException(
                $"Typ {clrType.Name} nie ma przypisanej tabeli (byc moze jest widokiem).");

        var schema = entityType.GetSchema();
        var storeObject = StoreObjectIdentifier.Table(tableName, schema);

        var columns = new List<ColumnAccessor>();

        foreach (var property in entityType.GetProperties())
        {
            var columnName = property.GetColumnName(storeObject);

            if (columnName is null)
            {
                continue;
            }

            var propertyInfo = property.PropertyInfo;

            if (propertyInfo is null)
            {
                // Wlasciwosc cienia (shadow property) - nie ma odpowiednika w klasie CLR.
                // Jesli kolumna dopuszcza NULL, mozemy ja pominac i pozwolic serwerowi wstawic NULL.
                if (property.IsNullable)
                {
                    continue;
                }

                throw new InvalidOperationException(
                    $"Tabela {tableName} ma wymagana kolumne cienia {columnName}, " +
                    "ktorej generator nie potrafi wypelnic. Dodaj obsluge recznie.");
            }

            var getter = BuildGetter(clrType, propertyInfo);
            var converter = property.GetValueConverter();

            columns.Add(new ColumnAccessor
            {
                ColumnName = columnName,
                ClrType = propertyInfo.PropertyType,
                ReadValue = entity => ToProviderValue(getter(entity), converter)
            });
        }

        if (columns.Count == 0)
        {
            throw new InvalidOperationException($"Nie znaleziono kolumn dla tabeli {tableName}.");
        }

        return new EntityTableMap
        {
            ClrType = clrType,
            TableName = tableName,
            Schema = schema,
            Columns = columns
        };
    }

    private static Func<object, object?> BuildGetter(Type clrType, PropertyInfo propertyInfo)
    {
        // Skompilowane wyrazenie zamiast PropertyInfo.GetValue - przy 10 mln wierszy
        // i kilkunastu kolumnach refleksja bylaby najwolniejszym elementem calego procesu.
        var parameter = Expression.Parameter(typeof(object), "entity");
        var typedEntity = Expression.Convert(parameter, clrType);
        var propertyAccess = Expression.Property(typedEntity, propertyInfo);
        var boxed = Expression.Convert(propertyAccess, typeof(object));

        return Expression.Lambda<Func<object, object?>>(boxed, parameter).Compile();
    }

    private static object ToProviderValue(object? value, ValueConverter? converter)
    {
        if (converter is not null)
        {
            value = converter.ConvertToProvider(value);
        }

        switch (value)
        {
            case null:
                return DBNull.Value;

            // SqlBulkCopy nie zna DateOnly/TimeOnly - trzeba je zamienic na typy,
            // ktore SqlClient potrafi zapisac do kolumn date/time.
            case DateOnly dateOnly:
                return dateOnly.ToDateTime(TimeOnly.MinValue);

            case TimeOnly timeOnly:
                return timeOnly.ToTimeSpan();

            // Wyliczenia trafiaja do kolumn int - boksowany enum bywa odrzucany,
            // wiec konwertujemy na typ bazowy wyliczenia.
            case Enum enumValue:
                return Convert.ChangeType(
                    enumValue,
                    Enum.GetUnderlyingType(enumValue.GetType()),
                    CultureInfo.InvariantCulture);

            default:
                return value;
        }
    }
}
