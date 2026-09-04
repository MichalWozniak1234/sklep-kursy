using Sklep.Models.DTO.Users;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Users;

namespace Sklep.Interfaces.Repositories;

public interface IUserRepository
{
    Task<PagedResult<UserListItemDto>> GetUserListAsync(UserListQuery query);
    Task<UserFormDto?> GetUserFormByIdAsync(string id);
    Task<IList<string>> GetAvailableRolesAsync();
    Task<UserRolesDto?> GetRolesAsync(string id);
    Task<UserFormDto> CreateUserAsync(CreateUserRequest request);
    Task<UserFormDto?> UpdateUserAsync(UpdateUserRequest request);
    Task<UserFormDto?> UpdateUserRolesAsync(UpdateUserRolesRequest request);
    Task SetPasswordAsync(SetUserPasswordRequest request);
    Task ActivateAsync(string id);
    Task DeactivateAsync(string id);
    Task ConfirmEmailAsync(string id);
    Task UnconfirmEmailAsync(string id);
    Task DeleteAsync(string id);
    Task RestoreAsync(string id);
}
