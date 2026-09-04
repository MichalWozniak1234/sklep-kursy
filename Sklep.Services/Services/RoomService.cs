using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Rooms;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Rooms;

namespace Sklep.Services.Services;

public class RoomService : IRoomService
{
    private readonly IRoomRepository _roomRepository;

    public RoomService(IRoomRepository roomRepository)
    {
        _roomRepository = roomRepository;
    }

    public async Task<PagedResult<RoomDto>> GetRoomList(RoomListQuery query)
    {
        return await _roomRepository.GetListAsync(query);
    }

    public async Task<IList<RoomDto>> GetAllRooms()
    {
        return await _roomRepository.GetAllAsync();
    }

    public async Task<RoomDto?> GetRoom(int id)
    {
        return await _roomRepository.GetByIdAsync(id);
    }

    public async Task<RoomDto> CreateRoom(CreateRoomRequest request)
    {
        return await _roomRepository.CreateAsync(request);
    }

    public async Task<RoomDto?> UpdateRoom(UpdateRoomRequest request)
    {
        return await _roomRepository.UpdateAsync(request);
    }

    public async Task DeleteRoom(int id)
    {
        await _roomRepository.DeleteAsync(id);
    }

    public async Task<IList<RoomDto>> NormalizeRoomSortOrder()
    {
        return await _roomRepository.NormalizeSortOrderAsync();
    }

    public async Task<RoomDto?> MoveRoomSortOrder(int roomId, bool moveUp)
    {
        return await _roomRepository.MoveSortOrderRelativeAsync(roomId, moveUp);
    }
}
