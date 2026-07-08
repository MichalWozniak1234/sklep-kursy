using System.Globalization;
using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.SystemParameters;
using Sklep.Models.Requests.SystemParameters;

namespace Sklep.Infrastructure.Repositories;

public class SystemParameterRepository : BaseRepository, ISystemParameterRepository
{
    public SystemParameterRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<SystemParameterDto>> GetAllAsync()
    {
        return await Context.SystemParameters
            .AsNoTracking()
            .OrderBy(parameter => parameter.Name)
            .Select(parameter => new SystemParameterDto
            {
                Id = parameter.Id,
                Key = parameter.Key,
                Name = parameter.Name,
                Description = parameter.Description,
                Value = parameter.Value,
                ValueType = (int)parameter.ValueType,
                IsEditable = parameter.IsEditable
            })
            .ToListAsync();
    }

    public async Task<SystemParameterDto?> GetByKeyAsync(string key)
    {
        return await Context.SystemParameters
            .AsNoTracking()
            .Where(parameter => parameter.Key == key)
            .Select(parameter => new SystemParameterDto
            {
                Id = parameter.Id,
                Key = parameter.Key,
                Name = parameter.Name,
                Description = parameter.Description,
                Value = parameter.Value,
                ValueType = (int)parameter.ValueType,
                IsEditable = parameter.IsEditable
            })
            .FirstOrDefaultAsync();
    }

    public async Task UpdateAsync(UpdateSystemParameterRequest request)
    {
        var parameter = await Context.SystemParameters
            .FirstOrDefaultAsync(item => item.Id == request.Id);

        if (parameter is null)
        {
            return;
        }

        if (!parameter.IsEditable)
        {
            throw new InvalidOperationException("Ten parametr systemu nie moze byc edytowany.");
        }

        var normalizedValue = request.Value.Trim();
        ValidateValue(parameter.Key, parameter.ValueType, normalizedValue);
        parameter.Value = normalizedValue;

        await Context.SaveChangesAsync();
    }

    private static void ValidateValue(
        string key,
        SystemParameterValueType valueType,
        string value)
    {
        switch (valueType)
        {
            case SystemParameterValueType.Integer:
                if (!int.TryParse(value, NumberStyles.Integer, CultureInfo.InvariantCulture, out var intValue))
                {
                    throw new InvalidOperationException("Wartosc parametru musi byc liczba calkowita.");
                }

                if (key == SystemParameterKeys.DefaultCourseCapacity && intValue <= 0)
                {
                    throw new InvalidOperationException("Domyslny limit miejsc musi byc wiekszy od zera.");
                }

                if (key == SystemParameterKeys.ScheduleGridHourStart && (intValue < 0 || intValue > 23))
                {
                    throw new InvalidOperationException("Poczatek osi godzin musi byc liczba od 0 do 23.");
                }

                if (key == SystemParameterKeys.ScheduleGridHourEnd && (intValue < 1 || intValue > 24))
                {
                    throw new InvalidOperationException("Koniec osi godzin musi byc liczba od 1 do 24.");
                }

                if (key == SystemParameterKeys.LessonHourMinutes && (intValue < 15 || intValue > 120))
                {
                    throw new InvalidOperationException("Minuty godziny dydaktycznej musza byc liczba od 15 do 120.");
                }

                break;

            case SystemParameterValueType.Decimal:
                if (!decimal.TryParse(value, NumberStyles.Number, CultureInfo.InvariantCulture, out _))
                {
                    throw new InvalidOperationException("Wartosc parametru musi byc liczba dziesietna.");
                }
                break;

            case SystemParameterValueType.Boolean:
                if (!bool.TryParse(value, out _))
                {
                    throw new InvalidOperationException("Wartosc parametru musi byc true albo false.");
                }
                break;

            case SystemParameterValueType.DateTime:
                if (!DateTime.TryParse(value, CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind, out _))
                {
                    throw new InvalidOperationException("Wartosc parametru musi byc poprawna data.");
                }
                break;
        }
    }
}
