using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Users;
using Sklep.Models.Requests.Users;

namespace Sklep.Services.Services;

public class UserService : IUserService
{
    private readonly IUserRepository _userRepository;

    public UserService(IUserRepository userRepository)
    {
        _userRepository = userRepository;
    }

    public async Task<IList<UserDto>> GetAllUsers(bool includeDeleted = false)
    {
        return await _userRepository.GetAllAsync(includeDeleted);
    }

    public async Task<UserDto?> GetUser(string id)
    {
        return await _userRepository.GetByIdAsync(id);
    }

    public async Task<IList<string>> GetAvailableRoles()
    {
        return await _userRepository.GetAvailableRolesAsync();
    }

    public async Task<UserRolesDto?> GetUserRoles(string id)
    {
        return await _userRepository.GetRolesAsync(id);
    }

    public async Task<UserDto> CreateUser(CreateUserRequest request)
    {
        return await _userRepository.CreateAsync(request);
    }

    public async Task<UserDto?> UpdateUser(UpdateUserRequest request)
    {
        return await _userRepository.UpdateAsync(request);
    }

    public async Task<UserDto?> UpdateUserRoles(UpdateUserRolesRequest request)
    {
        return await _userRepository.UpdateRolesAsync(request);
    }

    public async Task SetPassword(SetUserPasswordRequest request)
    {
        await _userRepository.SetPasswordAsync(request);
    }

    public async Task ActivateUser(string id)
    {
        await _userRepository.ActivateAsync(id);
    }

    public async Task DeactivateUser(string id)
    {
        await _userRepository.DeactivateAsync(id);
    }

    public async Task ConfirmEmail(string id)
    {
        await _userRepository.ConfirmEmailAsync(id);
    }

    public async Task UnconfirmEmail(string id)
    {
        await _userRepository.UnconfirmEmailAsync(id);
    }

    public async Task DeleteUser(string id)
    {
        await _userRepository.DeleteAsync(id);
    }

    public async Task RestoreUser(string id)
    {
        await _userRepository.RestoreAsync(id);
    }
}
