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

        EnsureParameter(
            context,
            SystemParameterKeys.ScheduleGridHourStart,
            "Harmonogram - poczatek osi godzin",
            "Pierwsza godzina wyswietlana w siatce harmonogramu (0-23). Przyklad: 7 oznacza 07:00.",
            "7",
            SystemParameterValueType.Integer);

        EnsureParameter(
            context,
            SystemParameterKeys.ScheduleGridHourEnd,
            "Harmonogram - koniec osi godzin",
            "Koniec osi godzin w siatce harmonogramu (1-24), wyklucznie. Przyklad: 22 oznacza widok do 21:59.",
            "22",
            SystemParameterValueType.Integer);

        EnsureParameter(
            context,
            SystemParameterKeys.LessonHourMinutes,
            "Harmonogram - minuty godziny dydaktycznej",
            "Ile minut zegarowych odpowiada 1 godzinie dydaktycznej. Przyklad: 45 oznacza, ze 135 min zegarowych = 3 godz. dyd.",
            "45",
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
