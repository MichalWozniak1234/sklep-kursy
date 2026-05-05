using Sklep.Models.DTO.Users;
using Sklep.Models.Requests.Users;

namespace Sklep.Interfaces.Repositories;

public interface IUserRepository
{
    Task<IList<UserDto>> GetAllAsync(bool includeDeleted = false);
    Task<UserDto?> GetByIdAsync(string id);
    Task<IList<string>> GetAvailableRolesAsync();
    Task<UserRolesDto?> GetRolesAsync(string id);
    Task<UserDto> CreateAsync(CreateUserRequest request);
    Task<UserDto?> UpdateAsync(UpdateUserRequest request);
    Task<UserDto?> UpdateRolesAsync(UpdateUserRolesRequest request);
    Task SetPasswordAsync(SetUserPasswordRequest request);
    Task ActivateAsync(string id);
    Task DeactivateAsync(string id);
    Task ConfirmEmailAsync(string id);
    Task UnconfirmEmailAsync(string id);
    Task DeleteAsync(string id);
    Task RestoreAsync(string id);
}
