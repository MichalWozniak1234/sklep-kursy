using Sklep.Models.DTO.Users;
using Sklep.Models.Requests.Users;

namespace Sklep.Interfaces.Services
{
    public interface IUserService
    {
        Task<IList<UserDto>> GetAllUsers(bool includeDeleted = false);
        Task<UserDto?> GetUser(string id);
        Task<IList<string>> GetAvailableRoles();
        Task<UserRolesDto?> GetUserRoles(string id);
        Task<UserDto> CreateUser(CreateUserRequest request);
        Task<UserDto?> UpdateUser(UpdateUserRequest request);
        Task<UserDto?> UpdateUserRoles(UpdateUserRolesRequest request);
        Task SetPassword(SetUserPasswordRequest request);
        Task ActivateUser(string id);
        Task DeactivateUser(string id);
        Task ConfirmEmail(string id);
        Task UnconfirmEmail(string id);
        Task DeleteUser(string id);
        Task RestoreUser(string id);
    }
}
