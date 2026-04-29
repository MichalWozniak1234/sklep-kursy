using Sklep.Models.DTO.OrderItems;

namespace Sklep.Interfaces.Repositories;

public interface IOrderItemRepository
{
    Task<IList<OrderItemDto>> GetAllAsync();
    Task<OrderItemDto?> GetByIdAsync(int id);
}
