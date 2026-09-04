using Sklep.Models.DTO.Rooms;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Rooms;

namespace Sklep.Interfaces.Services;

public interface IRoomService
{
    Task<PagedResult<RoomDto>> GetRoomList(RoomListQuery query);
    Task<IList<RoomDto>> GetAllRooms();
    Task<RoomDto?> GetRoom(int id);
    Task<RoomDto> CreateRoom(CreateRoomRequest request);
    Task<RoomDto?> UpdateRoom(UpdateRoomRequest request);
    Task DeleteRoom(int id);
    Task<IList<RoomDto>> NormalizeRoomSortOrder();
    Task<RoomDto?> MoveRoomSortOrder(int roomId, bool moveUp);
}
