using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Rooms;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Rooms;

namespace Sklep.Infrastructure.Repositories;

public class RoomRepository : BaseRepository, IRoomRepository
{
    public RoomRepository(SklepDbContext context) : base(context)
    {
    }

    public async Task<PagedResult<RoomDto>> GetListAsync(RoomListQuery query)
    {
        query.Normalize();

        var filtered = ApplyRoomListFilters(Context.Rooms.AsNoTracking(), query);
        var totalCount = await filtered.CountAsync();
        var items = await ApplyRoomListSort(filtered, query)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .Select(room => new RoomDto
            {
                Id = room.Id,
                Name = room.Name,
                Capacity = room.Capacity,
                IsOnline = room.IsOnline,
                IsComputerRoom = room.IsComputerRoom,
                AllowsConcurrentMeetings = room.AllowsConcurrentMeetings,
                IsActive = room.IsActive,
                SortOrder = room.SortOrder,
            })
            .ToListAsync();

        return PagedResult<RoomDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    public async Task<IList<RoomDto>> GetAllAsync()
    {
        return await Context.Rooms
            .AsNoTracking()
            .OrderBy(room => room.SortOrder)
            .ThenBy(room => room.Name)
            .Select(room => new RoomDto
            {
                Id = room.Id,
                Name = room.Name,
                Capacity = room.Capacity,
                IsOnline = room.IsOnline,
                IsComputerRoom = room.IsComputerRoom,
                AllowsConcurrentMeetings = room.AllowsConcurrentMeetings,
                IsActive = room.IsActive,
                SortOrder = room.SortOrder,
            })
            .ToListAsync();
    }

    public async Task<RoomDto?> GetByIdAsync(int id)
    {
        return await Context.Rooms
            .AsNoTracking()
            .Where(room => room.Id == id)
            .Select(room => new RoomDto
            {
                Id = room.Id,
                Name = room.Name,
                Capacity = room.Capacity,
                IsOnline = room.IsOnline,
                IsComputerRoom = room.IsComputerRoom,
                AllowsConcurrentMeetings = room.AllowsConcurrentMeetings,
                IsActive = room.IsActive,
                SortOrder = room.SortOrder,
            })
            .FirstOrDefaultAsync();
    }

    public async Task<RoomDto> CreateAsync(CreateRoomRequest request)
    {
        var trimmedName = request.Name.Trim();

        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            throw new InvalidOperationException("Nazwa sali jest wymagana.");
        }

        if (request.Capacity < 0)
        {
            throw new InvalidOperationException("Pojemnosc sali nie moze byc ujemna.");
        }

        var nameExists = await Context.Rooms
            .AnyAsync(room => room.Name == trimmedName);

        if (nameExists)
        {
            throw new InvalidOperationException("Sala o tej nazwie juz istnieje.");
        }

        var sortOrderTaken = await Context.Rooms
            .AnyAsync(room => room.SortOrder == request.SortOrder);

        if (sortOrderTaken)
        {
            throw new InvalidOperationException(
                "Inna sala ma juz taka sama kolejnosc sortowania. Wybierz inna wartosc albo uzyj przyciskow Wyzej i Nizej albo przelicz kolejnosc w filtrach.");
        }

        var room = new Room
        {
            Name = trimmedName,
            Capacity = request.Capacity,
            IsOnline = request.IsOnline,
            IsComputerRoom = request.IsComputerRoom,
            AllowsConcurrentMeetings = request.AllowsConcurrentMeetings,
            IsActive = request.IsActive,
            SortOrder = request.SortOrder,
        };

        Context.Rooms.Add(room);
        await Context.SaveChangesAsync();

        return await GetByIdAsync(room.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac zapisanej sali.");
    }

    public async Task<RoomDto?> UpdateAsync(UpdateRoomRequest request)
    {
        var room = await Context.Rooms
            .FirstOrDefaultAsync(item => item.Id == request.Id);

        if (room is null)
        {
            return null;
        }

        var trimmedName = request.Name.Trim();

        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            throw new InvalidOperationException("Nazwa sali jest wymagana.");
        }

        if (request.Capacity < 0)
        {
            throw new InvalidOperationException("Pojemnosc sali nie moze byc ujemna.");
        }

        var nameExists = await Context.Rooms
            .AnyAsync(item => item.Name == trimmedName && item.Id != request.Id);

        if (nameExists)
        {
            throw new InvalidOperationException("Sala o tej nazwie juz istnieje.");
        }

        var sortOrderTaken = await Context.Rooms
            .AnyAsync(item => item.SortOrder == request.SortOrder && item.Id != request.Id);

        if (sortOrderTaken)
        {
            throw new InvalidOperationException(
                "Inna sala ma juz taka sama kolejnosc sortowania. Wybierz inna wartosc albo uzyj przyciskow Wyzej i Nizej albo przelicz kolejnosc w filtrach.");
        }

        room.Name = trimmedName;
        room.Capacity = request.Capacity;
        room.IsOnline = request.IsOnline;
        room.IsComputerRoom = request.IsComputerRoom;
        room.AllowsConcurrentMeetings = request.AllowsConcurrentMeetings;
        room.IsActive = request.IsActive;
        room.SortOrder = request.SortOrder;
        await Context.SaveChangesAsync();

        return await GetByIdAsync(room.Id);
    }

    public async Task DeleteAsync(int id)
    {
        var room = await Context.Rooms
            .FirstOrDefaultAsync(item => item.Id == id);

        if (room is null)
        {
            return;
        }

        var hasMeetings = await Context.CourseMeetings
            .IgnoreQueryFilters()
            .AnyAsync(meeting => meeting.RoomId == id && !meeting.IsDeleted);

        if (hasMeetings)
        {
            throw new InvalidOperationException(
                "Nie mozna usunac sali przypisanej do spotkan. Najpierw zmien sale w spotkaniach.");
        }

        room.IsDeleted = true;
        await Context.SaveChangesAsync();
    }

    public async Task<IList<RoomDto>> NormalizeSortOrderAsync()
    {
        var rooms = await Context.Rooms
            .OrderBy(room => room.SortOrder)
            .ThenBy(room => room.Name)
            .ThenBy(room => room.Id)
            .ToListAsync();

        for (var index = 0; index < rooms.Count; index++)
        {
            rooms[index].SortOrder = (index + 1) * 10;
        }

        await Context.SaveChangesAsync();

        return await GetAllAsync();
    }

    public async Task<RoomDto?> MoveSortOrderRelativeAsync(int roomId, bool moveUp)
    {
        var rooms = await Context.Rooms
            .OrderBy(room => room.SortOrder)
            .ThenBy(room => room.Name)
            .ThenBy(room => room.Id)
            .ToListAsync();

        var index = rooms.FindIndex(room => room.Id == roomId);
        if (index < 0)
        {
            return null;
        }

        if (moveUp && index == 0)
        {
            throw new InvalidOperationException("Sala jest juz na poczatku listy kolejnosci.");
        }

        if (!moveUp && index == rooms.Count - 1)
        {
            throw new InvalidOperationException("Sala jest juz na koncu listy kolejnosci.");
        }

        var leftIndex = moveUp ? index - 1 : index;
        var rightIndex = moveUp ? index : index + 1;
        var left = rooms[leftIndex];
        var right = rooms[rightIndex];
        (left.SortOrder, right.SortOrder) = (right.SortOrder, left.SortOrder);

        await Context.SaveChangesAsync();

        return await GetByIdAsync(roomId);
    }

    private static IQueryable<Room> ApplyRoomListFilters(IQueryable<Room> rooms, RoomListQuery query)
    {
        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length < 3)
        {
            return rooms;
        }

        return rooms.Where(room => room.Name.Contains(search));
    }

    private static IQueryable<Room> ApplyRoomListSort(IQueryable<Room> rooms, RoomListQuery query)
    {
        var descending = !string.Equals(query.SortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        return query.SortKey.ToLowerInvariant() switch
        {
            "name" => descending
                ? rooms.OrderByDescending(room => room.Name)
                : rooms.OrderBy(room => room.Name),
            "capacity" => descending
                ? rooms.OrderByDescending(room => room.Capacity)
                : rooms.OrderBy(room => room.Capacity),
            "sortorder" => descending
                ? rooms.OrderByDescending(room => room.SortOrder)
                : rooms.OrderBy(room => room.SortOrder),
            _ => descending
                ? rooms.OrderByDescending(room => room.Id)
                : rooms.OrderBy(room => room.Id)
        };
    }
}
