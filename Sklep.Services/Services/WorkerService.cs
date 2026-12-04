using System.Text.RegularExpressions;
using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Workers;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Workers;

namespace Sklep.Services.Services;

public class WorkerService : IWorkerService
{
    private readonly IWorkerRepository _workerRepository;
    private readonly IWorkerPortalAccountService _workerPortalAccountService;
    private static readonly Regex EmailRegex =
        new(@"^[^\s@]+@[^\s@]+\.[^\s@]+$", RegexOptions.Compiled);
    private static readonly Regex PhoneRegex =
        new(@"^[+]?[\d\s().-]{5,}$", RegexOptions.Compiled);

    public WorkerService(
        IWorkerRepository workerRepository,
        IWorkerPortalAccountService workerPortalAccountService)
    {
        _workerRepository = workerRepository;
        _workerPortalAccountService = workerPortalAccountService;
    }

    public Task<PagedResult<WorkerListItemDto>> GetWorkerList(WorkerListQuery query)
    {
        return _workerRepository.GetWorkerListAsync(query);
    }

    public Task<PagedResult<WorkerPickerDto>> GetWorkerPickerItems(WorkerPickerListQuery query)
    {
        return _workerRepository.GetWorkerPickerItemsAsync(query);
    }

    public async Task<WorkerFormDto?> GetWorkerForm(int id)
    {
        return await _workerRepository.GetWorkerFormByIdAsync(id);
    }

    public async Task<WorkerFormDto> CreateWorker(CreateWorkerRequest request)
    {
        ValidateWorkerData(request.FirstName, request.LastName, request.ContactEmail, request.ContactPhone);
        return await _workerRepository.CreateWorkerAsync(request);
    }

    public async Task<WorkerFormDto?> UpdateWorker(UpdateWorkerRequest request)
    {
        ValidateWorkerData(request.FirstName, request.LastName, request.ContactEmail, request.ContactPhone);
        return await _workerRepository.UpdateWorkerAsync(request);
    }

    public async Task DeleteWorker(int id)
    {
        await _workerRepository.DeleteWorkerAsync(id);
    }

    public async Task<CreateWorkerPortalAccountResultDto> CreatePortalAccount(int id)
    {
        return await _workerPortalAccountService.CreatePortalAccountAsync(id);
    }

    public async Task<WorkerFormDto?> UpdateWorkerPortalFunctions(
        int id,
        UpdateWorkerPortalFunctionsRequest request)
    {
        return await _workerRepository.UpdateWorkerPortalFunctionsAsync(id, request.PortalFunctionIds);
    }

    private static void ValidateWorkerData(
        string? firstName,
        string? lastName,
        string? contactEmail,
        string? contactPhone)
    {
        if (string.IsNullOrWhiteSpace(firstName))
        {
            throw new ArgumentException("Uzupelnij imie pracownika.", nameof(firstName));
        }

        if (string.IsNullOrWhiteSpace(lastName))
        {
            throw new ArgumentException("Uzupelnij nazwisko pracownika.", nameof(lastName));
        }

        var emailTrimmed = contactEmail?.Trim() ?? string.Empty;
        if (emailTrimmed.Length == 0)
        {
            throw new ArgumentException("Uzupelnij mail kontaktowy pracownika.", nameof(contactEmail));
        }

        if (!EmailRegex.IsMatch(emailTrimmed))
        {
            throw new ArgumentException("Mail kontaktowy ma nieprawidlowy format.", nameof(contactEmail));
        }

        var phoneTrimmed = contactPhone?.Trim() ?? string.Empty;
        if (phoneTrimmed.Length == 0)
        {
            throw new ArgumentException("Uzupelnij telefon kontaktowy pracownika.", nameof(contactPhone));
        }

        if (!PhoneRegex.IsMatch(phoneTrimmed))
        {
            throw new ArgumentException("Telefon kontaktowy ma nieprawidlowy format.", nameof(contactPhone));
        }
    }
}
