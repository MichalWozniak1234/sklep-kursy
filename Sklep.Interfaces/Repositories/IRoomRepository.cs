using Sklep.Models.DTO.Rooms;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Rooms;

namespace Sklep.Interfaces.Repositories;

public interface IRoomRepository
{
    Task<PagedResult<RoomDto>> GetListAsync(RoomListQuery query);
    Task<IList<RoomDto>> GetAllAsync();
    Task<RoomDto?> GetByIdAsync(int id);
    Task<RoomDto> CreateAsync(CreateRoomRequest request);
    Task<RoomDto?> UpdateAsync(UpdateRoomRequest request);
    Task DeleteAsync(int id);
    Task<IList<RoomDto>> NormalizeSortOrderAsync();
    Task<RoomDto?> MoveSortOrderRelativeAsync(int roomId, bool moveUp);
}
