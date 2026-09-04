using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Lecturers;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Lecturers;
using System.Text.RegularExpressions;

namespace Sklep.Services.Services;

public class LecturerService : ILecturerService
{
    private readonly ILecturerRepository _lecturerRepository;
    private static readonly Regex EmailRegex =
        new(@"^[^\s@]+@[^\s@]+\.[^\s@]+$", RegexOptions.Compiled);
    private static readonly Regex PhoneRegex =
        new(@"^[+]?[\d\s().-]{5,}$", RegexOptions.Compiled);

    public LecturerService(ILecturerRepository lecturerRepository)
    {
        _lecturerRepository = lecturerRepository;
    }

    public Task<PagedResult<LecturerListItemDto>> GetLecturerList(LecturerListQuery query)
    {
        return _lecturerRepository.GetLecturerListAsync(query);
    }

    public Task<PagedResult<LecturerPickerDto>> GetLecturerPickerList(LecturerPickerListQuery query)
    {
        return _lecturerRepository.GetLecturerPickerListAsync(query);
    }

    public async Task<IList<LecturerPickerDto>> GetLecturerPickerItems()
    {
        return await _lecturerRepository.GetLecturerPickerItemsAsync();
    }

    public async Task<LecturerFormDto?> GetLecturerForm(int id)
    {
        return await _lecturerRepository.GetLecturerFormByIdAsync(id);
    }

    public async Task<LecturerFormDto> CreateLecturer(CreateLecturerRequest request)
    {
        ValidateContactData(request.Email, request.PhoneNumber);
        return await _lecturerRepository.CreateLecturerAsync(request);
    }

    public async Task<LecturerFormDto?> UpdateLecturer(UpdateLecturerRequest request)
    {
        ValidateContactData(request.Email, request.PhoneNumber);
        return await _lecturerRepository.UpdateLecturerAsync(request);
    }

    public async Task DeleteLecturer(int id)
    {
        await _lecturerRepository.DeleteLecturerAsync(id);
    }

    private static void ValidateContactData(string? email, string? phoneNumber)
    {
        var emailTrimmed = email?.Trim() ?? string.Empty;
        if (emailTrimmed.Length == 0)
        {
            throw new ArgumentException("Uzupelnij adres e-mail prowadzacego.", nameof(email));
        }
        if (emailTrimmed.Length > 0 && !EmailRegex.IsMatch(emailTrimmed))
        {
            throw new ArgumentException("Adres e-mail ma nieprawidlowy format.", nameof(email));
        }

        var phoneTrimmed = phoneNumber?.Trim() ?? string.Empty;
        if (phoneTrimmed.Length == 0)
        {
            throw new ArgumentException("Uzupelnij numer telefonu prowadzacego.", nameof(phoneNumber));
        }
        if (phoneTrimmed.Length > 0 && !PhoneRegex.IsMatch(phoneTrimmed))
        {
            throw new ArgumentException("Numer telefonu ma nieprawidlowy format.", nameof(phoneNumber));
        }
    }
}
