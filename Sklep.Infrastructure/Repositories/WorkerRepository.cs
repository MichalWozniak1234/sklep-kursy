using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Workers;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Workers;

namespace Sklep.Infrastructure.Repositories;

public class WorkerRepository : BaseRepository, IWorkerRepository
{
    public WorkerRepository(SklepDbContext context) : base(context) { }

    public async Task<PagedResult<WorkerListItemDto>> GetWorkerListAsync(WorkerListQuery query)
    {
        query.Normalize();

        var filtered = ApplyWorkerListFilters(Context.Workers.AsNoTracking(), query);
        var totalCount = await filtered.CountAsync();
        var pageRows = await ApplyWorkerListSort(filtered, query)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .Select(worker => new
            {
                worker.Id,
                worker.FirstName,
                worker.LastName,
                worker.ContactEmail,
                worker.ContactPhone,
                worker.DepartmentId,
                DepartmentName = worker.Department != null ? worker.Department.Name : string.Empty,
                worker.JobPositionId,
                JobPositionName = worker.JobPosition != null ? worker.JobPosition.Name : string.Empty,
                worker.Status,
                worker.InstitutionalEmail,
                worker.UserId
            })
            .ToListAsync();

        var items = pageRows.Select(worker => new WorkerListItemDto
        {
            Id = worker.Id,
            FirstName = worker.FirstName,
            LastName = worker.LastName,
            FullName = BuildFullName(worker.FirstName, worker.LastName),
            ContactEmail = worker.ContactEmail,
            ContactPhone = worker.ContactPhone,
            DepartmentId = worker.DepartmentId,
            DepartmentName = worker.DepartmentName,
            JobPositionId = worker.JobPositionId,
            JobPositionName = worker.JobPositionName,
            Status = (int)worker.Status,
            StatusLabel = GetStatusLabel(worker.Status),
            InstitutionalEmail = worker.InstitutionalEmail,
            HasPortalAccount = worker.UserId != null
        }).ToList();

        return PagedResult<WorkerListItemDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    private static IQueryable<Worker> ApplyWorkerListFilters(
        IQueryable<Worker> workers,
        WorkerListQuery query)
    {
        if (query.DepartmentId is > 0)
        {
            var departmentId = query.DepartmentId.Value;
            workers = workers.Where(worker => worker.DepartmentId == departmentId);
        }

        var firstName = query.FirstName?.Trim() ?? string.Empty;
        if (firstName.Length > 0)
        {
            workers = workers.Where(worker => worker.FirstName.StartsWith(firstName));
        }

        var lastName = query.LastName?.Trim() ?? string.Empty;
        if (lastName.Length > 0)
        {
            workers = workers.Where(worker => worker.LastName.StartsWith(lastName));
        }

        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length < 3)
        {
            return workers;
        }

        var tokens = search.Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        if (tokens.Length >= 2)
        {
            var firstToken = tokens[0];
            var lastToken = tokens[^1];
            return workers.Where(worker =>
                (worker.FirstName.StartsWith(firstToken) && worker.LastName.StartsWith(lastToken)) ||
                (worker.FirstName.StartsWith(lastToken) && worker.LastName.StartsWith(firstToken)) ||
                worker.ContactEmail.Contains(search) ||
                worker.InstitutionalEmail.Contains(search) ||
                worker.EmployeeNumber.Contains(search));
        }

        return workers.Where(worker =>
            worker.LastName.StartsWith(search) ||
            worker.FirstName.StartsWith(search) ||
            worker.ContactEmail.Contains(search) ||
            worker.InstitutionalEmail.Contains(search) ||
            worker.EmployeeNumber.Contains(search));
    }

    private static IQueryable<Worker> ApplyWorkerListSort(
        IQueryable<Worker> workers,
        WorkerListQuery query)
    {
        var descending = !string.Equals(query.SortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        return query.SortKey.ToLowerInvariant() switch
        {
            "firstname" => descending
                ? workers.OrderByDescending(worker => worker.FirstName)
                : workers.OrderBy(worker => worker.FirstName),
            "lastname" => descending
                ? workers.OrderByDescending(worker => worker.LastName)
                : workers.OrderBy(worker => worker.LastName),
            "contactemail" => descending
                ? workers.OrderByDescending(worker => worker.ContactEmail)
                : workers.OrderBy(worker => worker.ContactEmail),
            "departmentname" => descending
                ? workers.OrderByDescending(worker => worker.Department != null ? worker.Department.Name : string.Empty)
                : workers.OrderBy(worker => worker.Department != null ? worker.Department.Name : string.Empty),
            "jobpositionname" => descending
                ? workers.OrderByDescending(worker =>
                    worker.JobPosition != null ? worker.JobPosition.Name : string.Empty)
                : workers.OrderBy(worker =>
                    worker.JobPosition != null ? worker.JobPosition.Name : string.Empty),
            "fullname" => descending
                ? workers.OrderByDescending(worker => worker.LastName).ThenByDescending(worker => worker.FirstName)
                : workers.OrderBy(worker => worker.LastName).ThenBy(worker => worker.FirstName),
            "institutionalemail" => descending
                ? workers.OrderByDescending(worker => worker.InstitutionalEmail)
                : workers.OrderBy(worker => worker.InstitutionalEmail),
            "hasportalaccount" => descending
                ? workers.OrderByDescending(worker => worker.UserId != null)
                : workers.OrderBy(worker => worker.UserId != null),
            _ => descending
                ? workers.OrderByDescending(worker => worker.Id)
                : workers.OrderBy(worker => worker.Id)
        };
    }

    public async Task<PagedResult<WorkerPickerDto>> GetWorkerPickerItemsAsync(WorkerPickerListQuery query)
    {
        query.Normalize();

        var filtered = ApplyWorkerPickerFilters(
            Context.Workers.AsNoTracking().Where(worker => worker.Status != WorkerStatus.Terminated),
            query);
        var totalCount = await filtered.CountAsync();
        var pageRows = await filtered
            .OrderBy(worker => worker.LastName)
            .ThenBy(worker => worker.FirstName)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .Select(worker => new
            {
                worker.Id,
                worker.FirstName,
                worker.LastName,
                DepartmentName = worker.Department != null ? worker.Department.Name : string.Empty,
                JobPositionName = worker.JobPosition != null ? worker.JobPosition.Name : string.Empty,
                worker.ContactEmail,
                worker.ContactPhone
            })
            .ToListAsync();

        var items = pageRows.Select(worker => new WorkerPickerDto
        {
            Id = worker.Id,
            FullName = BuildFullName(worker.FirstName, worker.LastName),
            DepartmentName = worker.DepartmentName,
            JobPositionName = worker.JobPositionName,
            ContactEmail = worker.ContactEmail,
            ContactPhone = worker.ContactPhone
        }).ToList();

        return PagedResult<WorkerPickerDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    private static IQueryable<Worker> ApplyWorkerPickerFilters(
        IQueryable<Worker> workers,
        WorkerPickerListQuery query)
    {
        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length < 3)
        {
            return workers;
        }

        var tokens = search.Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        if (tokens.Length >= 2)
        {
            var firstToken = tokens[0];
            var lastToken = tokens[^1];
            return workers.Where(worker =>
                (worker.FirstName.StartsWith(firstToken) && worker.LastName.StartsWith(lastToken)) ||
                (worker.FirstName.StartsWith(lastToken) && worker.LastName.StartsWith(firstToken)) ||
                worker.ContactEmail.Contains(search) ||
                (worker.Department != null && worker.Department.Name.Contains(search)));
        }

        return workers.Where(worker =>
            worker.LastName.StartsWith(search) ||
            worker.FirstName.StartsWith(search) ||
            worker.ContactEmail.Contains(search) ||
            (worker.Department != null && worker.Department.Name.Contains(search)));
    }

    public async Task<WorkerFormDto?> GetWorkerFormByIdAsync(int id)
    {
        var worker = await Context.Workers
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new
            {
                item.Id,
                item.FirstName,
                item.LastName,
                item.ContactEmail,
                item.ContactPhone,
                item.DepartmentId,
                DepartmentName = item.Department != null ? item.Department.Name : string.Empty,
                item.JobPositionId,
                JobPositionName = item.JobPosition != null ? item.JobPosition.Name : string.Empty,
                item.Status,
                item.EmployeeNumber,
                item.Notes,
                item.UserId,
                item.InstitutionalEmail
            })
            .FirstOrDefaultAsync();

        if (worker is null)
        {
            return null;
        }

        return new WorkerFormDto
        {
            Id = worker.Id,
            FirstName = worker.FirstName,
            LastName = worker.LastName,
            FullName = BuildFullName(worker.FirstName, worker.LastName),
            ContactEmail = worker.ContactEmail,
            ContactPhone = worker.ContactPhone,
            DepartmentId = worker.DepartmentId,
            DepartmentName = worker.DepartmentName,
            JobPositionId = worker.JobPositionId,
            JobPositionName = worker.JobPositionName,
            Status = (int)worker.Status,
            StatusLabel = GetStatusLabel(worker.Status),
            EmployeeNumber = worker.EmployeeNumber,
            Notes = worker.Notes,
            UserId = worker.UserId,
            InstitutionalEmail = worker.InstitutionalEmail,
            HasPortalAccount = worker.UserId != null,
            PortalFunctions = await GetWorkerPortalFunctionsAsync(id),
            PortalFunctionIds = (await GetWorkerPortalFunctionIdsAsync(id)).ToList()
        };
    }

    public async Task<WorkerFormDto?> UpdateWorkerPortalFunctionsAsync(
        int workerId,
        IList<int> portalFunctionIds)
    {
        var worker = await Context.Workers
            .Include(item => item.PortalFunctions)
            .FirstOrDefaultAsync(item => item.Id == workerId);

        if (worker is null)
        {
            return null;
        }

        var distinctIds = portalFunctionIds.Distinct().ToList();
        await EnsurePortalFunctionsExist(distinctIds);

        var existingAssignments = worker.PortalFunctions.Where(item => !item.IsDeleted).ToList();
        var existingIds = existingAssignments
            .Select(item => item.PortalFunctionId)
            .ToHashSet();

        foreach (var assignment in existingAssignments)
        {
            if (!distinctIds.Contains(assignment.PortalFunctionId))
            {
                assignment.IsDeleted = true;
            }
        }

        foreach (var portalFunctionId in distinctIds)
        {
            if (existingIds.Contains(portalFunctionId))
            {
                continue;
            }

            Context.WorkerPortalFunctions.Add(new WorkerPortalFunction
            {
                WorkerId = workerId,
                PortalFunctionId = portalFunctionId
            });
        }

        await Context.SaveChangesAsync();
        return await GetWorkerFormByIdAsync(workerId);
    }

    private async Task<IList<WorkerPortalFunctionDto>> GetWorkerPortalFunctionsAsync(int workerId)
    {
        return await Context.WorkerPortalFunctions
            .AsNoTracking()
            .Where(item => item.WorkerId == workerId)
            .Select(item => new WorkerPortalFunctionDto
            {
                Id = item.PortalFunction!.Id,
                Name = item.PortalFunction.Name,
                Code = item.PortalFunction.Code
            })
            .OrderBy(item => item.Name)
            .ToListAsync();
    }

    private async Task<IList<int>> GetWorkerPortalFunctionIdsAsync(int workerId)
    {
        return await Context.WorkerPortalFunctions
            .AsNoTracking()
            .Where(item => item.WorkerId == workerId)
            .Select(item => item.PortalFunctionId)
            .ToListAsync();
    }

    private async Task EnsurePortalFunctionsExist(IList<int> portalFunctionIds)
    {
        if (portalFunctionIds.Count == 0)
        {
            return;
        }

        var existingCount = await Context.PortalFunctions
            .CountAsync(item => portalFunctionIds.Contains(item.Id) && !item.IsDeleted);

        if (existingCount != portalFunctionIds.Count)
        {
            throw new InvalidOperationException("Wybrana funkcja portalu nie istnieje.");
        }
    }

    public async Task<WorkerFormDto> CreateWorkerAsync(CreateWorkerRequest request)
    {
        await EnsureDepartmentExists(request.DepartmentId);
        await EnsureJobPositionExists(request.JobPositionId);
        await EnsureEmployeeNumberUnique(request.EmployeeNumber, null);

        var worker = new Worker
        {
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            ContactEmail = request.ContactEmail.Trim(),
            ContactPhone = request.ContactPhone.Trim(),
            DepartmentId = request.DepartmentId,
            JobPositionId = request.JobPositionId,
            Status = ParseWorkerStatus(request.Status),
            EmployeeNumber = request.EmployeeNumber.Trim(),
            Notes = request.Notes.Trim()
        };

        Context.Workers.Add(worker);
        await Context.SaveChangesAsync();

        return await GetWorkerFormByIdAsync(worker.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac utworzonego pracownika.");
    }

    public async Task<WorkerFormDto?> UpdateWorkerAsync(UpdateWorkerRequest request)
    {
        var worker = await Context.Workers
            .FirstOrDefaultAsync(item => item.Id == request.Id);

        if (worker is null)
        {
            return null;
        }

        await EnsureDepartmentExists(request.DepartmentId);
        await EnsureJobPositionExists(request.JobPositionId);
        await EnsureEmployeeNumberUnique(request.EmployeeNumber, request.Id);

        worker.FirstName = request.FirstName.Trim();
        worker.LastName = request.LastName.Trim();
        worker.ContactEmail = request.ContactEmail.Trim();
        worker.ContactPhone = request.ContactPhone.Trim();
        worker.DepartmentId = request.DepartmentId;
        worker.JobPositionId = request.JobPositionId;
        worker.Status = ParseWorkerStatus(request.Status);
        worker.EmployeeNumber = request.EmployeeNumber.Trim();
        worker.Notes = request.Notes.Trim();

        await Context.SaveChangesAsync();

        return await GetWorkerFormByIdAsync(worker.Id);
    }

    public async Task DeleteWorkerAsync(int id)
    {
        var worker = await Context.Workers
            .FirstOrDefaultAsync(item => item.Id == id);

        if (worker is null)
        {
            return;
        }

        if (worker.UserId is not null)
        {
            throw new InvalidOperationException(
                "Nie mozna usunac pracownika z aktywnym kontem portalu. Najpierw usun konto uzytkownika.");
        }

        var isLinkedToLecturer = await Context.Lecturers
            .AnyAsync(lecturer => lecturer.WorkerId == id && !lecturer.IsDeleted);

        if (isLinkedToLecturer)
        {
            throw new InvalidOperationException(
                "Nie mozna usunac pracownika powiazanego z prowadzącym.");
        }

        worker.IsDeleted = true;
        await Context.SaveChangesAsync();
    }

    private async Task EnsureDepartmentExists(int departmentId)
    {
        var exists = await Context.Departments
            .AnyAsync(item => item.Id == departmentId && !item.IsDeleted);

        if (!exists)
        {
            throw new InvalidOperationException("Wybrany dzial nie istnieje.");
        }
    }

    private async Task EnsureJobPositionExists(int jobPositionId)
    {
        var exists = await Context.JobPositions
            .AnyAsync(item => item.Id == jobPositionId && !item.IsDeleted);

        if (!exists)
        {
            throw new InvalidOperationException("Wybrana funkcja nie istnieje.");
        }
    }

    private async Task EnsureEmployeeNumberUnique(string employeeNumber, int? workerId)
    {
        var trimmed = employeeNumber.Trim();
        if (trimmed.Length == 0)
        {
            return;
        }

        var exists = await Context.Workers
            .AnyAsync(worker =>
                worker.EmployeeNumber == trimmed &&
                worker.Id != workerId);

        if (exists)
        {
            throw new InvalidOperationException("Numer pracownika jest juz uzywany.");
        }
    }

    private static WorkerStatus ParseWorkerStatus(int status)
    {
        if (Enum.IsDefined(typeof(WorkerStatus), status))
        {
            return (WorkerStatus)status;
        }

        return WorkerStatus.Active;
    }

    private static string GetStatusLabel(WorkerStatus status)
    {
        return status switch
        {
            WorkerStatus.Active => "Aktywny",
            WorkerStatus.OnLeave => "Na urlopie",
            WorkerStatus.Terminated => "Zakonczony",
            _ => "Aktywny"
        };
    }

    private static string BuildFullName(string firstName, string lastName)
    {
        return string.Join(
            " ",
            new[] { firstName, lastName }
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value.Trim()));
    }
}
