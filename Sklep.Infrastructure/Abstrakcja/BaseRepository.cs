using Sklep.Data.Data;

namespace Sklep.Infrastructure.Abstrakcja;

public abstract class BaseRepository
{
    protected SklepDbContext Context { get; }

    protected BaseRepository(SklepDbContext context)
    {
        Context = context;
    }
}

