using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Lecturers;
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

    public async Task<IList<LecturerDto>> GetAllLecturers()
    {
        return await _lecturerRepository.GetAllAsync();
    }

    public async Task<LecturerDto?> GetLecturer(int id)
    {
        return await _lecturerRepository.GetByIdAsync(id);
    }

    public async Task<LecturerDto> CreateLecturer(CreateLecturerRequest request)
    {
        ValidateContactData(request.Email, request.PhoneNumber);
        return await _lecturerRepository.CreateAsync(request);
    }

    public async Task<LecturerDto?> UpdateLecturer(UpdateLecturerRequest request)
    {
        ValidateContactData(request.Email, request.PhoneNumber);
        return await _lecturerRepository.UpdateAsync(request);
    }

    public async Task DeleteLecturer(int id)
    {
        await _lecturerRepository.DeleteAsync(id);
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
