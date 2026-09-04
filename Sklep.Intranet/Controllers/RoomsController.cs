using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.Rooms;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class RoomsController : IntranetBaseController
{
    private readonly IRoomService _roomService;

    public RoomsController(IRoomService roomService)
    {
        _roomService = roomService;
    }

    [HttpGet]
    public async Task<IActionResult> GetList([FromQuery] RoomListQuery query)
    {
        var items = await _roomService.GetRoomList(query);
        return Ok(items);
    }

    [HttpGet("picker")]
    public async Task<IActionResult> GetPicker()
    {
        var items = await _roomService.GetAllRooms();
        return Ok(items);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var item = await _roomService.GetRoom(id);
        return item is null ? NotFound() : Ok(item);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost("normalize-sort-order")]
    public async Task<IActionResult> NormalizeSortOrder()
    {
        var items = await _roomService.NormalizeRoomSortOrder();
        return Ok(items);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost("{id:int}/move-sort-up")]
    public async Task<IActionResult> MoveSortUp(int id)
    {
        try
        {
            var room = await _roomService.MoveRoomSortOrder(id, moveUp: true);
            if (room is null)
            {
                return NotFound();
            }

            return Ok(room);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost("{id:int}/move-sort-down")]
    public async Task<IActionResult> MoveSortDown(int id)
    {
        try
        {
            var room = await _roomService.MoveRoomSortOrder(id, moveUp: false);
            if (room is null)
            {
                return NotFound();
            }

            return Ok(room);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateRoomRequest request)
    {
        try
        {
            var room = await _roomService.CreateRoom(request);
            return CreatedAtAction(nameof(GetById), new { id = room.Id }, room);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateRoomRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var room = await _roomService.UpdateRoom(request);
            if (room is null)
            {
                return NotFound();
            }

            return Ok(room);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            await _roomService.DeleteRoom(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
