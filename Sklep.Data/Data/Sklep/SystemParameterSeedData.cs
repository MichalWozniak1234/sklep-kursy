using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep;

public static class SystemParameterSeedData
{
    public static void Initialize(SklepDbContext context)
    {
        EnsureParameter(
            context,
            SystemParameterKeys.DefaultCourseCapacity,
            "Domyslny limit miejsc kursu",
            "Domyslny limit miejsc ustawiany przy tworzeniu nowego kursu.",
            "1000",
            SystemParameterValueType.Integer);

        context.SaveChanges();
    }

    private static void EnsureParameter(
        SklepDbContext context,
        string key,
        string name,
        string description,
        string value,
        SystemParameterValueType valueType)
    {
        if (context.SystemParameters.Any(parameter => parameter.Key == key))
        {
            return;
        }

        context.SystemParameters.Add(new SystemParameter
        {
            Key = key,
            Name = name,
            Description = description,
            Value = value,
            ValueType = valueType,
            IsEditable = true
        });
    }
}
