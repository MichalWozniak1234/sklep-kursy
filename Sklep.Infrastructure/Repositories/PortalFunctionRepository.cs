using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.PortalFunctions;

namespace Sklep.Infrastructure.Repositories;

public class PortalFunctionRepository : BaseRepository, IPortalFunctionRepository
{
    public PortalFunctionRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<PortalFunctionDto>> GetAllAsync()
    {
        return await Context.PortalFunctions
            .AsNoTracking()
            .OrderBy(item => item.Name)
            .Select(item => new PortalFunctionDto
            {
                Id = item.Id,
                Name = item.Name,
                Code = item.Code
            })
            .ToListAsync();
    }
}
