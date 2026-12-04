using Sklep.Models.DTO.Users;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Users;

namespace Sklep.Interfaces.Services
{
    public interface IUserService
    {
        Task<PagedResult<UserListItemDto>> GetUserList(UserListQuery query);
        Task<UserFormDto?> GetUserForm(string id);
        Task<IList<string>> GetAvailableRoles();
        Task<UserRolesDto?> GetUserRoles(string id);
        Task<UserFormDto> CreateUser(CreateUserRequest request);
        Task<UserFormDto?> UpdateUser(UpdateUserRequest request);
        Task<UserFormDto?> UpdateUserRoles(UpdateUserRolesRequest request);
        Task SetPassword(SetUserPasswordRequest request);
        Task ActivateUser(string id);
        Task DeactivateUser(string id);
        Task ConfirmEmail(string id);
        Task UnconfirmEmail(string id);
        Task DeleteUser(string id);
        Task RestoreUser(string id);
    }
}
