using Sklep.Models.DTO.Users;
using Sklep.Models.Requests.Users;

namespace Sklep.Interfaces.Services
{
    public interface IUserService
    {
        Task<IList<UserDto>> GetAllUsers(bool includeDeleted = false);
        Task<UserDto?> GetUser(int id);
        Task CreateUser(CreateUserRequest request);
        Task UpdateUser(UpdateUserRequest request);
        Task SetPassword(SetUserPasswordRequest request);
        Task ActivateUser(int id);
        Task DeactivateUser(int id);
        Task ConfirmEmail(int id);
        Task UnconfirmEmail(int id);
        Task DeleteUser(int id);
        Task RestoreUser(int id);
    }
}
