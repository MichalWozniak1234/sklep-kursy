using System.Globalization;
using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.TimeGrids;
using Sklep.Models.Requests.TimeGrids;

namespace Sklep.Infrastructure.Repositories;

public class TimeGridRepository : BaseRepository, ITimeGridRepository
{
    private static readonly HashSet<string> AllowedScopeTypes = ["Base", "Derived", "DayFilter"];

    public TimeGridRepository(SklepDbContext context) : base(context)
    {
    }

    public async Task<IList<TimeGridDto>> GetAllAsync(int? semesterId)
    {
        var query = Context.TimeGrids
            .AsNoTracking()
            .AsQueryable();

        if (semesterId.HasValue)
        {
            query = query.Where(item => item.SemesterId == semesterId.Value);
        }

        return await query
            .OrderBy(item => item.Priority)
            .ThenBy(item => item.Name)
            .Select(item => new TimeGridDto
            {
                Id = item.Id,
                SemesterId = item.SemesterId,
                SemesterName = item.Semester != null ? item.Semester.Name : string.Empty,
                ParentTimeGridId = item.ParentTimeGridId,
                ParentTimeGridName = item.ParentTimeGrid != null ? item.ParentTimeGrid.Name : string.Empty,
                Name = item.Name,
                ScopeType = item.ScopeType,
                Description = item.Description ?? string.Empty,
                WeekType = item.WeekType,
                AllowedDays = item.AllowedDays,
                PreferredStartTime = item.PreferredStartTime,
                PreferredEndTime = item.PreferredEndTime,
                PreferredCourseDeliveryForms = item.PreferredCourseDeliveryForms,
                AllowedCourseDeliveryForms = item.AllowedCourseDeliveryForms,
                AudienceGroup = item.AudienceGroup,
                Priority = item.Priority,
                IsActive = item.IsActive,
            })
            .ToListAsync();
    }

    public async Task<TimeGridDto?> GetByIdAsync(int id)
    {
        return await Context.TimeGrids
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new TimeGridDto
            {
                Id = item.Id,
                SemesterId = item.SemesterId,
                SemesterName = item.Semester != null ? item.Semester.Name : string.Empty,
                ParentTimeGridId = item.ParentTimeGridId,
                ParentTimeGridName = item.ParentTimeGrid != null ? item.ParentTimeGrid.Name : string.Empty,
                Name = item.Name,
                ScopeType = item.ScopeType,
                Description = item.Description ?? string.Empty,
                WeekType = item.WeekType,
                AllowedDays = item.AllowedDays,
                PreferredStartTime = item.PreferredStartTime,
                PreferredEndTime = item.PreferredEndTime,
                PreferredCourseDeliveryForms = item.PreferredCourseDeliveryForms,
                AllowedCourseDeliveryForms = item.AllowedCourseDeliveryForms,
                AudienceGroup = item.AudienceGroup,
                Priority = item.Priority,
                IsActive = item.IsActive,
            })
            .FirstOrDefaultAsync();
    }

    public async Task<TimeGridDto> CreateAsync(CreateTimeGridRequest request)
    {
        var normalized = Normalize(request);
        await ValidateAsync(normalized, null);
        await ValidateInitialRangesAsync(normalized);

        var item = new TimeGrid();
        Apply(item, normalized);

        Context.TimeGrids.Add(item);
        foreach (var rangeRequest in normalized.Ranges)
        {
            item.SemesterRanges.Add(new TimeGridSemesterRange
            {
                SemesterId = normalized.SemesterId,
                StartDate = rangeRequest.StartDate,
                EndDate = rangeRequest.EndDate,
                IncludedDates = NormalizeIncludedDates(rangeRequest.IncludedDates),
                Name = null,
                Priority = 0,
                IsActive = rangeRequest.IsActive,
            });

            if (!string.IsNullOrWhiteSpace(rangeRequest.ChildTimeGridName))
            {
                Context.TimeGrids.Add(new TimeGrid
                {
                    ParentTimeGrid = item,
                    SemesterId = normalized.SemesterId,
                    Name = rangeRequest.ChildTimeGridName.Trim(),
                    ScopeType = "Derived",
                    Description = null,
                    WeekType = normalized.WeekType,
                    AllowedDays = normalized.AllowedDays,
                    PreferredStartTime = normalized.PreferredStartTime,
                    PreferredEndTime = normalized.PreferredEndTime,
                    PreferredCourseDeliveryForms = normalized.PreferredCourseDeliveryForms,
                    AllowedCourseDeliveryForms = normalized.AllowedCourseDeliveryForms,
                    AudienceGroup = normalized.AudienceGroup,
                    Priority = normalized.Priority,
                    IsActive = normalized.IsActive,
                    SemesterRanges =
                    {
                        new TimeGridSemesterRange
                        {
                            SemesterId = normalized.SemesterId,
                            StartDate = rangeRequest.StartDate,
                            EndDate = rangeRequest.EndDate,
                            IncludedDates = NormalizeIncludedDates(rangeRequest.IncludedDates),
                            Name = null,
                            Priority = 0,
                            IsActive = rangeRequest.IsActive,
                        },
                    },
                });
            }
        }

        await Context.SaveChangesAsync();

        return await GetByIdAsync(item.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac zapisanej siatki czasowej.");
    }

    public async Task<TimeGridDto?> UpdateAsync(UpdateTimeGridRequest request)
    {
        var item = await Context.TimeGrids.FirstOrDefaultAsync(grid => grid.Id == request.Id);
        if (item is null)
        {
            return null;
        }

        var normalized = Normalize(request);
        await ValidateAsync(normalized, request.Id);
        Apply(item, normalized);
        await Context.SaveChangesAsync();

        return await GetByIdAsync(item.Id);
    }

    public async Task DeleteAsync(int id)
    {
        var item = await Context.TimeGrids.FirstOrDefaultAsync(grid => grid.Id == id);
        if (item is null)
        {
            return;
        }

        var isUsedByMeetings = await Context.CourseMeetings
            .IgnoreQueryFilters()
            .AnyAsync(meeting => !meeting.IsDeleted && meeting.TimeGridId == id);

        if (isUsedByMeetings)
        {
            throw new InvalidOperationException(
                "Nie mozna usunac siatki czasowej przypisanej do spotkan. Najpierw usun przypisanie z harmonogramu albo dezaktywuj siatke.");
        }

        var isParentOfActiveGrids = await Context.TimeGrids
            .AnyAsync(grid => grid.ParentTimeGridId == id);

        if (isParentOfActiveGrids)
        {
            throw new InvalidOperationException("Nie mozna usunac siatki czasowej uzywanej jako rodzic aktywnych siatek pochodnych.");
        }

        var hasActiveRanges = await Context.TimeGridSemesterRanges
            .AnyAsync(range => range.TimeGridId == id && range.IsActive);

        if (hasActiveRanges)
        {
            throw new InvalidOperationException("Nie mozna usunac siatki czasowej z aktywnymi zakresami semestralnymi.");
        }

        item.IsDeleted = true;
        await Context.SaveChangesAsync();
    }

    public async Task<IList<TimeGridSemesterRangeDto>> GetRangesAsync(int timeGridId, int? semesterId)
    {
        var query = Context.TimeGridSemesterRanges
            .AsNoTracking()
            .Where(range => range.TimeGridId == timeGridId);

        if (semesterId.HasValue)
        {
            query = query.Where(range => range.SemesterId == semesterId.Value);
        }

        return await ProjectRange(query
                .OrderBy(range => range.StartDate)
                .ThenBy(range => range.Priority)
                .ThenBy(range => range.Id))
            .ToListAsync();
    }

    public async Task<TimeGridSemesterRangeDto?> GetRangeByIdAsync(int id)
    {
        return await ProjectRange(Context.TimeGridSemesterRanges.AsNoTracking().Where(range => range.Id == id))
            .FirstOrDefaultAsync();
    }

    public async Task<TimeGridSemesterRangeDto> CreateRangeAsync(CreateTimeGridSemesterRangeRequest request)
    {
        await ValidateRangeAsync(request);

        var range = new TimeGridSemesterRange();
        ApplyRange(range, request);
        Context.TimeGridSemesterRanges.Add(range);
        await Context.SaveChangesAsync();

        return await GetRangeByIdAsync(range.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac zapisanego zakresu siatki czasowej.");
    }

    public async Task<TimeGridSemesterRangeDto?> UpdateRangeAsync(UpdateTimeGridSemesterRangeRequest request)
    {
        var range = await Context.TimeGridSemesterRanges.FirstOrDefaultAsync(item => item.Id == request.Id);
        if (range is null)
        {
            return null;
        }

        await ValidateRangeAsync(request);
        ApplyRange(range, request);
        await Context.SaveChangesAsync();

        return await GetRangeByIdAsync(range.Id);
    }

    public async Task DeleteRangeAsync(int id)
    {
        var range = await Context.TimeGridSemesterRanges.FirstOrDefaultAsync(item => item.Id == id);
        if (range is null)
        {
            return;
        }

        range.IsDeleted = true;
        await Context.SaveChangesAsync();
    }

    public async Task<TimeGridCalendarDto?> GetCalendarAsync(int timeGridId, int semesterId)
    {
        var semester = await Context.Semesters
            .AsNoTracking()
            .FirstOrDefaultAsync(item => item.Id == semesterId);

        if (semester is null)
        {
            return null;
        }

        var chain = await GetTimeGridChainAsync(timeGridId);
        if (chain.Count == 0)
        {
            return null;
        }

        var target = chain[^1];
        var effective = BuildEffectiveRules(chain);
        var ranges = await GetEffectiveRangesAsync(chain, semesterId);
        var columns = BuildCalendarColumns(ranges, effective.AllowedDays);

        return new TimeGridCalendarDto
        {
            TimeGridId = target.Id,
            TimeGridName = target.Name,
            SemesterId = semester.Id,
            SemesterName = semester.Name,
            EffectiveRules = effective,
            Columns = columns,
            Message = columns.Count == 0 ? "Brak dat pasujacych do siatki czasowej w wybranym semestrze." : string.Empty,
        };
    }

    private static CreateTimeGridRequest Normalize(CreateTimeGridRequest request) =>
        new()
        {
            ParentTimeGridId = request.ParentTimeGridId,
            SemesterId = request.SemesterId,
            Name = request.Name.Trim(),
            ScopeType = string.IsNullOrWhiteSpace(request.ScopeType) ? "Base" : request.ScopeType.Trim(),
            Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim(),
            WeekType = request.WeekType.Trim(),
            AllowedDays = NormalizeCsv(request.AllowedDays),
            PreferredStartTime = request.PreferredStartTime.Trim(),
            PreferredEndTime = request.PreferredEndTime.Trim(),
            PreferredCourseDeliveryForms = NormalizeCsv(request.PreferredCourseDeliveryForms),
            AllowedCourseDeliveryForms = NormalizeCsv(request.AllowedCourseDeliveryForms),
            AudienceGroup = request.AudienceGroup.Trim(),
            Priority = request.Priority,
            IsActive = request.IsActive,
            Ranges = request.Ranges
                .Select(range => new CreateTimeGridInitialRangeRequest
                {
                    StartDate = range.StartDate,
                    EndDate = range.EndDate,
                    IncludedDates = NormalizeIncludedDates(range.IncludedDates),
                    ChildTimeGridName = string.IsNullOrWhiteSpace(range.ChildTimeGridName)
                        ? null
                        : range.ChildTimeGridName.Trim(),
                    IsActive = range.IsActive,
                })
                .ToList(),
        };

    private async Task ValidateAsync(CreateTimeGridRequest request, int? currentId)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
        {
            throw new InvalidOperationException("Nazwa siatki czasowej jest wymagana.");
        }

        var semesterExists = await Context.Semesters
            .AsNoTracking()
            .AnyAsync(item => item.Id == request.SemesterId);

        if (!semesterExists)
        {
            throw new InvalidOperationException("Nie znaleziono semestru dla siatki czasowej.");
        }

        if (!AllowedScopeTypes.Contains(request.ScopeType))
        {
            throw new InvalidOperationException("Typ siatki czasowej jest nieprawidlowy.");
        }

        if (request.ParentTimeGridId.HasValue)
        {
            if (currentId.HasValue && request.ParentTimeGridId.Value == currentId.Value)
            {
                throw new InvalidOperationException("Siatka czasowa nie moze dziedziczyc sama po sobie.");
            }

            var parentExists = await Context.TimeGrids
                .AsNoTracking()
                .AnyAsync(item =>
                    item.Id == request.ParentTimeGridId.Value &&
                    item.SemesterId == request.SemesterId &&
                    item.IsActive);

            if (!parentExists)
            {
                throw new InvalidOperationException("Nie znaleziono aktywnej siatki bazowej w wybranym semestrze.");
            }

            if (currentId.HasValue && await WouldCreateCycleAsync(currentId.Value, request.ParentTimeGridId.Value))
            {
                throw new InvalidOperationException("Dziedziczenie siatek czasowych nie moze tworzyc cyklu.");
            }
        }

        if (request.ScopeType == "Base" && request.ParentTimeGridId.HasValue)
        {
            throw new InvalidOperationException("Siatka bazowa nie moze wskazywac siatki nadrzednej.");
        }

        if (string.IsNullOrWhiteSpace(request.AllowedDays))
        {
            throw new InvalidOperationException("Wybierz co najmniej jeden dozwolony dzien.");
        }

        if (!IsValidTime(request.PreferredStartTime) || !IsValidTime(request.PreferredEndTime))
        {
            throw new InvalidOperationException("Preferowane godziny musza miec format HH:mm.");
        }

        var start = TimeSpan.ParseExact(request.PreferredStartTime, @"hh\:mm", CultureInfo.InvariantCulture);
        var end = TimeSpan.ParseExact(request.PreferredEndTime, @"hh\:mm", CultureInfo.InvariantCulture);
        if (end <= start)
        {
            throw new InvalidOperationException("Godzina konca musi byc pozniejsza niz godzina startu.");
        }

        if (request.Priority < 0)
        {
            throw new InvalidOperationException("Priorytet nie moze byc ujemny.");
        }

        var nameExists = await Context.TimeGrids
            .AnyAsync(item =>
                item.SemesterId == request.SemesterId &&
                item.Name == request.Name &&
                (!currentId.HasValue || item.Id != currentId.Value));

        if (nameExists)
        {
            throw new InvalidOperationException("Siatka czasowa o tej nazwie juz istnieje w wybranym semestrze.");
        }
    }

    private async Task ValidateInitialRangesAsync(CreateTimeGridRequest request)
    {
        if (request.Ranges.Count == 0)
        {
            throw new InvalidOperationException("Dodaj co najmniej jeden zakres dat dla siatki czasowej.");
        }

        var semester = await Context.Semesters
            .AsNoTracking()
            .FirstOrDefaultAsync(item => item.Id == request.SemesterId);

        if (semester is null)
        {
            throw new InvalidOperationException("Nie znaleziono semestru dla zakresu siatki czasowej.");
        }

        var semesterStart = DateOnly.FromDateTime(semester.StartDate);
        var semesterEnd = DateOnly.FromDateTime(semester.EndDate);

        foreach (var range in request.Ranges)
        {
            if (range.EndDate < range.StartDate)
            {
                throw new InvalidOperationException("Data konca zakresu musi byc pozniejsza lub rowna dacie startu.");
            }

            if (range.StartDate < semesterStart || range.EndDate > semesterEnd)
            {
                throw new InvalidOperationException("Zakres siatki czasowej musi miescic sie w granicach semestru.");
            }

            ValidateIncludedDates(
                NormalizeIncludedDates(range.IncludedDates),
                range.StartDate,
                range.EndDate,
                request.AllowedDays);
        }

        ValidateNoOverlappingRanges(request.Ranges.Select(range => (range.StartDate, range.EndDate)).ToList(), null);

        var childNames = request.Ranges
            .Select(range => range.ChildTimeGridName)
            .Where(name => !string.IsNullOrWhiteSpace(name))
            .Select(name => name!.Trim())
            .ToList();

        if (childNames.Count == 0)
        {
            return;
        }

        if (childNames.Any(name => string.Equals(name, request.Name, StringComparison.OrdinalIgnoreCase)))
        {
            throw new InvalidOperationException("Nazwa siatki pochodnej nie moze byc taka sama jak nazwa siatki glownej.");
        }

        if (childNames.Distinct(StringComparer.OrdinalIgnoreCase).Count() != childNames.Count)
        {
            throw new InvalidOperationException("Nazwy siatek pochodnych w zakresach nie moga sie powtarzac.");
        }

        var existingChildName = await Context.TimeGrids
            .AsNoTracking()
            .Where(grid => grid.SemesterId == request.SemesterId && childNames.Contains(grid.Name))
            .Select(grid => grid.Name)
            .FirstOrDefaultAsync();

        if (!string.IsNullOrWhiteSpace(existingChildName))
        {
            throw new InvalidOperationException($"Siatka czasowa o nazwie '{existingChildName}' juz istnieje w wybranym semestrze.");
        }
    }

    private static bool IsValidTime(string value) =>
        TimeSpan.TryParseExact(value, @"hh\:mm", CultureInfo.InvariantCulture, out var parsed) &&
        parsed >= TimeSpan.Zero &&
        parsed < TimeSpan.FromDays(1);

    private static string NormalizeCsv(string value) =>
        string.Join(", ", value.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries));

    private static string NormalizeIncludedDates(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return string.Empty;
        }

        var parsed = value
            .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Select(item => DateOnly.TryParseExact(item, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var date)
                ? date
                : (DateOnly?)null)
            .Where(date => date.HasValue)
            .Select(date => date!.Value)
            .Distinct()
            .OrderBy(date => date)
            .Select(date => date.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture));

        return string.Join(", ", parsed);
    }

    private static HashSet<DateOnly> ParseDateSet(string value) =>
        value.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Select(item => DateOnly.TryParseExact(item, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var date)
                ? date
                : (DateOnly?)null)
            .Where(date => date.HasValue)
            .Select(date => date!.Value)
            .ToHashSet();

    private static void ValidateIncludedDates(
        string includedDates,
        DateOnly startDate,
        DateOnly endDate,
        string allowedDays)
    {
        if (string.IsNullOrWhiteSpace(includedDates))
        {
            return;
        }

        var allowedDaySet = ParseDaySet(allowedDays);
        foreach (var token in includedDates.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
        {
            if (!DateOnly.TryParseExact(token, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var date))
            {
                throw new InvalidOperationException($"Wybrany dzien '{token}' ma nieprawidlowy format. Uzyj RRRR-MM-DD.");
            }

            if (date < startDate || date > endDate)
            {
                throw new InvalidOperationException($"Wybrany dzien {date:yyyy-MM-dd} musi miescic sie w zakresie {startDate:yyyy-MM-dd} - {endDate:yyyy-MM-dd}.");
            }

            var dayNumber = ToBusinessDayNumber(date.DayOfWeek);
            if (allowedDaySet.Count > 0 && !allowedDaySet.Contains(dayNumber))
            {
                throw new InvalidOperationException($"Wybrany dzien {date:yyyy-MM-dd} nie pasuje do dozwolonych dni tygodnia siatki.");
            }
        }
    }

    private static void Apply(TimeGrid item, CreateTimeGridRequest request)
    {
        item.ParentTimeGridId = request.ParentTimeGridId;
        item.SemesterId = request.SemesterId;
        item.Name = request.Name;
        item.ScopeType = request.ScopeType;
        item.Description = request.Description;
        item.WeekType = request.WeekType;
        item.AllowedDays = request.AllowedDays;
        item.PreferredStartTime = request.PreferredStartTime;
        item.PreferredEndTime = request.PreferredEndTime;
        item.PreferredCourseDeliveryForms = request.PreferredCourseDeliveryForms;
        item.AllowedCourseDeliveryForms = request.AllowedCourseDeliveryForms;
        item.AudienceGroup = request.AudienceGroup;
        item.Priority = request.Priority;
        item.IsActive = request.IsActive;
    }

    private static IQueryable<TimeGridSemesterRangeDto> ProjectRange(IQueryable<TimeGridSemesterRange> query) =>
        query.Select(range => new TimeGridSemesterRangeDto
        {
            Id = range.Id,
            TimeGridId = range.TimeGridId,
            TimeGridName = range.TimeGrid != null ? range.TimeGrid.Name : string.Empty,
            SemesterId = range.SemesterId,
            SemesterName = range.Semester != null ? range.Semester.Name : string.Empty,
            StartDate = range.StartDate,
            EndDate = range.EndDate,
            IncludedDates = range.IncludedDates ?? string.Empty,
            Name = range.Name ?? string.Empty,
            Priority = range.Priority,
            IsActive = range.IsActive,
        });

    private async Task ValidateRangeAsync(CreateTimeGridSemesterRangeRequest request)
    {
        if (request.EndDate < request.StartDate)
        {
            throw new InvalidOperationException("Data konca zakresu musi byc pozniejsza lub rowna dacie startu.");
        }

        var timeGridExists = await Context.TimeGrids
            .AsNoTracking()
            .AnyAsync(grid =>
                grid.Id == request.TimeGridId &&
                grid.SemesterId == request.SemesterId &&
                grid.IsActive);

        if (!timeGridExists)
        {
            throw new InvalidOperationException("Nie znaleziono aktywnej siatki czasowej dla wybranego semestru.");
        }

        var semester = await Context.Semesters
            .AsNoTracking()
            .FirstOrDefaultAsync(item => item.Id == request.SemesterId);

        if (semester is null)
        {
            throw new InvalidOperationException("Nie znaleziono semestru dla zakresu siatki czasowej.");
        }

        var semesterStart = DateOnly.FromDateTime(semester.StartDate);
        var semesterEnd = DateOnly.FromDateTime(semester.EndDate);
        if (request.StartDate < semesterStart || request.EndDate > semesterEnd)
        {
            throw new InvalidOperationException("Zakres siatki czasowej musi miescic sie w granicach semestru.");
        }

        if (request.Priority < 0)
        {
            throw new InvalidOperationException("Priorytet zakresu nie moze byc ujemny.");
        }

        var editedRangeId = request is UpdateTimeGridSemesterRangeRequest updateRequest ? updateRequest.Id : (int?)null;
        var existingRanges = await Context.TimeGridSemesterRanges
            .AsNoTracking()
            .Where(range =>
                range.TimeGridId == request.TimeGridId &&
                range.SemesterId == request.SemesterId &&
                range.IsActive &&
                (!editedRangeId.HasValue || range.Id != editedRangeId.Value))
            .Select(range => new { range.StartDate, range.EndDate })
            .ToListAsync();

        var ranges = existingRanges
            .Select(range => (range.StartDate, range.EndDate))
            .Append((request.StartDate, request.EndDate))
            .ToList();

        ValidateNoOverlappingRanges(ranges, "Zakresy dat w jednej siatce nie moga sie nakladac.");

        var timeGrid = await Context.TimeGrids
            .AsNoTracking()
            .FirstOrDefaultAsync(grid => grid.Id == request.TimeGridId);

        if (timeGrid is null)
        {
            throw new InvalidOperationException("Nie znaleziono siatki czasowej dla zakresu.");
        }

        ValidateIncludedDates(
            NormalizeIncludedDates(request.IncludedDates),
            request.StartDate,
            request.EndDate,
            timeGrid.AllowedDays);
    }

    private static void ValidateNoOverlappingRanges(IList<(DateOnly StartDate, DateOnly EndDate)> ranges, string? message)
    {
        var ordered = ranges.OrderBy(range => range.StartDate).ThenBy(range => range.EndDate).ToList();
        for (var index = 1; index < ordered.Count; index++)
        {
            if (ordered[index].StartDate <= ordered[index - 1].EndDate)
            {
                throw new InvalidOperationException(message ?? "Zakresy dat w jednej siatce nie moga sie nakladac.");
            }
        }
    }

    private static void ApplyRange(TimeGridSemesterRange range, CreateTimeGridSemesterRangeRequest request)
    {
        range.TimeGridId = request.TimeGridId;
        range.SemesterId = request.SemesterId;
        range.StartDate = request.StartDate;
        range.EndDate = request.EndDate;
        range.IncludedDates = NormalizeIncludedDates(request.IncludedDates);
        range.Name = string.IsNullOrWhiteSpace(request.Name) ? null : request.Name.Trim();
        range.Priority = request.Priority;
        range.IsActive = request.IsActive;
    }

    private async Task<bool> WouldCreateCycleAsync(int editedGridId, int parentGridId)
    {
        var visited = new HashSet<int> { editedGridId };
        var currentParentId = parentGridId;

        while (true)
        {
            if (!visited.Add(currentParentId))
            {
                return true;
            }

            var nextParentId = await Context.TimeGrids
                .AsNoTracking()
                .Where(grid => grid.Id == currentParentId)
                .Select(grid => grid.ParentTimeGridId)
                .FirstOrDefaultAsync();

            if (!nextParentId.HasValue)
            {
                return false;
            }

            currentParentId = nextParentId.Value;
        }
    }

    private async Task<List<TimeGrid>> GetTimeGridChainAsync(int timeGridId)
    {
        var childToParent = new List<TimeGrid>();
        var visited = new HashSet<int>();
        int? currentId = timeGridId;

        while (currentId.HasValue)
        {
            if (!visited.Add(currentId.Value))
            {
                throw new InvalidOperationException("Dziedziczenie siatek czasowych nie moze tworzyc cyklu.");
            }

            var grid = await Context.TimeGrids
                .AsNoTracking()
                .FirstOrDefaultAsync(item => item.Id == currentId.Value);

            if (grid is null)
            {
                return [];
            }

            childToParent.Add(grid);
            currentId = grid.ParentTimeGridId;
        }

        childToParent.Reverse();
        return childToParent;
    }

    private static TimeGridEffectiveRulesDto BuildEffectiveRules(IReadOnlyList<TimeGrid> chain)
    {
        var result = new TimeGridEffectiveRulesDto();

        foreach (var grid in chain)
        {
            result.WeekType = Pick(result.WeekType, grid.WeekType);
            result.PreferredStartTime = Pick(result.PreferredStartTime, grid.PreferredStartTime);
            result.PreferredEndTime = Pick(result.PreferredEndTime, grid.PreferredEndTime);
            result.PreferredCourseDeliveryForms = Pick(result.PreferredCourseDeliveryForms, grid.PreferredCourseDeliveryForms);
            result.AllowedCourseDeliveryForms = Pick(result.AllowedCourseDeliveryForms, grid.AllowedCourseDeliveryForms);
            result.AudienceGroup = Pick(result.AudienceGroup, grid.AudienceGroup);
            result.AllowedDays = string.IsNullOrWhiteSpace(result.AllowedDays)
                ? grid.AllowedDays
                : IntersectCsv(result.AllowedDays, grid.AllowedDays);
        }

        return result;
    }

    private async Task<IList<TimeGridSemesterRangeDto>> GetEffectiveRangesAsync(IReadOnlyList<TimeGrid> chain, int semesterId)
    {
        if (chain.Any(grid => grid.SemesterId != semesterId))
        {
            throw new InvalidOperationException("Siatka czasowa nie nalezy do wybranego semestru.");
        }

        for (var index = chain.Count - 1; index >= 0; index--)
        {
            var gridId = chain[index].Id;
            var ranges = await ProjectRange(Context.TimeGridSemesterRanges
                    .AsNoTracking()
                    .Where(range => range.TimeGridId == gridId && range.SemesterId == semesterId && range.IsActive)
                    .OrderBy(range => range.StartDate)
                    .ThenBy(range => range.Priority)
                    .ThenBy(range => range.Id))
                .ToListAsync();

            if (ranges.Count > 0)
            {
                return ranges;
            }
        }

        return [];
    }

    private static IList<TimeGridCalendarColumnDto> BuildCalendarColumns(
        IEnumerable<TimeGridSemesterRangeDto> ranges,
        string allowedDays)
    {
        var daySet = ParseDaySet(allowedDays);
        var columns = new List<TimeGridCalendarColumnDto>();

        foreach (var range in ranges)
        {
            var includedDateSet = ParseDateSet(range.IncludedDates);
            for (var date = range.StartDate; date <= range.EndDate; date = date.AddDays(1))
            {
                var dayNumber = ToBusinessDayNumber(date.DayOfWeek);
                if (daySet.Count > 0 && !daySet.Contains(dayNumber))
                {
                    continue;
                }

                if (includedDateSet.Count > 0 && !includedDateSet.Contains(date))
                {
                    continue;
                }

                columns.Add(new TimeGridCalendarColumnDto
                {
                    Date = date,
                    DayOfWeek = dayNumber,
                    Label = FormatColumnLabel(date),
                    RangeId = range.Id,
                    RangeName = range.Name,
                });
            }
        }

        return columns
            .OrderBy(column => column.Date)
            .ThenBy(column => column.RangeId)
            .ToList();
    }

    private static string Pick(string current, string next) =>
        string.IsNullOrWhiteSpace(next) ? current : next;

    private static string IntersectCsv(string left, string right)
    {
        if (string.IsNullOrWhiteSpace(right))
        {
            return left;
        }

        var rightSet = right.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .ToHashSet(StringComparer.OrdinalIgnoreCase);

        return string.Join(", ", left.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Where(rightSet.Contains));
    }

    private static HashSet<int> ParseDaySet(string value) =>
        value.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Select(item => int.TryParse(item, NumberStyles.Integer, CultureInfo.InvariantCulture, out var day) ? day : 0)
            .Where(day => day is >= 1 and <= 7)
            .ToHashSet();

    private static int ToBusinessDayNumber(DayOfWeek dayOfWeek) =>
        dayOfWeek == DayOfWeek.Sunday ? 7 : (int)dayOfWeek;

    private static string FormatColumnLabel(DateOnly date)
    {
        var dayLabel = ToBusinessDayNumber(date.DayOfWeek) switch
        {
            1 => "pn",
            2 => "wt",
            3 => "sr",
            4 => "cz",
            5 => "pt",
            6 => "so",
            7 => "nd",
            _ => string.Empty,
        };

        return FormattableString.Invariant($"{dayLabel} {date:dd.MM}");
    }
}
